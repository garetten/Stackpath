import { z } from 'zod'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(40),
})

export async function PATCH(req: Request) {
  const session = await auth()
  const userId = session?.user?.id

  if (!userId) {
    return Response.json({ error: 'Не авторизован' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const { name } = updateProfileSchema.parse(body)

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { name },
      select: { id: true, name: true },
    })

    return Response.json(updated)
  } catch {
    return Response.json(
      { error: 'Некорректное имя пользователя' },
      { status: 400 },
    )
  }
}
