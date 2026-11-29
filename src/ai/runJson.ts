import { z } from 'zod'
import { callAIChat, type AIChatMessage } from './provider.js'
import { AppError } from '../utils/errors.js'
import { logger } from '../utils/logger.js'

export interface RunJsonOptions<T> {
  systemPrompt: string
  userPrompt: string
  schema: z.ZodType<T>
  model?: string
  temperature?: number
  maxValidationRetries?: number
  timeoutMs?: number
}

export interface RunJsonResult<T> {
  data: T
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  totalLatencyMs: number
  model: string
  attempts: number
  provider?: 'gemini' | 'groq'
}

/**
 * Extracts and cleans a JSON substring from a model response,
 * removing markdown code fences or conversational wrapping if present.
 */
function cleanJsonString(content: string): string {
  let cleaned = content.trim()

  // Remove markdown code fences: ```json ... ``` or ``` ... ```
  if (cleaned.startsWith('```')) {
    cleaned = cleaned
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim()
  }

  // If there's still text before the first '{' or '[', find the JSON boundaries
  const firstBrace = cleaned.indexOf('{')
  const firstBracket = cleaned.indexOf('[')
  let startIndex = -1

  if (firstBrace !== -1 && firstBracket !== -1) {
    startIndex = Math.min(firstBrace, firstBracket)
  } else if (firstBrace !== -1) {
    startIndex = firstBrace
  } else if (firstBracket !== -1) {
    startIndex = firstBracket
  }

  const lastBrace = cleaned.lastIndexOf('}')
  const lastBracket = cleaned.lastIndexOf(']')
  const endIndex = Math.max(lastBrace, lastBracket)

  if (startIndex !== -1 && endIndex !== -1 && endIndex > startIndex) {
    cleaned = cleaned.slice(startIndex, endIndex + 1)
  }

  return cleaned
}

/**
 * Runs a structured JSON completion with automatic validation-error retry loops.
 * Seamlessly routes to Gemini (Key 1 -> Key 2) with fallback to Groq.
 */
export async function runJson<T>(options: RunJsonOptions<T>): Promise<RunJsonResult<T>> {
  const maxRetries = options.maxValidationRetries ?? 2
  const messages: AIChatMessage[] = [
    { role: 'system', content: options.systemPrompt },
    { role: 'user', content: options.userPrompt },
  ]

  let attempts = 0
  let totalPromptTokens = 0
  let totalCompletionTokens = 0
  let totalTokens = 0
  let totalLatency = 0
  let lastModel = ''
  let lastProvider: 'gemini' | 'groq' | undefined

  while (attempts <= maxRetries) {
    attempts++

    const result = await callAIChat({
      messages,
      model: options.model,
      temperature: options.temperature ?? 0.1,
      responseFormat: { type: 'json_object' },
      timeoutMs: options.timeoutMs,
    })

    totalPromptTokens += result.usage.promptTokens
    totalCompletionTokens += result.usage.completionTokens
    totalTokens += result.usage.totalTokens
    totalLatency += result.latencyMs
    lastModel = result.model
    lastProvider = result.provider

    let rawJson: unknown
    try {
      const sanitized = cleanJsonString(result.content)
      rawJson = JSON.parse(sanitized)
    } catch (parseErr) {
      logger.warn(
        { attempt: attempts, parseError: (parseErr as Error).message },
        'Failed to parse JSON response from AI provider'
      )
      if (attempts > maxRetries) {
        throw AppError.unprocessable(
          `Failed to parse valid JSON from AI response after ${attempts} attempts: ${(parseErr as Error).message}`
        )
      }

      messages.push({ role: 'assistant', content: result.content })
      messages.push({
        role: 'user',
        content: `Your previous response was not valid JSON: ${(parseErr as Error).message}. Return ONLY valid JSON with no markdown wrapping.`,
      })
      continue
    }

    const validation = options.schema.safeParse(rawJson)
    if (validation.success) {
      return {
        data: validation.data,
        usage: {
          promptTokens: totalPromptTokens,
          completionTokens: totalCompletionTokens,
          totalTokens,
        },
        totalLatencyMs: totalLatency,
        model: lastModel,
        attempts,
        provider: lastProvider,
      }
    }

    const errorIssues = validation.error.issues
      .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
      .join('; ')

    logger.warn({ attempt: attempts, errorIssues }, 'AI output failed schema validation')

    if (attempts > maxRetries) {
      throw AppError.unprocessable(
        `AI output failed schema validation after ${attempts} attempts: ${errorIssues}`,
        { issues: validation.error.issues }
      )
    }

    // Add correction turn
    messages.push({ role: 'assistant', content: result.content })
    messages.push({
      role: 'user',
      content: `The JSON response did not match the required schema. Fix the following validation errors:\n${errorIssues}\nReturn the corrected JSON strictly matching the schema.`,
    })
  }

  throw AppError.unprocessable('Validation retries exhausted')
}
