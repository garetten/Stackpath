import { CheckCircle2, CircleDashed, Loader, Lock } from 'lucide-react'
import Link from 'next/link'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

// Новый тип данных для карточки (собирается на сервере из БД + прогресса юзера)
export type SkillCardData = {
  id: string
  slug: string
  name: string
  description: string
  status: 'completed' | 'active' | 'available' | 'locked'
  progress: number // от 0 до 100
  modules: number // количество модулей
  requires: string[] // названия навыков, которые нужно пройти перед этим
  lockReason?: string // текст для тултипа, если статус locked
}

const statusStyles = {
  completed:
    'border-success/40 shadow-[0_0_0_1px_color-mix(in_oklab,var(--success)_15%,transparent),0_0_24px_-6px_color-mix(in_oklab,var(--success)_45%,transparent)]',
  active:
    'border-info/60 shadow-[0_0_0_1px_color-mix(in_oklab,var(--info)_20%,transparent),0_0_28px_-8px_color-mix(in_oklab,var(--info)_55%,transparent)]',
  available: 'border-border hover:border-muted-foreground/40',
  locked: 'border-border opacity-50',
} as const

function StatusBadge({ skill }: { skill: SkillCardData }) {
  switch (skill.status) {
    case 'completed':
      return (
        <span className='inline-flex items-center gap-1 rounded-full border border-success/30 bg-success/10 px-2 py-0.5 font-mono text-[11px] text-success'>
          <CheckCircle2 className='size-3' aria-hidden='true' />
          100%
        </span>
      )
    case 'active':
      return (
        <span className='inline-flex items-center gap-1 rounded-full border border-info/30 bg-info/10 px-2 py-0.5 font-mono text-[11px] text-info'>
          <Loader className='size-3' aria-hidden='true' />
          In Progress ({skill.progress}%)
        </span>
      )
    case 'available':
      return (
        <span className='inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2 py-0.5 font-mono text-[11px] text-muted-foreground'>
          <CircleDashed className='size-3' aria-hidden='true' />
          Available
        </span>
      )
    case 'locked':
      return (
        <span className='inline-flex items-center gap-1 rounded-full border border-border bg-secondary px-2 py-0.5 font-mono text-[11px] text-muted-foreground'>
          <Lock className='size-3' aria-hidden='true' />
          Locked
        </span>
      )
  }
}

const barColor = {
  completed: 'bg-success',
  active: 'bg-info',
  available: 'bg-muted-foreground',
  locked: 'bg-muted-foreground',
} as const

function CardBody({ skill }: { skill: SkillCardData }) {
  return (
    <>
      <div className='flex items-start justify-between gap-3'>
        <div className='min-w-0'>
          <p className='font-mono text-[11px] text-muted-foreground'>
            {skill.slug}
          </p>
          <h3 className='mt-0.5 text-base font-semibold tracking-tight'>
            {skill.name}
          </h3>
        </div>
        {skill.status === 'locked' ? (
          <div className='flex size-8 items-center justify-center rounded-md border border-border bg-secondary'>
            <Lock className='size-4 text-muted-foreground' aria-hidden='true' />
          </div>
        ) : skill.status === 'completed' ? (
          <div className='flex size-8 items-center justify-center rounded-md border border-success/30 bg-success/10'>
            <CheckCircle2 className='size-4 text-success' aria-hidden='true' />
          </div>
        ) : null}
      </div>
      <p className='mt-2 text-pretty text-sm leading-relaxed text-muted-foreground'>
        {skill.description}
      </p>

      <div className='mt-4 flex items-center justify-between gap-2'>
        <StatusBadge skill={skill} />
        <span className='font-mono text-[11px] text-muted-foreground'>
          {skill.modules} modules
        </span>
      </div>
      <div className='mt-3 h-1 overflow-hidden rounded-full bg-secondary'>
        <div
          className={cn('h-full rounded-full', barColor[skill.status])}
          style={{ width: `${skill.progress}%` }}
        />
      </div>
      {skill.requires.length > 0 ? (
        <p className='mt-3 font-mono text-[11px] text-muted-foreground'>
          {'requires: '}
          <span className='text-foreground/80'>
            {skill.requires.join(', ')}
          </span>
        </p>
      ) : (
        <p className='mt-3 font-mono text-[11px] text-muted-foreground'>
          {'requires: —'}
        </p>
      )}
    </>
  )
}

export function SkillCard({ skill }: { skill: SkillCardData }) {
  const base = cn(
    'relative block w-full rounded-xl border bg-card p-4 text-left transition-[border-color,box-shadow]',
    statusStyles[skill.status],
  )

  if (skill.status === 'locked') {
    return (
      <Tooltip>
        <TooltipTrigger
          render={
            <div
              tabIndex={0}
              aria-disabled='true'
              aria-label={`${skill.name}, locked. ${skill.lockReason ?? ''}`}
              className={cn(
                base,
                'cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
              )}
            />
          }
        >
          <CardBody skill={skill} />
        </TooltipTrigger>
        <TooltipContent>
          <Lock className='size-3' aria-hidden='true' />
          {skill.lockReason}
        </TooltipContent>
      </Tooltip>
    )
  }

  return (
    <Link
      href={`/skills/${skill.id}`}
      className={cn(
        base,
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
      )}
    >
      <CardBody skill={skill} />
    </Link>
  )
}
