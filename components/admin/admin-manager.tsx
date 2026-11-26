'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  FolderPlus,
  FilePlus2,
  Trash2,
  Loader2,
  BookOpen,
  GitBranch,
} from 'lucide-react'

interface SkillItem {
  id: string
  name: string
  description: string
  order: number
  unlockedBy: { id: string; name: string }[]
  modules: {
    id: string
    title: string
    order: number
  }[]
}

export function AdminManager({ skills }: { skills: SkillItem[] }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  // Состояние формы нового навыка
  const [skillName, setSkillName] = useState('')
  const [skillDesc, setSkillDesc] = useState('')
  const [skillOrder, setSkillOrder] = useState(skills.length + 1)
  const [topicsRaw, setTopicsRaw] = useState('')
  const [parentIds, setParentIds] = useState<string[]>([])

  // Состояние формы нового урока
  const [selectedSkillId, setSelectedSkillId] = useState(skills[0]?.id ?? '')
  const [modTitle, setModTitle] = useState('')
  const [modOrder, setModOrder] = useState(1)
  const [modText, setModText] = useState('')
  const [modTask, setModTask] = useState('')

  const toggleParent = (id: string) => {
    setParentIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleCreateSkill = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'skill',
          name: skillName,
          description: skillDesc,
          order: skillOrder,
          topicsRaw,
          unlockedByIds: parentIds,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Ошибка создания навыка')
        return
      }

      setSkillName('')
      setSkillDesc('')
      setTopicsRaw('')
      setParentIds([])
      setMessage('Навык успешно добавлен в дерево!')
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedSkillId) return
    setLoading(true)
    setMessage(null)

    try {
      const res = await fetch('/api/admin/skills', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'module',
          skill_id: selectedSkillId,
          title: modTitle,
          order: modOrder,
          text: modText,
          task: modTask,
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        setMessage(data.error || 'Ошибка добавления урока')
        return
      }

      setModTitle('')
      setModText('')
      setModTask('')
      setModOrder((prev) => prev + 1)
      setMessage('Урок добавлен в модуль!')
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (type: 'skill' | 'module', id: string) => {
    if (!confirm('Удалить элемент без возможности восстановления?')) return
    setLoading(true)
    try {
      await fetch(`/api/admin/skills?type=${type}&id=${id}`, {
        method: 'DELETE',
      })
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className='space-y-8'>
      {message && (
        <div className='p-4 rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-sm'>
          {message}
        </div>
      )}

      <div className='grid grid-cols-1 lg:grid-cols-2 gap-6'>
        {/* Форма 1: Новый навык */}
        <form
          onSubmit={handleCreateSkill}
          className='p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4'
        >
          <div className='flex items-center gap-2 text-indigo-400 font-semibold'>
            <FolderPlus className='w-5 h-5' />
            <h2>Новый узел навыка (Skill)</h2>
          </div>

          <div className='grid grid-cols-3 gap-3'>
            <input
              required
              placeholder='Название (напр. Next.js)'
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              className='col-span-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500'
            />
            <input
              type='number'
              min={0}
              placeholder='Порядок'
              value={skillOrder}
              onChange={(e) => setSkillOrder(Number(e.target.value))}
              className='px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500'
            />
          </div>

          <textarea
            required
            rows={2}
            placeholder='Краткое описание навыка для карточки...'
            value={skillDesc}
            onChange={(e) => setSkillDesc(e.target.value)}
            className='w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none'
          />

          <input
            placeholder='Теги тем через запятую (SSR, App Router, Server Actions)'
            value={topicsRaw}
            onChange={(e) => setTopicsRaw(e.target.value)}
            className='w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500'
          />

          {skills.length > 0 && (
            <div className='space-y-2'>
              <label className='text-xs text-slate-400 flex items-center gap-1.5'>
                <GitBranch className='w-3.5 h-3.5 text-indigo-400' />
                Требует прохождения (unlockedBy):
              </label>
              <div className='flex flex-wrap gap-2'>
                {skills.map((s) => {
                  const active = parentIds.includes(s.id)
                  return (
                    <button
                      key={s.id}
                      type='button'
                      onClick={() => toggleParent(s.id)}
                      className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                        active
                          ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {s.name}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <button
            type='submit'
            disabled={loading}
            className='w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2'
          >
            {loading && <Loader2 className='w-4 h-4 animate-spin' />}
            Создать навык
          </button>
        </form>

        {/* Форма 2: Новый урок */}
        <form
          onSubmit={handleCreateModule}
          className='p-6 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4'
        >
          <div className='flex items-center gap-2 text-emerald-400 font-semibold'>
            <FilePlus2 className='w-5 h-5' />
            <h2>Новый урок (Module)</h2>
          </div>

          <div className='grid grid-cols-3 gap-3'>
            <select
              value={selectedSkillId}
              onChange={(e) => setSelectedSkillId(e.target.value)}
              className='col-span-2 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500'
            >
              {skills.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <input
              type='number'
              min={0}
              placeholder='№ урока'
              value={modOrder}
              onChange={(e) => setModOrder(Number(e.target.value))}
              className='px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500'
            />
          </div>

          <input
            required
            placeholder='Заголовок урока'
            value={modTitle}
            onChange={(e) => setModTitle(e.target.value)}
            className='w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500'
          />

          <textarea
            required
            rows={4}
            placeholder='Теория урока в формате Markdown (# Заголовок, ```js код ```)...'
            value={modText}
            onChange={(e) => setModText(e.target.value)}
            className='w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500 resize-none'
          />

          <textarea
            required
            rows={2}
            placeholder='Контрольный вопрос для AI Mentoring...'
            value={modTask}
            onChange={(e) => setModTask(e.target.value)}
            className='w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500 resize-none'
          />

          <button
            type='submit'
            disabled={loading || skills.length === 0}
            className='w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2'
          >
            {loading && <Loader2 className='w-4 h-4 animate-spin' />}
            Добавить урок
          </button>
        </form>
      </div>

      {/* Текущая структура дерева */}
      <section className='p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4'>
        <h2 className='text-lg font-semibold text-white flex items-center gap-2'>
          <BookOpen className='w-5 h-5 text-indigo-400' />
          Структура курсов в базе ({skills.length})
        </h2>

        <div className='space-y-4'>
          {skills.map((skill) => (
            <div
              key={skill.id}
              className='p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3'
            >
              <div className='flex items-center justify-between gap-4'>
                <div>
                  <div className='font-semibold text-white flex items-center gap-2'>
                    <span className='text-xs font-mono text-indigo-400'>
                      #{skill.order}
                    </span>
                    <span>{skill.name}</span>
                  </div>
                  {skill.unlockedBy.length > 0 && (
                    <div className='text-xs text-slate-500 mt-0.5'>
                      Открывается после:{' '}
                      {skill.unlockedBy.map((u) => u.name).join(', ')}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => handleDelete('skill', skill.id)}
                  className='p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors'
                  title='Удалить навык'
                >
                  <Trash2 className='w-4 h-4' />
                </button>
              </div>

              {skill.modules.length > 0 && (
                <div className='pl-4 border-l border-slate-800 space-y-1.5'>
                  {skill.modules.map((mod) => (
                    <div
                      key={mod.id}
                      className='flex items-center justify-between text-xs text-slate-300 py-1'
                    >
                      <span>
                        <span className='text-slate-500 font-mono mr-2'>
                          {mod.order}.
                        </span>
                        {mod.title}
                      </span>
                      <button
                        onClick={() => handleDelete('module', mod.id)}
                        className='text-slate-600 hover:text-rose-400 transition-colors'
                        title='Удалить урок'
                      >
                        <Trash2 className='w-3.5 h-3.5' />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
