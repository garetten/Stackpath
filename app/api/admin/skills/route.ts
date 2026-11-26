import { NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

const createSkillSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(500),
  order: z.coerce.number().int().min(0).default(0),
  topicsRaw: z.string().optional(),
  unlockedByIds: z.array(z.string()).default([]),
})

const createModuleSchema = z.object({
  skill_id: z.string().min(1),
  title: z.string().trim().min(2).max(120),
  text: z.string().trim().min(10),
  task: z.string().trim().min(5),
  order: z.coerce.number().int().min(0).default(0),
})

async function requireAdmin() {
  const session = await auth()
  if (!session?.user?.id || session.user.role !== 'ADMIN') {
    return null
  }
  return session.user
}

export async function POST(req: Request) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 })
  }

  try {
    const body = await req.json()

    if (body.type === 'skill') {
      const data = createSkillSchema.parse(body)
      const topics = data.topicsRaw
        ? data.topicsRaw
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
        : []

      const skill = await prisma.skill.create({
        data: {
          name: data.name,
          description: data.description,
          order: data.order,
          topics,
          unlockedBy: {
            connect: data.unlockedByIds.map((id) => ({ id })),
          },
        },
      })

      return NextResponse.json(skill)
    }

    if (body.type === 'module') {
      const data = createModuleSchema.parse(body)
      const slug = data.title
        .toLowerCase()
        .replace(/[^a-zа-яё0-9]+/gi, '-')
        .replace(/^-|-$/g, '')

      const mod = await prisma.module.create({
        data: {
          skill_id: data.skill_id,
          name: `${slug}-${Date.now().toString(36)}`,
          title: data.title,
          text: data.text,
          task: data.task,
          order: data.order,
        },
      })

      return NextResponse.json(mod)
    }

    return NextResponse.json(
      { error: 'Неизвестный тип операции' },
      { status: 400 },
    )
  } catch (err) {
    console.error('Admin API error:', err)
    return NextResponse.json(
      { error: 'Проверьте корректность заполненных полей' },
      { status: 400 },
    )
  }
}

export async function DELETE(req: Request) {
  const admin = await requireAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Доступ запрещён' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type')
  const id = searchParams.get('id')

  if (!type || !id) {
    return NextResponse.json({ error: 'Не указан id' }, { status: 400 })
  }

  if (type === 'skill') {
    await prisma.skill.delete({ where: { id } })
  } else if (type === 'module') {
    await prisma.module.delete({ where: { id } })
  }

  return NextResponse.json({ ok: true })
}
