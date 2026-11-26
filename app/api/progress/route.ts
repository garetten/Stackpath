import { NextResponse } from 'next/server'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

// GET — Получение всего прогресса текущего пользователя
export async function GET() {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json({ progress: [] })
    }

    const progress = await prisma.userTopicProgress.findMany({
      where: { userId: session.user.id },
    })

    return NextResponse.json({ progress })
  } catch (error) {
    return NextResponse.json(
      { error: 'Ошибка при получении прогресса' },
      { status: 500 },
    )
  }
}

// POST — Сохранение/обновление прогресса
export async function POST(req: Request) {
  try {
    const session = await auth()

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Необходима авторизация' },
        { status: 401 },
      )
    }

    const { skillId, topicId, isCompleted, score, lastAnswer, aiFeedback } =
      await req.json()

    if (!skillId || !topicId) {
      return NextResponse.json(
        { error: 'skillId и topicId обязательны' },
        { status: 400 },
      )
    }

    const progress = await prisma.userTopicProgress.upsert({
      where: {
        userId_topicId: {
          userId: session.user.id,
          topicId,
        },
      },
      update: { isCompleted, score, lastAnswer, aiFeedback },
      create: {
        userId: session.user.id,
        skillId,
        topicId,
        isCompleted,
        score,
        lastAnswer,
        aiFeedback,
      },
    })

    return NextResponse.json(progress)
  } catch (error) {
    return NextResponse.json(
      { error: 'Ошибка при сохранении прогресса' },
      { status: 500 },
    )
  }
}
