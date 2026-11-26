import { prisma } from '@/lib/prisma'

export async function checkSkillAccess(skillId: string, userId?: string) {
  const skill = await prisma.skill.findUnique({
    where: { id: skillId },
    include: {
      modules: {
        orderBy: { order: 'asc' },
      },
      unlockedBy: {
        include: {
          modules: {
            select: { id: true },
          },
        },
      },
    },
  })

  if (!skill) {
    return {
      exists: false as const,
      isSkillUnlocked: false,
      completedIds: new Set<string>(),
      skill: null,
    }
  }

  // Собираем ID всех модулей текущего навыка и родительских навыков
  const parentModuleIds = skill.unlockedBy.flatMap((parent) =>
    parent.modules.map((m) => m.id),
  )
  const currentModuleIds = skill.modules.map((m) => m.id)
  const allRelevantIds = [...new Set([...parentModuleIds, ...currentModuleIds])]

  const completedRecords =
    userId && allRelevantIds.length > 0
      ? await prisma.userModuleProgress.findMany({
          where: {
            userId,
            isCompleted: true,
            moduleId: { in: allRelevantIds },
          },
          select: { moduleId: true },
        })
      : []

  const completedIds = new Set(completedRecords.map((r) => r.moduleId))

  // Навык открыт, если у него нет зависимостей ИЛИ все модули родительских навыков пройдены
  const isSkillUnlocked =
    skill.unlockedBy.length === 0 ||
    skill.unlockedBy.every(
      (parent) =>
        parent.modules.length > 0 &&
        parent.modules.every((m) => completedIds.has(m.id)),
    )

  return {
    exists: true as const,
    isSkillUnlocked,
    completedIds,
    skill,
  }
}
