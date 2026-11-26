import {
  Code2,
  Database,
  GitBranch,
  LayoutGrid,
  Plus,
  Settings,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { cn } from '@/lib/utils'

const nav = [
  { label: 'Skill Tree', icon: GitBranch, active: true },
  { label: 'Overview', icon: LayoutGrid },
  { label: 'Exams', icon: Sparkles, count: 3 },
  { label: 'Achievements', icon: Trophy },
]

const categories = [
  {
    label: 'Frontend',
    icon: Code2,
    progress: 58,
    color: 'bg-info',
    active: true,
  },
  { label: 'Backend', icon: Database, progress: 18, color: 'bg-ai' },
]

export function Sidebar() {
  return (
    <aside className='hidden w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex'>
      <div className='flex h-14 items-center gap-2 border-b border-sidebar-border px-4'>
        <div className='flex size-6 items-center justify-center rounded-md bg-foreground text-background'>
          <GitBranch className='size-3.5' aria-hidden='true' />
        </div>
        <span className='text-sm font-semibold tracking-tight'>Stackpath</span>
        <span className='ml-auto rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground'>
          beta
        </span>
      </div>

      <div className='p-3'>
        <div className='flex items-center gap-3 rounded-lg border border-sidebar-border bg-card p-3'>
          <Avatar className='size-9'>
            <AvatarFallback className='bg-secondary text-xs font-medium'>
              MK
            </AvatarFallback>
          </Avatar>
          <div className='min-w-0 flex-1'>
            <p className='truncate text-sm font-medium'>Maya Kowalski</p>
            <p className='font-mono text-[11px] text-muted-foreground'>
              @mayak
            </p>
          </div>
        </div>
        <div className='mt-2 rounded-lg border border-sidebar-border bg-card p-3'>
          <div className='flex items-center justify-between'>
            <span className='text-xs text-muted-foreground'>Overall level</span>
            <span className='font-mono text-[11px] text-muted-foreground'>
              2,340 / 3,000 XP
            </span>
          </div>
          <p className='mt-1 text-sm font-semibold'>Level 4 Frontend</p>
          <div className='mt-2 h-1 overflow-hidden rounded-full bg-secondary'>
            <div className='h-full w-[78%] rounded-full bg-gradient-to-r from-info to-ai' />
          </div>
        </div>
      </div>

      <nav aria-label='Main' className='px-3'>
        <ul className='flex flex-col gap-0.5'>
          {nav.map((item) => (
            <li key={item.label}>
              <a
                href='#'
                aria-current={item.active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground',
                  item.active && 'bg-sidebar-accent text-foreground',
                )}
              >
                <item.icon className='size-4' aria-hidden='true' />
                {item.label}
                {item.count ? (
                  <span className='ml-auto rounded bg-ai/15 px-1.5 font-mono text-[10px] text-ai'>
                    {item.count}
                  </span>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className='mt-6 px-3'>
        <p className='px-2.5 pb-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground'>
          Categories
        </p>
        <ul className='flex flex-col gap-0.5'>
          {categories.map((c) => (
            <li key={c.label}>
              <a
                href='#'
                className={cn(
                  'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground',
                  c.active && 'text-foreground',
                )}
              >
                <span
                  className={cn('size-2 rounded-sm', c.color)}
                  aria-hidden='true'
                />
                {c.label}
                <span className='ml-auto font-mono text-[11px] text-muted-foreground'>
                  {c.progress}%
                </span>
              </a>
            </li>
          ))}
        </ul>
        <button
          type='button'
          className='mt-2 flex w-full items-center gap-2 rounded-md border border-dashed border-border px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:border-muted-foreground/50 hover:text-foreground'
        >
          <Plus className='size-4' aria-hidden='true' />
          Add Category
        </button>
      </div>

      <div className='mt-auto border-t border-sidebar-border p-3'>
        <a
          href='#'
          className='flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground'
        >
          <Settings className='size-4' aria-hidden='true' />
          Settings
        </a>
      </div>
    </aside>
  )
}
