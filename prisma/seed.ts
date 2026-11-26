import { PrismaClient } from '@prisma/client'
import { SeedSkill } from './seeds/types'
import { htmlCssSkill } from './seeds/html-css'
import { gitDevtoolsSkill } from './seeds/git-devtools'
import { javascriptSkill } from './seeds/javascript'
import { typescriptSkill } from './seeds/typescript'
import { reactSkill } from './seeds/react'
import { nextjsInterviewSkill } from './seeds/nextjs-interview'

const prisma = new PrismaClient()

const ALL_SKILLS: SeedSkill[] = [
  htmlCssSkill,
  gitDevtoolsSkill,
  javascriptSkill,
  typescriptSkill,
  reactSkill,
  nextjsInterviewSkill,
]

async function main() {
  console.log('Очистка старых учебных материалов...')
  await prisma.userModuleProgress.deleteMany()
  await prisma.module.deleteMany()
  await prisma.skill.deleteMany()

  const createdIdsByKey = new Map<string, string>()

  for (const skillData of ALL_SKILLS) {
    const parentIds = (skillData.requiresKeys ?? [])
      .map((key) => createdIdsByKey.get(key))
      .filter((id): id is string => Boolean(id))

    const created = await prisma.skill.create({
      data: {
        name: skillData.name,
        description: skillData.description,
        order: skillData.order,
        topics: skillData.topics,
        ...(parentIds.length > 0 && {
          unlockedBy: {
            connect: parentIds.map((id) => ({ id })),
          },
        }),
        modules: {
          create: skillData.modules,
        },
      },
    })

    createdIdsByKey.set(skillData.key, created.id)
    console.log(`+ Навык "${created.name}" (${skillData.modules.length} уроков)`)
  }

  console.log('База данных успешно наполнена!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })