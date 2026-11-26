import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  ArrowLeft,
  Award,
  BookCheck,
  Calendar,
  CheckCircle2,
  Layers,
  LogOut,
  Mail,
  Shield,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from 'lucide-react'
import { auth, signOut } from '@/auth'
import { prisma } from '@/lib/prisma'
import { ProfileNameForm } from '@/components/profile/profile-name-form'

export default async function ProfilePage() {
  const session = await auth()
  const userId = session?.user?.id

  if (!userId) {
    redirect('/login')
  }

  // 1. Загружаем данные пользователя, все навыки и прогресс
  const [user, skills, completedProgress] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        role: true,
        createdAt: true,
      },
    }),
    prisma.skill.findMany({
      orderBy: { order: 'asc' },
      include: {
        modules: {
          select: { id: true, title: true },
        },
      },
    }),
    prisma.userModuleProgress.findMany({
      where: {
        userId,
        isCompleted: true,
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        module: {
          include: {
            skill: {
              select: { id: true, name: true },
            },
          },
        },
      },
    }),
  ])

  if (!user) {
    redirect('/login')
  }

  const completedModuleIds = new Set(completedProgress.map((p) => p.moduleId))
  const totalModules = skills.reduce((acc, s) => acc + s.modules.length, 0)
  const completedModulesCount = completedModuleIds.size
  const overallPercent =
    totalModules > 0
      ? Math.round((completedModulesCount / totalModules) * 100)
      : 0

  // Полностью закрытые навыки (где пройдены все уроки)
  const masteredSkills = skills.filter(
    (skill) =>
      skill.modules.length > 0 &&
      skill.modules.every((m) => completedModuleIds.has(m.id)),
  )

  const joinedDate = new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(user.createdAt)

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

        {/* Карточка пользователя */}
        <section className='p-6 md:p-8 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-6'>
          <div className='flex items-start sm:items-center gap-4'>
            {user.image ? (
              <img
                src={user.image}
                alt={user.name ?? 'Avatar'}
                className='w-16 h-16 rounded-2xl border border-indigo-500/30 object-cover'
              />
            ) : (
              <div className='w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0'>
                <UserIcon className='w-8 h-8' />
              </div>
            )}

            <div className='space-y-1.5'>
              <div className='flex flex-wrap items-center gap-2'>
                <h1 className='text-2xl font-bold text-white'>
                  {user.name || 'Разработчик'}
                </h1>
                <span className='inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'>
                  <Shield className='w-3 h-3' />
                  {user.role}
                </span>
              </div>

              {user.email && (
                <div className='flex items-center gap-1.5 text-sm text-slate-400'>
                  <Mail className='w-3.5 h-3.5 text-slate-500' />
                  <span>{user.email}</span>
                </div>
              )}

              <div className='flex items-center gap-1.5 text-xs text-slate-500'>
                <Calendar className='w-3.5 h-3.5' />
                <span>На платформе с {joinedDate}</span>
              </div>
            </div>
          </div>

          {/* Управление профилем: смена имени, админка и выход */}
          <div className='flex flex-wrap items-center gap-3'>
            <ProfileNameForm initialName={user.name ?? ''} />

            {user.role === 'ADMIN' && (
              <Link
                href='/admin'
                className='inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 text-xs font-medium transition-colors'
              >
                <ShieldCheck className='w-3.5 h-3.5' />
                Админка
              </Link>
            )}

            <form
              action={async () => {
                'use server'
                await signOut({ redirectTo: '/login' })
              }}
            >
              <button
                type='submit'
                className='inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/30 text-xs font-medium transition-colors'
              >
                <LogOut className='w-3.5 h-3.5' />
                Выйти
              </button>
            </form>
          </div>
        </section>

        {/* Метрики прогресса */}
        <section className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
          <div className='p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2'>
            <div className='flex items-center gap-2 text-xs font-medium text-slate-400'>
              <Sparkles className='w-4 h-4 text-indigo-400' />
              <span>Общий прогресс</span>
            </div>
            <div className='text-3xl font-bold text-white'>
              {overallPercent}%
            </div>
            <div className='w-full h-1.5 rounded-full bg-slate-800 overflow-hidden'>
              <div
                className='h-full bg-indigo-500 rounded-full transition-all'
                style={{ width: `${overallPercent}%` }}
              />
            </div>
          </div>

          <div className='p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2'>
            <div className='flex items-center gap-2 text-xs font-medium text-slate-400'>
              <BookCheck className='w-4 h-4 text-emerald-400' />
              <span>Пройдено тем</span>
            </div>
            <div className='text-3xl font-bold text-white'>
              {completedModulesCount}{' '}
              <span className='text-base font-normal text-slate-500'>
                / {totalModules}
              </span>
            </div>
            <p className='text-xs text-slate-500'>
              Подтверждено экзаменами AI Mentoring
            </p>
          </div>

          <div className='p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2'>
            <div className='flex items-center gap-2 text-xs font-medium text-slate-400'>
              <Award className='w-4 h-4 text-amber-400' />
              <span>Освоено навыков</span>
            </div>
            <div className='text-3xl font-bold text-white'>
              {masteredSkills.length}{' '}
              <span className='text-base font-normal text-slate-500'>
                / {skills.length}
              </span>
            </div>
            <p className='text-xs text-slate-500'>
              Полностью закрытые ветки дерева
            </p>
          </div>
        </section>

        {/* Прогресс по каждому навыку */}
        <section className='p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4'>
          <h2 className='text-lg font-semibold text-white flex items-center gap-2'>
            <Layers className='w-5 h-5 text-indigo-400' />
            Прогресс по направлениям
          </h2>

          <div className='space-y-4'>
            {skills.map((skill) => {
              const skillTotal = skill.modules.length
              const skillDone = skill.modules.filter((m) =>
                completedModuleIds.has(m.id),
              ).length
              const skillPercent =
                skillTotal > 0 ? Math.round((skillDone / skillTotal) * 100) : 0

              return (
                <div key={skill.id} className='space-y-1.5'>
                  <div className='flex items-center justify-between text-sm'>
                    <Link
                      href={`/skills/${skill.id}`}
                      className='font-medium text-slate-200 hover:text-indigo-400 transition-colors'
                    >
                      {skill.name}
                    </Link>
                    <span className='text-xs font-mono text-slate-400'>
                      {skillDone}/{skillTotal} ({skillPercent}%)
                    </span>
                  </div>
                  <div className='w-full h-2 rounded-full bg-slate-800 overflow-hidden'>
                    <div
                      className={`h-full rounded-full transition-all ${
                        skillPercent === 100
                          ? 'bg-emerald-500'
                          : 'bg-indigo-500'
                      }`}
                      style={{ width: `${skillPercent}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Последние сданные уроки */}
        <section className='p-6 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-4'>
          <h2 className='text-lg font-semibold text-white flex items-center gap-2'>
            <CheckCircle2 className='w-5 h-5 text-emerald-400' />
            Последние сданные темы
          </h2>

          {completedProgress.length === 0 ? (
            <p className='text-sm text-slate-400'>
              Вы пока не сдали ни одной темы. Откройте первый навык в дереве и
              пройдите проверку AI Mentoring!
            </p>
          ) : (
            <div className='divide-y divide-slate-800/80'>
              {completedProgress.slice(0, 6).map((item) => (
                <Link
                  key={item.id}
                  href={`/skills/${item.module.skill.id}/${item.module.id}`}
                  className='py-3 flex items-center justify-between gap-4 hover:bg-slate-900/60 px-2 rounded-lg transition-colors'
                >
                  <div>
                    <div className='text-sm font-medium text-slate-200'>
                      {item.module.title}
                    </div>
                    <div className='text-xs text-slate-500'>
                      {item.module.skill.name}
                    </div>
                  </div>
                  <span className='text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md shrink-0'>
                    Зачтено
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
