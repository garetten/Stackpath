import { TooltipProvider } from '@/components/ui/tooltip'
import { skillTiers } from '@/lib/skills'
import { SkillCard } from './skill-card'
import CartList from './cart-list'

const legend = [
  { label: 'Completed', className: 'bg-success' },
  { label: 'In progress', className: 'bg-info' },
  { label: 'Available', className: 'bg-muted-foreground' },
  {
    label: 'Locked',
    className: 'border border-muted-foreground bg-transparent',
  },
]

export function SkillTree() {
  return (
    <section
      aria-labelledby='skill-tree-title'
      className='flex-1 overflow-y-auto px-4 py-6 md:px-6'
    >
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <p className='font-mono text-[11px] uppercase tracking-wider text-muted-foreground'>
            Frontend / roadmap.v4
          </p>
          <h1
            id='skill-tree-title'
            className='mt-1 text-xl font-semibold tracking-tight text-balance'
          >
            Frontend Skill Tree
          </h1>
        </div>
        <ul className='flex flex-wrap items-center gap-4' aria-label='Legend'>
          {legend.map((l) => (
            <li
              key={l.label}
              className='flex items-center gap-1.5 text-xs text-muted-foreground'
            >
              <span
                className={`size-2 rounded-full ${l.className}`}
                aria-hidden='true'
              />
              {l.label}
            </li>
          ))}
        </ul>
      </div>

      <TooltipProvider>
        <CartList skillArr={skillTiers} />
      </TooltipProvider>
    </section>
  )
}
