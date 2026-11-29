import { GoogleGenAI } from '@google/genai'
import PQueue from 'p-queue'
import { env } from '../config/env.js'
import { AppError } from '../utils/errors.js'
import { logger } from '../utils/logger.js'

export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen'
export const DEFAULT_GEMINI_TIMEOUT_MS = 35000
export const GEMINI_COOLDOWN_MS = 60000 // 60s cooldown when quota is reached

export interface GeminiChatMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

export interface GeminiCallOptions {
  messages: GeminiChatMessage[]
  model?: string
  temperature?: number
  responseFormat?: { type: 'json_object' | 'text' }
  timeoutMs?: number
}

export interface GeminiCallResult {
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  latencyMs: number
  model: string
  provider: 'gemini'
  keyId: string
}

export interface KeySlot {
  id: 'key1' | 'key2'
  apiKey: string
  client: GoogleGenAI
  status: 'healthy' | 'rate_limited' | 'error'
  cooldownUntil: number
  failureCount: number
  lastUsed: number
}

// Global state for Gemini clients and rate limiter queue
let keySlots: KeySlot[] = []
let initialized = false
let mockClient: GoogleGenAI | null = null

// Rate-limiting queue to honor Gemini calls per minute (RPM)
// Default free tier: 15 RPM = 1 call every 4 seconds. Paid tier: 1000+ RPM.
let requestQueue: PQueue | null = null

function getRequestQueue(): PQueue {
  if (!requestQueue) {
    const rpm = env.GEMINI_MAX_RPM || 15
    requestQueue = new PQueue({
      concurrency: Math.max(1, Math.min(rpm, 5)),
      intervalCap: rpm,
      interval: 60000,
    })
  }
  return requestQueue
}

/**
 * Initializes key slots from environment variables.
 */
function initKeySlots(): void {
  if (initialized) return
  keySlots = []

  const key1 = (env.GEMINI_API_KEY_1 || env.GEMINI_API_KEY || '').trim()
  const key2 = (env.GEMINI_API_KEY_2 || '').trim()

  const isRealKey = (key: string) => Boolean(key && !key.includes('placeholder') && key.length > 5)

  if (isRealKey(key1)) {
    keySlots.push({
      id: 'key1',
      apiKey: key1,
      client: new GoogleGenAI({ apiKey: key1 }),
      status: 'healthy',
      cooldownUntil: 0,
      failureCount: 0,
      lastUsed: 0,
    })
  }

  if (isRealKey(key2) && key2 !== key1) {
    keySlots.push({
      id: 'key2',
      apiKey: key2,
      client: new GoogleGenAI({ apiKey: key2 }),
      status: 'healthy',
      cooldownUntil: 0,
      failureCount: 0,
      lastUsed: 0,
    })
  }

  initialized = true
}

/**
 * Resets initialization state (useful for tests).
 */
export function resetGeminiState(): void {
  initialized = false
  keySlots = []
  mockClient = null
  requestQueue = null
}

/**
 * Allows injecting a mock client for unit testing.
 */
export function setGeminiMockClient(client: GoogleGenAI | null): void {
  mockClient = client
}

/**
 * Allows injecting mock key slots for testing dual-key rotation.
 */
export function setGeminiKeySlotsForTesting(slots: KeySlot[] | null): void {
  if (slots) {
    keySlots = slots
    initialized = true
  } else {
    keySlots = []
    initialized = false
  }
}

/**
 * Checks if at least one real Gemini API key is configured.
 */
export function isGeminiConfigured(): boolean {
  if (mockClient) return true
  if (initialized && keySlots.length > 0) return true
  initKeySlots()
  return keySlots.length > 0 && env.NODE_ENV !== 'test'
}

/**
 * Returns current health status of configured Gemini keys.
 */
export function getGeminiKeySlotsStatus(): Array<{
  id: string
  status: 'healthy' | 'rate_limited' | 'error'
  inCooldown: boolean
  cooldownRemainingSeconds: number
}> {
  initKeySlots()
  const now = Date.now()
  return keySlots.map((slot) => ({
    id: slot.id,
    status: slot.status,
    inCooldown: slot.cooldownUntil > now,
    cooldownRemainingSeconds: Math.max(0, Math.round((slot.cooldownUntil - now) / 1000)),
  }))
}

/**
 * Identifies if an error is a rate limit or quota exhaustion (HTTP 429 / RESOURCE_EXHAUSTED).
 */
function isRateLimitOrQuotaError(err: unknown): boolean {
  if (!err) return false
  const errorObj = err as Record<string, unknown>
  const status = typeof errorObj.status === 'number' ? errorObj.status : 0
  const message = (err as Error).message || ''

  return (
    status === 429 ||
    status === 413 ||
    message.includes('429') ||
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('rate_limit_exceeded') ||
    message.includes('Quota exceeded') ||
    message.includes('quota') ||
    message.includes('RPM') ||
    message.includes('TPM')
  )
}

/**
 * Selects an eligible key slot, prioritizing healthy keys over keys currently in cooldown.
 */
function getEligibleSlot(excludeId?: 'key1' | 'key2'): KeySlot | null {
  initKeySlots()
  const now = Date.now()

  // Reset status for slots whose cooldown expired
  for (const slot of keySlots) {
    if (slot.status === 'rate_limited' && slot.cooldownUntil <= now) {
      slot.status = 'healthy'
      slot.cooldownUntil = 0
    }
  }

  const available = keySlots.filter((slot) => slot.id !== excludeId)
  if (available.length === 0) return null

  // 1. Look for healthy slots
  const healthy = available.find((slot) => slot.status === 'healthy')
  if (healthy) return healthy

  // 2. If all are in cooldown, pick the one that expires soonest
  const sorted = [...available].sort((a, b) => a.cooldownUntil - b.cooldownUntil)
  if (sorted[0] && sorted[0].cooldownUntil <= now + 5000) {
    return sorted[0]
  }

  return null
}

