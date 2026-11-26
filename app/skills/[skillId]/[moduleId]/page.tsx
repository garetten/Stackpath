import React from 'react'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { ArrowLeft, BookOpenText, CheckCircle2 } from 'lucide-react'
import { TopicVerifier } from '@/components/dashboard/topic-verifier'
import { auth } from '@/auth'
import { checkSkillAccess } from '@/lib/access'

interface ModulePageProps {
  params: Promise<{
    skillId: string
    moduleId: string
  }>
}

export default async function SkillPage({ params }: ModulePageProps) {
  const { skillId, moduleId } = await params
  const session = await auth()
  const userId = session?.user?.id

  const { exists, isSkillUnlocked, completedIds, skill } =
    await checkSkillAccess(skillId, userId)

  if (!exists || !skill) {
    redirect('/')
  }

  // 1. Защита уровня навыка: если предыдущий навык в дереве не пройден — возвращаем на главную
  if (!isSkillUnlocked) {
    redirect('/')
  }

  const moduleIndex = skill.modules.findIndex((m) => m.id === moduleId)
  const moduleData = moduleIndex !== -1 ? skill.modules[moduleIndex] : null

  if (!moduleData) {
    return (
      <div className='min-h-screen bg-slate-950 text-white p-12 text-center space-y-4'>
        <h1 className='text-2xl font-bold text-rose-400'>Тема не найдена</h1>
        <p className='text-sm text-slate-400'>
          Искали тему: <code className='text-indigo-400'>{moduleId}</code>
        </p>
        <Link
          href={`/skills/${skillId}`}
          className='text-indigo-400 hover:underline inline-block'
        >
          Назад к списку тем
        </Link>
      </div>
    )
  }

  // 2. Защита уровня урока: нельзя открыть урок по прямой ссылке, пока не сдан предыдущий
  const isModuleUnlocked =
    moduleIndex === 0 || completedIds.has(skill.modules[moduleIndex - 1].id)

  if (!isModuleUnlocked) {
    redirect(`/skills/${skillId}`)
  }

  const isCompleted = completedIds.has(moduleData.id)

  return (
    <div className='min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12'>
      <div className='max-w-4xl mx-auto space-y-8'>
        <Link
          href={`/skills/${skillId}`}
          className='inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors'
        >
          <ArrowLeft className='w-4 h-4' />
          Назад к темам модуля
        </Link>

        {/* Заголовок */}
        <div className='space-y-2 border-b border-slate-800 pb-6'>
          <div className='flex items-center justify-between gap-4'>
            <div className='inline-flex items-center gap-2 text-xs font-mono uppercase text-indigo-400'>
              <span>{skill.name}</span>
              <span>•</span>
              <span>Урок {moduleData.order}</span>
            </div>

            {isCompleted && (
              <span className='inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400'>
                <CheckCircle2 className='w-3.5 h-3.5' />
                Пройдено
              </span>
            )}
          </div>
          <h1 className='text-3xl font-bold text-white'>{moduleData.title}</h1>
        </div>

        {/* Блок теории с рендерингом Markdown */}
        <section className='bg-slate-900/50 border border-slate-800 rounded-2xl p-6 md:p-8 space-y-4'>
          <div className='flex items-center gap-2 text-indigo-400 font-medium'>
            <BookOpenText className='w-5 h-5' />
            <h2>Краткая теория</h2>
          </div>

          <div className='text-slate-300 leading-relaxed text-sm md:text-base space-y-4'>
            <ReactMarkdown
              components={{
                h1: ({ children }) => (
                  <h3 className='text-xl font-bold text-white pt-2'>
                    {children}
                  </h3>
                ),
                h2: ({ children }) => (
                  <h4 className='text-lg font-semibold text-white pt-2'>
                    {children}
                  </h4>
                ),
                h3: ({ children }) => (
                  <h5 className='text-base font-semibold text-indigo-300 pt-1'>
                    {children}
                  </h5>
                ),
                p: ({ children }) => (
                  <p className='text-slate-300 leading-relaxed'>{children}</p>
                ),
                ul: ({ children }) => (
                  <ul className='list-disc list-inside space-y-1.5 text-slate-300 pl-1'>
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className='list-decimal list-inside space-y-1.5 text-slate-300 pl-1'>
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className='leading-relaxed'>{children}</li>
                ),
                strong: ({ children }) => (
                  <strong className='font-semibold text-white'>
                    {children}
                  </strong>
                ),
                code: ({ className, children, ...props }) => {
                  const isBlock = Boolean(className)
                  if (isBlock) {
                    return (
                      <code
                        className='block font-mono text-xs md:text-sm text-indigo-200 overflow-x-auto'
                        {...props}
                      >
                        {children}
                      </code>
                    )
                  }
                  return (
                    <code
                      className='px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700/80 font-mono text-xs text-indigo-300'
                      {...props}
                    >
                      {children}
                    </code>
                  )
                },
                pre: ({ children }) => (
                  <pre className='p-4 rounded-xl bg-slate-950 border border-slate-800 overflow-x-auto my-3'>
                    {children}
                  </pre>
                ),
                blockquote: ({ children }) => (
                  <blockquote className='border-l-2 border-indigo-500 pl-4 py-1 text-slate-400 italic'>
                    {children}
                  </blockquote>
                ),
              }}
            >
              {moduleData.text ?? ''}
            </ReactMarkdown>
          </div>
        </section>

        {/* Клиентский блок формы ИИ-проверки */}
        <TopicVerifier
          skillId={skillId}
          topicId={moduleData.id}
          question={moduleData.task ?? ''}
        />
      </div>
    </div>
  )
}
