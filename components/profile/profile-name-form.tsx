'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { Check, Loader2, Pencil } from 'lucide-react'

export function ProfileNameForm({ initialName }: { initialName: string }) {
  const router = useRouter()
  const { update } = useSession()
  const [name, setName] = useState(initialName)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed || trimmed === initialName) return

    setSaving(true)
    setSaved(false)

    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed }),
      })

      if (res.ok) {
        await update({ name: trimmed })
        setSaved(true)
        router.refresh()
        setTimeout(() => setSaved(false), 2500)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSave} className='flex items-center gap-2'>
      <div className='relative'>
        <Pencil className='w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2' />
        <input
          type='text'
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder='Ваше имя'
          maxLength={40}
          className='pl-8 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 w-44 sm:w-52'
        />
      </div>
      <button
        type='submit'
        disabled={saving || !name.trim() || name.trim() === initialName}
        className='inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white text-xs font-medium transition-colors'
      >
        {saving ? (
          <Loader2 className='w-3.5 h-3.5 animate-spin' />
        ) : saved ? (
          <Check className='w-3.5 h-3.5 text-emerald-300' />
        ) : null}
        {saved ? 'Сохранено' : 'Сохранить'}
      </button>
    </form>
  )
}
