export interface Topic {
  id: string
  title: string
  description: string
}

export interface Skill {
  id: string
  title: string
  category: string
  topics: Topic[]
}

export const SKILLS_DATA: Skill[] = [
  {
    id: 'frontend-react',
    title: 'React & Next.js Basics',
    category: 'Frontend',
    topics: [
      {
        id: 'react-components',
        title: 'Компоненты и Props',
        description:
          'Изучение функциональных компонентов и передачи данных через props.',
      },
      {
        id: 'react-state-hooks',
        title: 'Состояние и useState / useEffect',
        description: 'Управление локальным состоянием и побочными эффектами.',
      },
      {
        id: 'nextjs-app-router',
        title: 'Next.js App Router & Server Components',
        description: 'Маршрутизация и серверные компоненты в Next.js.',
      },
    ],
  },
  {
    id: 'backend-node',
    title: 'Node.js & Database Architecture',
    category: 'Backend',
    topics: [
      {
        id: 'prisma-orm-basics',
        title: 'Prisma ORM & PostgreSQL',
        description: 'Проектирование схем БД и выполнение CRUD-операций.',
      },
      {
        id: 'auth-jwt-sessions',
        title: 'Аутентификация & JWT',
        description: 'Реализация безопасноcти с помощью Auth.js и токенов.',
      },
    ],
  },
]
