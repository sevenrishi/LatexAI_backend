import {
  callGeminiChat,
  isGeminiConfigured,
  getGeminiKeySlotsStatus,
  type GeminiChatMessage,
  type GeminiCallResult,
} from './gemini.js'
import { callGroqChat, isGroqConfigured, type GroqCallResult } from './groq.js'
import { AppError } from '../utils/errors.js'
import { logger } from '../utils/logger.js'

export type AIChatMessage = GeminiChatMessage

export interface AICallOptions {
  messages: AIChatMessage[]
  model?: string
  temperature?: number
  responseFormat?: { type: 'json_object' | 'text' }
  timeoutMs?: number
}

export interface AICallResult {
  content: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  latencyMs: number
  model: string
  provider: 'gemini' | 'groq'
  keyId?: string
  fallbackUsed?: boolean
}

/**
 * Checks whether any AI provider (Gemini or Groq) is configured and active.
 */
export function isAIConfigured(): boolean {
  return isGeminiConfigured() || isGroqConfigured()
}

/**
 * Returns diagnostic status of all configured AI providers.
 */
export function getAIProviderStatus(): {
  geminiConfigured: boolean
  geminiKeys: ReturnType<typeof getGeminiKeySlotsStatus>
  groqConfigured: boolean
} {
  return {
    geminiConfigured: isGeminiConfigured(),
    geminiKeys: getGeminiKeySlotsStatus(),
    groqConfigured: isGroqConfigured(),
  }
}

/**
 * Executes an AI chat completion with two-tier failover:
 * 1. Gemini (Key 1 -> Key 2 if quota reached or failed)
 * 2. Groq (Automatic fallback if both Gemini keys fail or are exhausted)
 */
export async function callAIChat(options: AICallOptions): Promise<AICallResult> {
  const geminiAvailable = isGeminiConfigured()
  const groqAvailable = isGroqConfigured()

  if (!geminiAvailable && !groqAvailable) {
    throw AppError.internal('No AI provider (Gemini or Groq) is configured on the server.')
  }

  // Tier 1: Try Gemini primary (Key 1 or Key 2)
  if (geminiAvailable) {
    try {
      const geminiResult: GeminiCallResult = await callGeminiChat({
        messages: options.messages,
        model: options.model,
        temperature: options.temperature,
        responseFormat: options.responseFormat,
        timeoutMs: options.timeoutMs,
      })

      return {
        content: geminiResult.content,
        usage: geminiResult.usage,
        latencyMs: geminiResult.latencyMs,
        model: geminiResult.model,
        provider: 'gemini',
        keyId: geminiResult.keyId,
        fallbackUsed: false,
      }
    } catch (geminiErr: unknown) {
      const errMessage = (geminiErr as Error).message || ''

      if (!groqAvailable) {
        logger.error(
          { err: errMessage },
          'Gemini failed and no Groq fallback API key is configured.'
        )
        throw geminiErr
      }

      logger.warn(
        { err: errMessage },
        'All Gemini keys failed or exhausted quota. Triggering automatic fallback to Groq...'
      )
    }
  }

  // Tier 2: Groq Fallback
  if (groqAvailable) {
    try {
      const startTime = Date.now()
      const groqResult: GroqCallResult = await callGroqChat({
        messages: options.messages,
        model: options.model && options.model.includes('/') ? options.model : undefined,
        temperature: options.temperature,
        responseFormat: options.responseFormat,
        timeoutMs: options.timeoutMs,
      })

      return {
        content: groqResult.content,
        usage: groqResult.usage,
        latencyMs: Date.now() - startTime,
        model: groqResult.model,
        provider: 'groq',
        fallbackUsed: geminiAvailable, // true if Gemini was configured but failed over
      }
    } catch (groqErr: unknown) {
      const groqMsg = (groqErr as Error).message || ''
      logger.error({ err: groqMsg }, 'Groq fallback AI request also failed.')
      throw AppError.internal(
        `AI processing failed across all providers (Gemini and Groq fallback): ${groqMsg}`,
        { originalError: groqMsg }
      )
    }
  }

  throw AppError.internal('AI call failed: exhausted all configured providers.')
}
