import { TopHeader } from '@/components/dashboard/top-header'
import { SkillTree } from '@/components/dashboard/skill-tree'
import { prisma } from '@/lib/prisma'
import { auth } from '@/auth'

export interface IUserProgress {
  topicId: string
  isCompleted: boolean
  score: number | null
}

export default async function Page() {
  const session = await auth()
  const userId = session?.user?.id

  const [totalModules, completedModules] = await Promise.all([
    prisma.module.count(),
    userId
      ? prisma.userModuleProgress.count({
          where: { userId, isCompleted: true },
        })
      : Promise.resolve(0),
  ])

  const masteryPercent =
    totalModules > 0 ? Math.round((completedModules / totalModules) * 100) : 0

  return (
    <div className='flex min-h-dvh xl:h-dvh xl:overflow-hidden'>
      <div className='flex min-w-0 flex-1 flex-col xl:flex-row'>
        <main className='flex min-w-0 flex-1 flex-col'>
          <TopHeader masteryPercent={masteryPercent} />
          <SkillTree />
        </main>
      </div>
    </div>
  )
}