/**
 * Executes a Gemini generation call using the active key slot.
 * Automatically fails over from Key 1 to Key 2 if quota or error is encountered.
 */
export async function callGeminiChat(options: GeminiCallOptions): Promise<GeminiCallResult> {
  initKeySlots()

  if (mockClient) {
    return executeWithClient(mockClient, 'mock-key', options)
  }

  if (keySlots.length === 0) {
    throw AppError.internal('No Gemini API keys are configured on the server.')
  }

  // Attempt with primary eligible slot
  const primarySlot = getEligibleSlot()
  if (!primarySlot) {
    throw AppError.tooManyRequests(
      'All configured Gemini API keys have exhausted their quota or rate limits.',
      { keysStatus: getGeminiKeySlotsStatus() }
    )
  }

  const queue = getRequestQueue()

  try {
    return await queue.add(() => executeWithSlot(primarySlot!, options))
  } catch (err: unknown) {
    const isRateLimit = isRateLimitOrQuotaError(err)
    const errMessage = (err as Error).message || ''

    logger.warn(
      {
        failedKeyId: primarySlot.id,
        isRateLimit,
        err: errMessage,
      },
      `Gemini ${primarySlot.id} call failed. Checking for secondary key failover...`
    )

    // Mark failing slot as rate limited or error
    primarySlot.status = isRateLimit ? 'rate_limited' : 'error'
    primarySlot.cooldownUntil = Date.now() + GEMINI_COOLDOWN_MS
    primarySlot.failureCount++

    // Attempt failover to secondary key if available
    const secondarySlot = getEligibleSlot(primarySlot.id)
    if (secondarySlot) {
      logger.info(
        {
          previousKeyId: primarySlot.id,
          newKeyId: secondarySlot.id,
          reason: isRateLimit ? 'quota_exhausted' : 'request_failure',
        },
        `Switching to Gemini ${secondarySlot.id} as failover.`
      )

      try {
        return await queue.add(() => executeWithSlot(secondarySlot, options))
      } catch (secondaryErr: unknown) {
        const secIsRateLimit = isRateLimitOrQuotaError(secondaryErr)
        const secErrMessage = (secondaryErr as Error).message || ''

        secondarySlot.status = secIsRateLimit ? 'rate_limited' : 'error'
        secondarySlot.cooldownUntil = Date.now() + GEMINI_COOLDOWN_MS
        secondarySlot.failureCount++

        logger.error(
          {
            primaryKeyId: primarySlot.id,
            secondaryKeyId: secondarySlot.id,
            err: secErrMessage,
          },
          'Both Gemini API keys failed or exhausted quota.'
        )

        throw AppError.internal(
          `Both Gemini API keys failed (${primarySlot.id} and ${secondarySlot.id}): ${secErrMessage}`,
          {
            primaryError: errMessage,
            secondaryError: secErrMessage,
            bothKeysExhausted: true,
          }
        )
      }
    }

    // No secondary key available
    throw AppError.internal(`Gemini request failed (${primarySlot.id}): ${errMessage}`, {
      status: (err as Record<string, unknown>).status || 500,
      originalError: errMessage,
      keyId: primarySlot.id,
      bothKeysExhausted: true,
    })
  }
}

/**
 * Low-level execution with a specific key slot.
 */
async function executeWithSlot(
  slot: KeySlot,
  options: GeminiCallOptions
): Promise<GeminiCallResult> {
  slot.lastUsed = Date.now()
  return executeWithClient(slot.client, slot.id, options)
}

/**
 * Low-level execution with any GoogleGenAI client instance.
 */
async function executeWithClient(
  client: GoogleGenAI,
  keyId: string,
  options: GeminiCallOptions
): Promise<GeminiCallResult> {
  const model = options.model || env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL
  const temperature = options.temperature ?? 0.1

  // Separate system prompt from conversational content
  const systemMessage = options.messages.find((m) => m.role === 'system')
  const conversationMessages = options.messages.filter((m) => m.role !== 'system')

  const systemInstruction = systemMessage ? systemMessage.content : undefined

  // Format messages into GoogleGenAI contents structure
  const contents =
    conversationMessages.length > 0
      ? conversationMessages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }))
      : [{ role: 'user', parts: [{ text: '' }] }]

  const config: Record<string, unknown> = {
    temperature,
  }

  if (systemInstruction) {
    config.systemInstruction = systemInstruction
  }

  if (options.responseFormat?.type === 'json_object') {
    config.responseMimeType = 'application/json'
  }

  const startTime = Date.now()

  const response = await client.models.generateContent({
    model,
    contents,
    config,
  })

  const latencyMs = Date.now() - startTime
  const content = response.text || ''

  const usageMetadata = response.usageMetadata
  const usage = {
    promptTokens: usageMetadata?.promptTokenCount ?? 0,
    completionTokens: usageMetadata?.candidatesTokenCount ?? 0,
    totalTokens: usageMetadata?.totalTokenCount ?? 0,
  }

  return {
    content,
    usage,
    latencyMs,
    model,
    provider: 'gemini',
    keyId,
  }
}
