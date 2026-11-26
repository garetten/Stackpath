'use client'

import { useState } from 'react'
import { Bot, CheckCircle2, CircleAlert, Loader2, Sparkles, XCircle } from 'lucide-react'
import type { Verdict } from '@/app/api/verify/route'
import { cn } from '@/lib/utils'

const QUESTION =
  'Explain in your own words how position: absolute works and what ancestor it positions relative to.'
const MAX = 1200
const MIN = 20

const verdictMeta = {
  pass: { label: 'Verified', icon: CheckCircle2, className: 'border-success/30 bg-success/10 text-success' },
  partial: { label: 'Partially correct', icon: CircleAlert, className: 'border-info/30 bg-info/10 text-info' },
  fail: { label: 'Not yet', icon: XCircle, className: 'border-destructive/30 bg-destructive/10 text-destructive' },
} as const

export function AiMentorPanel() {
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Verdict | null>(null)
  const [error, setError] = useState<string | null>(null)

  const tooShort = answer.trim().length < MIN

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (tooShort || loading) return
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: QUESTION, answer }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Verification failed.')
      setResult(data as Verdict)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed.')
    } finally {
      setLoading(false)
    }
  }

  const meta = result ? verdictMeta[result.verdict] : null

  return (
    <aside
      aria-labelledby="mentor-title"
      className="flex w-full shrink-0 flex-col border-t border-border bg-sidebar xl:w-96 xl:border-l xl:border-t-0"
    >
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-border px-4">
        <div className="flex size-7 items-center justify-center rounded-md bg-gradient-to-br from-ai to-ai-2 text-white">
          <Bot className="size-4" aria-hidden="true" />
        </div>
        <h2 id="mentor-title" className="text-sm font-semibold">
          AI Tech Lead Mentor
        </h2>
        <span className="ml-auto flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
          <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
          online
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
        <div className="flex items-center justify-between font-mono text-[11px] text-muted-foreground">
          <span>exam / ui.react / css-positioning</span>
          <span>Q 3 of 5</span>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="size-3.5 text-ai" aria-hidden="true" />
            Mentor asks
          </div>
          <p className="mt-2 text-pretty text-sm leading-relaxed">
            Explain in your own words how{' '}
            <code className="rounded border border-border bg-secondary px-1 py-0.5 font-mono text-[12px] text-ai">
              position: absolute
            </code>{' '}
            works and what ancestor it positions relative to.
          </p>
        </div>

        {result && meta ? (
          <div className="rounded-xl border border-border bg-card p-4" aria-live="polite">
            <div className="flex items-center justify-between">
              <span
                className={cn(
                  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[11px]',
                  meta.className,
                )}
              >
                <meta.icon className="size-3" aria-hidden="true" />
                {meta.label}
              </span>
              <span className="font-mono text-sm font-semibold">
                {Math.round(result.score)}
                <span className="text-muted-foreground">/100</span>
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-foreground/90">{result.feedback}</p>
            {result.strengths.length > 0 ? (
              <div className="mt-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-success">Strengths</p>
                <ul className="mt-1 flex flex-col gap-1 text-xs leading-relaxed text-muted-foreground">
                  {result.strengths.map((s) => (
                    <li key={s}>{`+ ${s}`}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {result.gaps.length > 0 ? (
              <div className="mt-3">
                <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">Gaps</p>
                <ul className="mt-1 flex flex-col gap-1 text-xs leading-relaxed text-muted-foreground">
                  {result.gaps.map((g) => (
                    <li key={g}>{`- ${g}`}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {error}
          </p>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-auto flex flex-col gap-3">
          <label htmlFor="exam-answer" className="text-xs font-medium text-muted-foreground">
            Your answer
          </label>
          <div className="rounded-xl border border-border bg-card focus-within:border-ai/60 focus-within:ring-2 focus-within:ring-ai/20">
            <textarea
              id="exam-answer"
              value={answer}
              onChange={(e) => setAnswer(e.target.value.slice(0, MAX))}
              rows={7}
              maxLength={MAX}
              placeholder="An absolutely positioned element is removed from the normal flow and..."
              className="block w-full resize-none rounded-t-xl bg-transparent px-3 py-3 text-sm leading-relaxed placeholder:text-muted-foreground/70 focus:outline-none"
            />
            <div className="flex items-center justify-between border-t border-border px-3 py-2 font-mono text-[11px] text-muted-foreground">
              <span>{tooShort ? `min ${MIN} chars` : 'ready'}</span>
              <span aria-live="polite">
                {answer.length} / {MAX}
              </span>
            </div>
          </div>
          <button
            type="submit"
            disabled={tooShort || loading}
            className="relative inline-flex h-10 items-center justify-center gap-2 overflow-hidden rounded-lg bg-gradient-to-r from-ai to-ai-2 px-4 text-sm font-medium text-white shadow-[0_0_24px_-6px_var(--ai)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
          >
            {loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="size-4" aria-hidden="true" />
            )}
            {loading ? 'Verifying...' : 'Submit Answer for Verification'}
          </button>
          <p className="text-center text-[11px] text-muted-foreground">
            Passing all 5 questions completes React and unlocks Next.js.
          </p>
        </form>
      </div>
    </aside>
  )
}
