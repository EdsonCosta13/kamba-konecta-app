// Tipos partilhados entre a app (app/) e o servidor (server/).
// Seguem as respostas da API (kamba-connect-api): ver docs/REGRAS-DE-NEGOCIO.md, secção 8.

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
  id: string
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
  /**
   * A galeria (0 a 5 imagens), por ordem: a primeira é a capa, a dos cartões. Vazia, o site
   * mostra a fotografia da causa.
   */
  images: OpportunityImage[]
}

/** Uma imagem da galeria de uma oportunidade, como a API a devolve. */
export interface OpportunityImage {
  /** UUID: no PATCH, mantém esta imagem na galeria */
  id: string
  /** `data:image/webp;base64,…`, pronto para `<img src>` */
  dataUrl: string
}

/** Os campos que uma organização envia ao publicar ou editar uma oportunidade. */
export type OpportunityInput = Omit<Opportunity, 'id' | 'organization' | 'spotsTaken' | 'images'> & {
  /**
   * A galeria, por ordem (a primeira é a capa): imagens novas em base64 (data URL) e, no PATCH,
   * os ids das que ficam. No PATCH, as que faltarem são apagadas; ausente, fica tudo como estava.
   */
  images?: string[]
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
  /** A organização que a conta gere (só contas `organizacao`). */
  organization: Organization | null
  createdAt: string
}

export type ApplicationStatus = 'pendente' | 'confirmada' | 'recusada' | 'cancelada' | 'concluida'

interface ApplicationBase {
  id: string
  status: ApplicationStatus
  message: string | null
  /** Só nas concluídas. */
  hours: number | null
  createdAt: string
  updatedAt: string
}

/** Uma candidatura vista pelo voluntário: com a oportunidade. */
export interface MyApplication extends ApplicationBase {
  opportunity: Opportunity
}

/** Uma candidatura vista pela organização: com o voluntário. */
export interface ReceivedApplication extends ApplicationBase {
  volunteer: { id: string; name: string; email: string }
}

/** Uma oportunidade da organização, com o número de candidaturas por estado. */
export interface ManagedOpportunity extends Opportunity {
  applications: Record<ApplicationStatus, number>
}

/** Números do painel de um voluntário. */
export interface VolunteerStats {
  role: 'voluntario'
  hours: number
  /** Horas das participações concluídas este mês: o "+6 este mês". */
  hoursThisMonth: number
  completed: number
  /** Candidaturas pendentes e confirmadas. */
  active: number
}

/** Números do painel de uma organização. */
export interface OrganizationStats {
  role: 'organizacao'
  opportunities: number
  /** Pessoas distintas com candidatura pendente, confirmada ou concluída. */
  volunteers: number
  hours: number
}

export type DashboardStats = VolunteerStats | OrganizationStats

/** Corpo dos erros da API: em validação, `message` é uma lista "campo: problema". */
export interface ApiErrorBody {
  statusCode: number
  message: string | string[]
  error?: string
}
