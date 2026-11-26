export type SkillStatus = 'completed' | 'active' | 'available' | 'locked'

export type Skill = {
  id: string
  name: string
  slug: string
  description: string
  status: SkillStatus
  progress: number
  modules: number
  requires: string[]
  lockReason?: string
}

export type Tier = {
  id: string
  label: string
  skills: Skill[]
}

export const skillTiers: Tier[] = [
  {
    id: 't1',
    label: 'Foundations',
    skills: [
      {
        id: 'html-css',
        name: 'HTML & CSS',
        slug: 'web.core',
        description: 'Semantic markup, the box model, flexbox, grid and positioning.',
        status: 'completed',
        progress: 100,
        modules: 14,
        requires: [],
      },
      {
        id: 'javascript',
        name: 'JavaScript',
        slug: 'lang.js',
        description: 'Closures, the event loop, promises, modules and the DOM.',
        status: 'completed',
        progress: 100,
        modules: 22,
        requires: [],
      },
    ],
  },
  {
    id: 't2',
    label: 'Frameworks',
    skills: [
      {
        id: 'react',
        name: 'React',
        slug: 'ui.react',
        description: 'Components, hooks, state, effects and rendering behaviour.',
        status: 'active',
        progress: 60,
        modules: 18,
        requires: ['JavaScript'],
      },
      {
        id: 'typescript',
        name: 'TypeScript',
        slug: 'lang.ts',
        description: 'Types, generics, narrowing and typing React components.',
        status: 'available',
        progress: 0,
        modules: 12,
        requires: ['JavaScript'],
      },
    ],
  },
  {
    id: 't3',
    label: 'Production',
    skills: [
      {
        id: 'nextjs',
        name: 'Next.js',
        slug: 'fw.next',
        description: 'App Router, Server Components, caching and deployment.',
        status: 'locked',
        progress: 0,
        modules: 20,
        requires: ['React'],
        lockReason: 'Requires 100% React completion',
      },
      {
        id: 'testing',
        name: 'Testing',
        slug: 'qa.testing',
        description: 'Unit, integration and end-to-end testing strategies.',
        status: 'locked',
        progress: 0,
        modules: 10,
        requires: ['React', 'TypeScript'],
        lockReason: 'Requires React and TypeScript',
      },
    ],
  },
]

export const stackMastery = 42
