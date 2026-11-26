import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

const PREFERRED_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.8-pro',
  'gemini-3.5-pro',
]

interface VerifyResult {
  passed: boolean
  feedback: string
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function fetchAvailableModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models',
      {
        headers: { 'x-goog-api-key': apiKey },
        signal: AbortSignal.timeout(8000),
      },
    )
    if (!res.ok) return []
    const data = await res.json()
    return (data.models ?? [])
      .filter((m: { supportedGenerationMethods?: string[]; name?: string }) =>
        m.supportedGenerationMethods?.includes('generateContent'),
      )
      .map((m: { name: string }) => m.name.replace('models/', ''))
      .filter(
        (name: string) =>
          (name.includes('gemini') || name.includes('gemma')) &&
          !name.includes('embedding') &&
          !name.includes('image') &&
          !name.includes('tts'),
      )
  } catch {
    return []
  }
}

async function callGeminiWithFallback(
  apiKey: string,
  prompt: string,
): Promise<VerifyResult> {
  let lastError =
    'Серверы Google AI временно перегружены. Попробуйте через 10 секунд.'

  const dynamicModels = await fetchAvailableModels(apiKey)
  const modelsToTry = Array.from(
    new Set([...PREFERRED_MODELS, ...dynamicModels]),
  )

  for (let round = 0; round < 2; round++) {
    if (round > 0) {
      await sleep(1500)
    }

    for (const model of modelsToTry) {
      try {
        // Модели Gemma не всегда поддерживают responseMimeType: 'application/json'
        const isGemma = model.includes('gemma')

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey,
            },
            signal: AbortSignal.timeout(12000),
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: {
                temperature: 0.3,
                ...(isGemma ? {} : { responseMimeType: 'application/json' }),
              },
            }),
          },
        )

        if (response.status === 404) {
          continue
        }

        if (response.status === 503 || response.status === 429) {
          console.warn(
            `[verify] (раунд ${round + 1}) Модель ${model} перегружена (${response.status}), пробую следующую...`,
          )
          lastError = `Серверы Google AI временно перегружены (${response.status})`
          continue
        }

        if (!response.ok) {
          const errBody = await response.text()
          console.error(
            `[verify] Ошибка Google API (${model}): ${response.status}`,
            errBody,
          )
          lastError = `Ошибка Google API (${response.status})`
          continue
        }

        const data = await response.json()
        const rawText: string | undefined =
          data?.candidates?.[0]?.content?.parts?.[0]?.text

        if (!rawText) {
          lastError = 'Пустой ответ от модели'
          continue
        }

        // Очищаем возможные markdown-обёртки ```json ... ``` перед парсингом
        const cleanedJson = rawText
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim()

        const parsed = JSON.parse(cleanedJson) as VerifyResult
        return {
          passed: Boolean(parsed.passed),
          feedback: parsed.feedback || 'Ответ проверен.',
        }
      } catch (err) {
        const isTimeout = err instanceof Error && err.name === 'TimeoutError'
        console.warn(
          `[verify] Сбой при запросе к ${model}${isTimeout ? ' (таймаут 12с)' : ''}:`,
          err,
        )
        lastError = isTimeout
          ? 'Превышено время ожидания ответа AI'
          : 'Сетевая ошибка при обращении к AI'
      }
    }
  }

  throw new Error(lastError)
}

export async function POST(req: Request) {
  try {
    const session = await auth()
    const userId = session?.user?.id

    if (!userId) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 },
      )
    }

    const apiKey = (
      process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
      process.env.GEMINI_API_KEY ||
      process.env.GOOGLE_API_KEY
    )?.trim()

    if (!apiKey) {
      return NextResponse.json(
        { error: 'На сервере не настроен GOOGLE_GENERATIVE_AI_API_KEY' },
        { status: 500 },
      )
    }

    const body = await req.json()
    const moduleId = body.topicId ?? body.moduleId ?? body.id
    const rawAnswer = body.userAnswer ?? body.answer ?? body.text ?? ''
    const answer = typeof rawAnswer === 'string' ? rawAnswer.trim() : ''

    if (!moduleId) {
      return NextResponse.json(
        { error: 'Не передан идентификатор урока' },
        { status: 400 },
      )
    }

    if (answer.length < 10) {
      return NextResponse.json(
        { error: 'Напишите более развёрнутый ответ (минимум 10 символов)' },
        { status: 400 },
      )
    }

    const moduleItem = await prisma.module.findUnique({
      where: { id: moduleId },
    })

    if (!moduleItem) {
      return NextResponse.json({ error: 'Урок не найден' }, { status: 404 })
    }

    const prompt = `Ты — строгий, но доброжелательный технический интервьюер и наставник на платформе Stackpath.
Проверь ответ студента на контрольное задание по теме урока.

Тема урока: "${moduleItem.title}"
Теория урока:
${moduleItem.text}

Контрольное задание:
${moduleItem.task}

Ответ студента:
"""
${answer}
"""

Критерии оценки:
1. Засчитывай ответ (passed: true), если студент раскрыл суть всех ключевых частей вопроса своими словами и без грубых фактических ошибок. Допускаются неточности в формулировках.
2. Не засчитывай (passed: false), если ответ слишком поверхностный, уходит от темы или содержит серьёзные ошибки.
3. В поле feedback напиши краткий, конструктивный разбор на русском языке (2–4 предложения): что отвечено верно и чего не хватило.

Верни строго валидный JSON без пояснений и без markdown-обёрток:
{"passed": boolean, "feedback": "string"}`

    const result = await callGeminiWithFallback(apiKey, prompt)

    if (result.passed) {
      await prisma.userModuleProgress.upsert({
        where: {
          userId_moduleId: { userId, moduleId },
        },
        update: {
          isCompleted: true,
        },
        create: {
          userId,
          moduleId,
          isCompleted: true,
        },
      })
    }

    return NextResponse.json(result)
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Сервис AI временно перегружен. Попробуйте отправить ответ через несколько секунд.'

    return NextResponse.json({ error: message }, { status: 503 })
  }
}
