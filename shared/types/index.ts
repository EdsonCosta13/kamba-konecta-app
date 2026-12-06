// Tipos partilhados entre a app (app/) e o servidor (server/).

export type CategorySlug =
  | 'educacao'
  | 'saude'
  | 'ambiente'
  | 'inclusao'
  | 'cultura'
  | 'comunidade'

export interface Category {
  slug: CategorySlug
  label: string
  description: string
  icon: string
}

export type Commitment = 'pontual' | 'recorrente'

export interface Organization {
  name: string
  initials: string
}

export interface Opportunity {
  id: string
  title: string
  summary: string
  description: string
  category: CategorySlug
  organization: Organization
  province: string
  municipality: string
  /** Data ISO (AAAA-MM-DD) */
  date: string
  /** Ex.: "08:00 – 12:00" */
  schedule: string
  commitment: Commitment
  spots: number
  spotsTaken: number
  requirements: string[]
}

/** Quantas oportunidades há em cada província, causa e mês (pesquisa e mosaico da página inicial). */
export interface OpportunityFacets {
  total: number
  provinces: Record<string, number>
  categories: Record<CategorySlug, number>
  /** Meses com oportunidades, por ordem: { value: "2026-12", count: 4 } */
  months: { value: string; count: number }[]
}

export interface PlatformStats {
  volunteers: number
  organizations: number
  hours: number
  communities: number
}

export type UserRole = 'voluntario' | 'organizacao'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
}
