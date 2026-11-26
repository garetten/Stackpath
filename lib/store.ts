import { create } from 'zustand'

export interface QuestionTopic {
  id: string
  topic: string // Slug для URL, например 'flexbox' или 'css-positioning'
  title: string
  shortTheory: string
  question: string
  isCompleted?: boolean
}

export interface Skill {
  id: string
  title: string
  description: string
  category: 'foundations' | 'frameworks' | 'production'
  status: 'completed' | 'in-progress' | 'available' | 'locked'
  progress: number
  requires?: string[]
  questions: QuestionTopic[]
}

interface SkillStore {
  skills: Record<string, Skill>
  activeSkillId: string
  setActiveSkill: (id: string) => void
  completeTopic: (skillId: string, topicSlug: string) => void
  completeSkill: (id: string) => void
  checkUnlocks: () => void
}

const initialSkills: Record<string, Skill> = {
  html_css: {
    id: 'html_css',
    title: 'HTML & CSS',
    description: 'Семантика, блочная модель, flexbox, grid и позиционирование.',
    category: 'foundations',
    status: 'completed',
    progress: 100,
    questions: [
      {
        id: 'q1',
        topic: 'box-model',
        title: 'Блочная модель (Box Model)',
        shortTheory:
          'Box Model состоит из margins, borders, padding и контента. Свойство box-sizing: border-box включает padding и border в общие размеры элемента.',
        question: 'Объясни разницу между content-box и border-box.',
        isCompleted: true,
      },
      {
        id: 'q2',
        topic: 'flexbox',
        title: 'Flexbox Layout',
        shortTheory:
          'Flexbox — это одномерная модель разметки. Главные свойства: justify-content (выравнивание по главной оси) и align-items (по поперечной).',
        question:
          'Как выровнять элемент строго по центру по вертикали и горизонтали через Flexbox?',
        isCompleted: true,
      },
    ],
  },
  javascript: {
    id: 'javascript',
    title: 'JavaScript',
    description: 'Замыкания, Event Loop, Промисы, модули и DOM.',
    category: 'foundations',
    status: 'completed',
    progress: 100,
    questions: [],
  },
  react: {
    id: 'react',
    title: 'React',
    description: 'Компоненты, хуки, состояние, эффекты и рендеринг.',
    category: 'frameworks',
    status: 'in-progress',
    progress: 50,
    requires: ['javascript'],
    questions: [
      {
        id: 'q_pos',
        topic: 'css-positioning',
        title: 'Позиционирование элементов',
        shortTheory:
          'position: absolute вырывает элемент из общего потока и позиционирует его относительно ближайшего родителя с position: relative/absolute/fixed.',
        question:
          'Объясни своими словами, как работает position: absolute и относительно какого родителя он позиционируется.',
        isCompleted: true,
      },
      {
        id: 'q_hooks',
        topic: 'react-hooks',
        title: 'Базовые Хуки (useState & useEffect)',
        shortTheory:
          'Хуки позволяют использовать состояние и жизненный цикл React без написания классов. useEffect запускает сайд-эффекты после рендера.',
        question:
          'Зачем нужен массив зависимостей в useEffect и что произойдет, если его не передать вовсе?',
        isCompleted: false,
      },
    ],
  },
  nextjs: {
    id: 'nextjs',
    title: 'Next.js',
    description: 'App Router, Server Components, кэширование и деплой.',
    category: 'production',
    status: 'locked',
    progress: 0,
    requires: ['react'],
    questions: [
      {
        id: 'q_rsc',
        topic: 'next-rsc',
        title: 'Server Components vs Client Components',
        shortTheory:
          'Server Components рендерятся строго на сервере и не отправляют JS-бандл на клиент. Директива "use client" включает клиентский интерактив.',
        question:
          'В чем ключевая разница между Server Components (RSC) и Client Components в Next.js?',
        isCompleted: false,
      },
    ],
  },
}

export const useSkillStore = create<SkillStore>((set, get) => ({
  skills: initialSkills,
  activeSkillId: 'react',

  setActiveSkill: (id) => set({ activeSkillId: id }),

  completeTopic: (skillId, topicSlug) => {
    set((state) => {
      const currentSkill = state.skills[skillId]
      if (!currentSkill) return state

      const updatedQuestions = currentSkill.questions.map((q) =>
        q.topic === topicSlug ? { ...q, isCompleted: true } : q,
      )

      const completedCount = updatedQuestions.filter(
        (q) => q.isCompleted,
      ).length
      const totalCount = updatedQuestions.length
      const newProgress =
        totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100

      const isAllDone = completedCount === totalCount

      return {
        skills: {
          ...state.skills,
          [skillId]: {
            ...currentSkill,
            questions: updatedQuestions,
            progress: newProgress,
            status: isAllDone ? 'completed' : 'in-progress',
          },
        },
      }
    })

    // Проверяем, разблокировались ли новые навыки в графе
    get().checkUnlocks()
  },

  completeSkill: (skillId) => {
    set((state) => ({
      skills: {
        ...state.skills,
        [skillId]: {
          ...state.skills[skillId],
          status: 'completed',
          progress: 100,
        },
      },
    }))
    get().checkUnlocks()
  },

  checkUnlocks: () => {
    set((state) => {
      const updatedSkills = { ...state.skills }

      Object.values(updatedSkills).forEach((skill) => {
        if (skill.status === 'locked' && skill.requires) {
          const allPrereqsPassed = skill.requires.every(
            (reqId) => updatedSkills[reqId]?.status === 'completed',
          )

          if (allPrereqsPassed) {
            updatedSkills[skill.id] = {
              ...skill,
              status: 'available',
            }
          }
        }
      })

      return { skills: updatedSkills }
    })
  },
}))
