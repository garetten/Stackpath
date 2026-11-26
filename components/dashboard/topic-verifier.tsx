'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Brain,
  Send,
  CheckCircle2,
  XCircle,
  Loader2,
  Sparkles,
  AlertTriangle,
} from 'lucide-react'

interface VerifierProps {
  skillId: string
  topicId: string
  question: string
}

interface VerifyResult {
  passed: boolean
  score: number
  feedback: string
  strengths?: string[]
  gaps?: string[]
}

export function TopicVerifier({ skillId, topicId, question }: VerifierProps) {
  const router = useRouter()
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [result, setResult] = useState<VerifyResult | null>(null)

  const handleVerify = async () => {
    if (!answer.trim()) return

    setLoading(true)
    setErrorMsg(null)

    try {
      const response = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skillId,
          topicId,
          userAnswer: answer,
          question,
        }),
      })

      const data = await response.json()

      if (!response.ok || data.error) {
        setErrorMsg(
          data.error || 'Не удалось проверить ответ. Попробуйте ещё раз.',
        )
        return
      }

      setResult(data)

      // Обновляем серверные данные страницы, чтобы появился статус «Пройдено»
      if (data.passed) {
        router.refresh()
      }
    } catch (error) {
      console.error('Ошибка проверки:', error)
      setErrorMsg(
        'Ошибка соединения с сервером. Проверьте сеть и повторите попытку.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 md:p-8 space-y-6'>
      <div className='flex items-center gap-3'>
        <div className='p-2 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'>
          <Brain className='w-6 h-6' />
        </div>
        <div>
          <h2 className='text-lg font-semibold text-white'>
            Проверка знаний с AI Mentoring
          </h2>
          <p className='text-xs text-slate-400'>
            Ответьте своими словами. AI проверит точность ответа.
          </p>
        </div>
      </div>

      <div className='p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-medium text-sm md:text-base'>
        «{question}»
      </div>

      <div className='space-y-3'>
        <textarea
          rows={4}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder='Напишите ваш ответ здесь...'
          className='w-full p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 text-sm transition-colors resize-none'
        />

        <div className='flex items-center justify-between'>
          <span className='text-xs text-slate-500'>
            Минимум пару предложений для объективной оценки
          </span>
          <button
            onClick={handleVerify}
            disabled={loading || !answer.trim()}
            className='inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-sm transition-all duration-200 shadow-lg shadow-indigo-600/20'
          >
            {loading ? (
              <Loader2 className='w-4 h-4 animate-spin' />
            ) : (
              <Send className='w-4 h-4' />
            )}
            {loading ? 'Проверяем...' : 'Проверить ответ'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className='p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2'>
          <AlertTriangle className='w-4 h-4 text-rose-400 shrink-0' />
          <span>{errorMsg}</span>
        </div>
      )}

      {result && (
        <div
          className={`space-y-4 p-5 rounded-xl border ${
            result.passed
              ? 'bg-emerald-500/10 border-emerald-500/25'
              : 'bg-rose-500/10 border-rose-500/25'
          }`}
        >
          <div className='space-y-1.5'>
            <div
              className={`flex items-center gap-2 text-sm font-semibold ${
                result.passed ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {result.passed ? (
                <CheckCircle2 className='w-4 h-4 shrink-0' />
              ) : (
                <XCircle className='w-4 h-4 shrink-0' />
              )}
              <span>
                {result.passed ? 'Тема засчитана!' : 'Требуется доработка'}{' '}
                (Score: {result.score}/100)
              </span>
            </div>
            <p className='text-xs md:text-sm text-slate-200 leading-relaxed'>
              {result.feedback}
            </p>
          </div>

          {/* Сильные стороны и зоны роста */}
          {((result.strengths && result.strengths.length > 0) ||
            (result.gaps && result.gaps.length > 0)) && (
            <div className='grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-800/70'>
              {result.strengths && result.strengths.length > 0 && (
                <div className='rounded-lg bg-slate-950/60 border border-emerald-500/15 p-3 space-y-1.5'>
                  <div className='flex items-center gap-1.5 text-xs font-medium text-emerald-400'>
                    <Sparkles className='w-3.5 h-3.5' />
                    <span>Сильные стороны</span>
                  </div>
                  <ul className='space-y-1 text-xs text-slate-300 list-disc list-inside'>
                    {result.strengths.map((item, idx) => (
                      <li key={idx} className='leading-snug'>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {result.gaps && result.gaps.length > 0 && (
                <div className='rounded-lg bg-slate-950/60 border border-amber-500/15 p-3 space-y-1.5'>
                  <div className='flex items-center gap-1.5 text-xs font-medium text-amber-400'>
                    <AlertTriangle className='w-3.5 h-3.5' />
                    <span>Что можно улучшить</span>
                  </div>
                  <ul className='space-y-1 text-xs text-slate-300 list-disc list-inside'>
                    {result.gaps.map((item, idx) => (
                      <li key={idx} className='leading-snug'>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
