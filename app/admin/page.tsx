import Link from 'next/link'
import { redirect } from 'next/navigation'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { auth } from '@/auth'
import { prisma } from '@/lib/prisma'
import { AdminManager } from '@/components/admin/admin-manager'

export default async function AdminPage() {
  const session = await auth()

  if (!session?.user?.id || session.user.role !== 'ADMIN') {
    redirect('/')
  }

  const skills = await prisma.skill.findMany({
    orderBy: { order: 'asc' },
    include: {
      unlockedBy: {
        select: { id: true, name: true },
      },
      modules: {
        orderBy: { order: 'asc' },
        select: { id: true, title: true, order: true },
      },
    },
  })

  return (
    <div className='min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12'>
      <div className='max-w-5xl mx-auto space-y-8'>
        <div className='flex items-center justify-between gap-4'>
          <Link
            href='/'
            className='inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors'
          >
            <ArrowLeft className='w-4 h-4' />
            Назад к Дереву Навыков
          </Link>

          <span className='inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20'>
            <ShieldCheck className='w-3.5 h-3.5' />
            ADMIN PANEL
          </span>
        </div>

        <div className='space-y-1'>
          <h1 className='text-3xl font-bold text-white'>
            Управление контентом Stackpath
          </h1>
          <p className='text-sm text-slate-400'>
            Добавляйте новые узлы в дерево навыков, настраивайте связи и
            публикуйте уроки с проверкой AI Mentoring.
          </p>
        </div>

        <AdminManager skills={skills} />
      </div>
    </div>
  )
}
