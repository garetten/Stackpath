export interface SeedModule {
  name: string
  title: string
  order: number
  text: string
  task: string
}

export interface SeedSkill {
  key: string
  name: string
  description: string
  order: number
  topics: string[]
  requiresKeys?: string[]
  modules: SeedModule[]
}
