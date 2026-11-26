import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Lock,
  BookOpen,
  Sparkles,
} from 'lucide-react'
import { auth } from '@/auth'
import { checkSkillAccess } from '@/lib/access'

interface SkillTopicsPageProps {
  params: Promise<{ skillId: string }>
}

export default async function SkillTopicsPage({
  params,
}: SkillTopicsPageProps) {
  const { skillId } = await params
  const session = await auth()
  const userId = session?.user?.id

  const { exists, isSkillUnlocked, completedIds, skill } =
    await checkSkillAccess(skillId, userId)

  if (!exists || !skill) {
    return (
      <div className='min-h-screen bg-slate-950 text-white p-12 text-center'>
        <h1 className='text-2xl font-bold'>Навык не найден</h1>
        <Link
          href='/'
          className='text-indigo-400 hover:underline mt-4 inline-block'
        >
          Вернуться на главную
        </Link>
      </div>
    )
  }

  // Серверная защита: не пускаем по прямой ссылке в заблокированный навык
  if (!isSkillUnlocked) {
    redirect('/')
  }

  const completedCount = skill.modules.filter((m) =>
    completedIds.has(m.id),
  ).length
  const totalCount = skill.modules.length
  const progress =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className='min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12'>
      <div className='max-w-4xl mx-auto space-y-8'>
        <Link
          href='/'
          className='inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors'
        >
          <ArrowLeft className='w-4 h-4' />
          Назад к Дереву Навыков
        </Link>

        {/* Шапка навыка */}
        <div className='flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur'>
          <div className='space-y-2'>
            <div className='inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'>
              <Sparkles className='w-3 h-3' />
              МОДУЛЬ ОБУЧЕНИЯ
            </div>
            <h1 className='text-3xl font-bold tracking-tight text-white'>
              {skill.name}
            </h1>
            <p className='text-slate-400 text-sm max-w-xl'>
              {skill.description}
            </p>
          </div>

          <div className='flex items-center gap-3 bg-slate-950/80 px-4 py-3 rounded-xl border border-slate-800'>
            <div className='text-right'>
              <div className='text-xs text-slate-400'>Прогресс модуля</div>
              <div className='text-sm font-semibold text-emerald-400'>
                {completedCount} из {totalCount} тем ({progress}%)
              </div>
            </div>
          </div>
        </div>

        {/* Список тем */}
        <div className='space-y-4'>
          <h2 className='text-lg font-semibold text-slate-200 flex items-center gap-2'>
            <BookOpen className='w-5 h-5 text-indigo-400' />
            Темы для изучения
          </h2>

          <div className='grid gap-4'>
            {skill.modules.map((mod, index) => {
              const isCompleted = completedIds.has(mod.id)
              // Урок открыт, если он первый в списке ИЛИ предыдущий урок уже сдан
              const isModuleUnlocked =
                index === 0 || completedIds.has(skill.modules[index - 1].id)

              // Убираем markdown-символы (#, *, `) из однострочного превью
              const cleanPreview = mod.text
                .replace(/[#*`>-]/g, '')
                .replace(/\s+/g, ' ')
                .trim()

              if (!isModuleUnlocked) {
                return (
                  <div
                    key={mod.id}
                    className='p-5 rounded-xl bg-slate-900/40 border border-slate-800/60 opacity-60 cursor-not-allowed flex items-center justify-between gap-4'
                  >
                    <div className='space-y-1'>
                      <h3 className='font-medium text-slate-400'>
                        {mod.title}
                      </h3>
                      <p className='text-sm text-slate-500 line-clamp-1'>
                        Сдайте предыдущую тему, чтобы открыть этот урок
                      </p>
                    </div>

                    <span className='inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg shrink-0'>
                      <Lock className='w-3.5 h-3.5' />
                      Закрыто
                    </span>
                  </div>
                )
              }

              return (
                <Link
                  key={mod.id}
                  href={`/skills/${skill.id}/${mod.id}`}
                  className='group relative p-5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900/80 transition-all duration-200 flex items-center justify-between gap-4'
                >
                  <div className='space-y-1'>
                    <h3 className='font-medium text-white group-hover:text-indigo-300 transition-colors'>
                      {mod.title}
                    </h3>
                    <p className='text-sm text-slate-400 line-clamp-1'>
                      {cleanPreview}
                    </p>
                  </div>

                  <div className='flex items-center gap-3 shrink-0'>
                    {isCompleted ? (
                      <span className='inline-flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg'>
                        <CheckCircle2 className='w-4 h-4' />
                        Сдано
                      </span>
                    ) : (
                      <span className='inline-flex items-center gap-1.5 text-xs text-slate-400 bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-lg group-hover:text-white transition-colors'>
                        <Circle className='w-4 h-4' />
                        Изучить
                      </span>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
