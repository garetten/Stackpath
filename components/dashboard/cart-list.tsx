import { SkillCard, type SkillCardData } from './skill-card'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth' // проверь путь до своего auth()

export default async function CartList() {
  const session = await auth()
  const userId = session?.user?.id

  // 1. Загружаем все навыки с модулями и родительскими зависимостями
  const skillsFromDb = await prisma.skill.findMany({
    orderBy: { order: 'asc' },
    include: {
      modules: { select: { id: true } },
      unlockedBy: {
        select: {
          id: true,
          name: true,
          modules: { select: { id: true } },
        },
      },
    },
  })

  if (!skillsFromDb.length) {
    return null
  }

  // 2. Достаём пройденные модули текущего пользователя
  const completedRecords = userId
    ? await prisma.userModuleProgress.findMany({
        where: { userId, isCompleted: true },
        select: { moduleId: true },
      })
    : []

  const completedModuleIds = new Set(completedRecords.map((r) => r.moduleId))

  // 3. Превращаем записи из БД в формат SkillCardData с расчётом прогресса и статуса
  const tiersMap = new Map<number, SkillCardData[]>()

  for (const skill of skillsFromDb) {
    const totalModules = skill.modules.length
    const completedCount = skill.modules.filter((m) =>
      completedModuleIds.has(m.id),
    ).length

    const progress =
      totalModules > 0 ? Math.round((completedCount / totalModules) * 100) : 0

    // Проверяем, какие родительские навыки ещё не закрыты
    const missingParents = skill.unlockedBy.filter((parent) => {
      if (parent.modules.length === 0) return false
      return !parent.modules.every((m) => completedModuleIds.has(m.id))
    })

    // Определяем статус карточки
    let status: SkillCardData['status'] = 'available'
    if (missingParents.length > 0) {
      status = 'locked'
    } else if (totalModules > 0 && completedCount === totalModules) {
      status = 'completed'
    } else if (completedCount > 0) {
      status = 'active'
    }

    const cardData: SkillCardData = {
      id: skill.id,
      slug: skill.topics[0]
        ? `#${skill.topics[0].toLowerCase()}`
        : `tier-${skill.order}`,
      name: skill.name,
      description: skill.description,
      status,
      progress,
      modules: totalModules,
      requires: skill.unlockedBy.map((p) => p.name),
      lockReason:
        missingParents.length > 0
          ? `Complete ${missingParents.map((p) => p.name).join(', ')} first`
          : undefined,
    }

    const level = skill.order || 1
    if (!tiersMap.has(level)) {
      tiersMap.set(level, [])
    }
    tiersMap.get(level)!.push(cardData)
  }

  const tiers = Array.from(tiersMap.entries()).map(([level, skills]) => ({
    id: `tier-${level}`,
    label: `Tier ${String(level).padStart(2, '0')}`,
    skills,
  }))

  return (
    <ol className='mt-8 flex flex-col'>
      {tiers.map((tier, i) => (
        <li key={tier.id} className='relative grid grid-cols-[2rem_1fr] gap-4'>
          <div className='flex flex-col items-center' aria-hidden='true'>
            <span className='flex size-7 items-center justify-center rounded-full border border-border bg-card font-mono text-[11px] text-muted-foreground'>
              {String(i + 1).padStart(2, '0')}
            </span>
            {i < tiers.length - 1 ? (
              <span className='w-px flex-1 bg-gradient-to-b from-border via-border to-transparent' />
            ) : null}
          </div>
          <div className='pb-10'>
            <h2 className='flex h-7 items-center font-mono text-xs uppercase tracking-wider text-muted-foreground'>
              {tier.label}
            </h2>
            <div className='mt-3 grid gap-4 sm:grid-cols-2'>
              {tier.skills.map((skill) => (
                <SkillCard key={skill.id} skill={skill} />
              ))}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
