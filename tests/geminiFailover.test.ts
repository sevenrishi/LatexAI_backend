import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  callGeminiChat,
  resetGeminiState,
  getGeminiKeySlotsStatus,
  setGeminiMockClient,
  DEFAULT_GEMINI_MODEL,
} from '../src/ai/gemini.js'
import { callAIChat, isAIConfigured, getAIProviderStatus } from '../src/ai/provider.js'
import { runJson } from '../src/ai/runJson.js'
import { setGroqClient } from '../src/ai/groq.js'
import { z } from 'zod'
import type { GoogleGenAI } from '@google/genai'
import type Groq from 'groq-sdk'

describe('Gemini Dual-Key & Groq Fallback Architecture', () => {
  beforeEach(() => {
    resetGeminiState()
    setGeminiMockClient(null)
    setGroqClient(null)
  })

  afterEach(() => {
    resetGeminiState()
    setGeminiMockClient(null)
    setGroqClient(null)
  })

  it('reports correct default Gemini model as gemini-4-hydrogen', () => {
    expect(DEFAULT_GEMINI_MODEL).toBe('gemini-4-hydrogen')
  })

  it('successfully completes request via Gemini mock client', async () => {
    const mockGenerateContent = vi.fn().mockResolvedValue({
      text: JSON.stringify({ title: 'Senior Cloud Architect', level: 'senior' }),
      usageMetadata: {
        promptTokenCount: 120,
        candidatesTokenCount: 45,
        totalTokenCount: 165,
      },
    })

    const mockAi = {
      models: {
        generateContent: mockGenerateContent,
      },
    } as unknown as GoogleGenAI

    setGeminiMockClient(mockAi)

    const result = await callGeminiChat({
      messages: [
        { role: 'system', content: 'You are a test system.' },
        { role: 'user', content: 'Extract details.' },
      ],
      responseFormat: { type: 'json_object' },
    })

    expect(result.provider).toBe('gemini')
    expect(result.model).toBe('gemini-4-hydrogen')
    expect(result.usage.totalTokens).toBe(165)
    expect(result.content).toContain('Senior Cloud Architect')
    expect(mockGenerateContent).toHaveBeenCalledTimes(1)
  })

  it('runs runJson with native JSON cleaning and validation', async () => {
    const mockGenerateContent = vi.fn().mockResolvedValue({
      // Simulate model wrapping response in markdown fences
      text: '```json\n{"name": "Frontend Lead", "years": 8}\n```',
      usageMetadata: {
        promptTokenCount: 50,
        candidatesTokenCount: 20,
        totalTokenCount: 70,
      },
    })

    setGeminiMockClient({
      models: { generateContent: mockGenerateContent },
    } as unknown as GoogleGenAI)

    const schema = z.object({
      name: z.string(),
      years: z.number(),
    })

    const res = await runJson({
      systemPrompt: 'Return role JSON.',
      userPrompt: 'Get lead.',
      schema,
    })

    expect(res.data.name).toBe('Frontend Lead')
    expect(res.data.years).toBe(8)
    expect(res.provider).toBe('gemini')
  })

  it('falls back to Groq when Gemini throws quota exhausted / 429 error', async () => {
    // Gemini fails with 429 Resource Exhausted
    const mockGemini = {
      models: {
        generateContent: vi
          .fn()
          .mockRejectedValue(
            new Error('429 RESOURCE_EXHAUSTED: Quota exceeded for gemini-4-hydrogen')
          ),
      },
    } as unknown as GoogleGenAI

    // Groq fallback succeeds
    const mockGroqCreate = vi.fn().mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify({ status: 'groq-fallback-ok', matched: true }),
          },
        },
      ],
      usage: {
        prompt_tokens: 80,
        completion_tokens: 30,
        total_tokens: 110,
      },
    })

    const mockGroq = {
      chat: {
        completions: {
          create: mockGroqCreate,
        },
      },
    } as unknown as Groq

    setGeminiMockClient(mockGemini)
    setGroqClient(mockGroq)

    const result = await callAIChat({
      messages: [{ role: 'user', content: 'Test failover to Groq.' }],
      responseFormat: { type: 'json_object' },
    })

    expect(result.provider).toBe('groq')
    expect(result.fallbackUsed).toBe(true)
    expect(result.content).toContain('groq-fallback-ok')
    expect(mockGroqCreate).toHaveBeenCalledTimes(1)
  })

  it('automatically switches from Key 1 to Key 2 when Key 1 reaches quota', async () => {
    const key1Generate = vi
      .fn()
      .mockRejectedValue(new Error('429 RESOURCE_EXHAUSTED: Rate limit exceeded for project 12345'))
    const key2Generate = vi.fn().mockResolvedValue({
      text: JSON.stringify({ role: 'Backend Engineer', fromKey: 2 }),
      usageMetadata: {
        promptTokenCount: 100,
        candidatesTokenCount: 50,
        totalTokenCount: 150,
      },
    })

    const slot1 = {
      id: 'key1' as const,
      apiKey: 'test-key-1',
      client: { models: { generateContent: key1Generate } } as unknown as GoogleGenAI,
      status: 'healthy' as const,
      cooldownUntil: 0,
      failureCount: 0,
      lastUsed: 0,
    }

    const slot2 = {
      id: 'key2' as const,
      apiKey: 'test-key-2',
      client: { models: { generateContent: key2Generate } } as unknown as GoogleGenAI,
      status: 'healthy' as const,
      cooldownUntil: 0,
      failureCount: 0,
      lastUsed: 0,
    }

    const { setGeminiKeySlotsForTesting } = await import('../src/ai/gemini.js')
    setGeminiKeySlotsForTesting([slot1, slot2])

    const result = await callGeminiChat({
      messages: [{ role: 'user', content: 'Extract skills' }],
      responseFormat: { type: 'json_object' },
    })

    // Verify Key 1 was tried, failed with 429, and Key 2 was automatically used
    expect(key1Generate).toHaveBeenCalledTimes(1)
    expect(key2Generate).toHaveBeenCalledTimes(1)
    expect(result.keyId).toBe('key2')
    expect(result.content).toContain('fromKey')
    expect(result.provider).toBe('gemini')

    // Verify Key 1 was marked as rate_limited
    expect(slot1.status).toBe('rate_limited')
    expect(slot1.cooldownUntil).toBeGreaterThan(Date.now() - 1000)
  })

  it('provides comprehensive diagnostic provider status', () => {
    expect(typeof isAIConfigured()).toBe('boolean')
    const keyStatuses = getGeminiKeySlotsStatus()
    expect(Array.isArray(keyStatuses)).toBe(true)

    const status = getAIProviderStatus()
    expect(typeof status.geminiConfigured).toBe('boolean')
    expect(Array.isArray(status.geminiKeys)).toBe(true)
    expect(typeof status.groqConfigured).toBe('boolean')
  })
})
