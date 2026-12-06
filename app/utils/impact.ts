/**
 * Dados do voluntariado (página /impacto e destaques da página inicial).
 *
 * Só dados publicados, com fonte, ano e definição. Atenção: as fontes medem coisas
 * diferentes e não devem ser comparadas entre si.
 * - UNV/OIT: % da população em idade activa (15+ anos) que fez voluntariado nas últimas
 *   4 semanas. Estimativas modeladas. A subida face ao relatório de 2022 (14,9 %) deve-se
 *   sobretudo a uma medição melhor do voluntariado informal, não a um aumento real.
 * - CAF: % de adultos que fez voluntariado no último ano (inquérito de 2024, 101 países).
 * - IFRC: dados administrativos da Cruz Vermelha de Angola (relatório anual de 2025).
 * - INE: Censo 2024 (resultados definitivos, momento censitário 19/09/2024).
 */

export interface ImpactSource {
  id: string
  label: string
  publisher: string
  date: string
  url: string
}

export const IMPACT_SOURCES = {
  swvr: {
    id: 'swvr',
    label: 'State of the World’s Volunteerism Report 2026 (cap. 3, estimativas da OIT)',
    publisher: 'Voluntários das Nações Unidas (UNV)',
    date: 'Dezembro de 2025',
    url: 'https://www.unv.org/sites/default/files/2026%20State%20of%20the%20World%27s%20Volunteerism%20Report.pdf',
  },
  caf: {
    id: 'caf',
    label: 'World Giving Report 2025 (inquérito de 2024)',
    publisher: 'Charities Aid Foundation (CAF)',
    date: '2025',
    url: 'https://worldgivingreport.org/explore-the-data',
  },
  ifrc: {
    id: 'ifrc',
    label: 'Angola — IFRC network annual report 2025',
    publisher: 'Federação Internacional da Cruz Vermelha (IFRC)',
    date: 'Julho de 2026',
    url: 'https://go-api.ifrc.org/api/DownloadFile/92076/Angola_INP_AR_2025',
  },
  ine: {
    id: 'ine',
    label: 'Recenseamento Geral da População e Habitação 2024 — Resultados Definitivos',
    publisher: 'Instituto Nacional de Estatística de Angola (INE)',
    date: '2025',
    url: 'https://ine.gov.ao/Arquivos/arquivosCarregados/Carregados/Publicacao_638996687409619846.pdf',
  },
  lex: {
    id: 'lex',
    label: 'Lei n.º 17/21, de 30 de Julho — Lei do Voluntariado',
    publisher: 'Assembleia Nacional (via lex.ao)',
    date: '2021',
    url: 'https://lex.ao/docs/assembleia-nacional/2021/lei-n-o-17-21-de-30-de-julho/',
  },
} satisfies Record<string, ImpactSource>

// --- Mundo (UNV/OIT) -------------------------------------------------------

export const WORLD_HEADLINE = {
  volunteers: 2.1e9,
  rate: 34.5,
  directRate: 25,
  organizationRate: 11.7,
}

export interface RegionRate {
  region: string
  /** % da população em idade activa que fez voluntariado no último mês */
  total: number
  direct: number
  organization: number
  /** null quando o relatório não publica o valor */
  women: number | null
  men: number | null
  /** Número estimado de voluntários (milhões) */
  volunteersM: number
}

export const REGION_RATES: RegionRate[] = [
  { region: 'África', total: 58.5, direct: 38.3, organization: 16.9, women: 54, men: 63.1, volunteersM: 539 },
  { region: 'Ásia e Pacífico', total: 31.8, direct: 26.4, organization: 9.9, women: 29, men: 34.6, volunteersM: 1100 },
  { region: 'Américas', total: 30.3, direct: 12.1, organization: 13.2, women: 30, men: 30.6, volunteersM: 252 },
  { region: 'Europa e Ásia Central', total: 24.2, direct: 18.3, organization: 12.6, women: null, men: null, volunteersM: 188 },
  { region: 'Estados Árabes', total: 24, direct: 15.3, organization: 7.4, women: 18.9, men: 28.1, volunteersM: 32 },
]

export const WORLD_RATE: RegionRate = {
  region: 'Mundo',
  total: 34.5,
  direct: 25,
  organization: 11.7,
  women: 32.1,
  men: 36.9,
  volunteersM: 2100,
}

// --- Angola no contexto (CAF, inquérito de 2024) ---------------------------

export const ANGOLA_CAF = {
  volunteeredPct: [
    { label: 'Angola', value: 29, highlight: true },
    { label: 'África', value: 39 },
    { label: 'Mundo', value: 26 },
  ],
  hoursPerPerson: [
    { label: 'Angola', value: 14.3, highlight: true },
    { label: 'África', value: 14.5 },
    { label: 'Mundo', value: 9 },
  ],
}

// --- Angola: população (INE, Censo 2024) -----------------------------------

export const ANGOLA_POPULATION = {
  total: 36_604_681,
  medianAge: 18,
  ageGroups: [
    { label: '0–14 anos', value: 40.4 },
    { label: '15–24 anos', value: 21.6 },
    { label: '25–64 anos', value: 34.0 },
    { label: '65 ou mais', value: 4.0 },
  ],
}

// --- Angola: Cruz Vermelha de Angola (IFRC, 2025) ---------------------------

export const ANGOLA_RED_CROSS = {
  volunteers: 4665,
  branches: 18,
  localUnits: 19,
  staff: 77,
  reachedByArea: [
    { label: 'Saúde e bem-estar', value: 3_000_000 },
    { label: 'Migração e deslocação', value: 18_517 },
    { label: 'Valores, poder e inclusão', value: 11_250 },
    { label: 'Desastres e crises', value: 11_049 },
    { label: 'Clima e ambiente', value: 882 },
  ],
  cholera: {
    volunteersTrained: 400,
    peopleReached: 400_518,
    vaccineDoses: 97_470,
    waterTablets: 486_453,
  },
}

// --- Angola: enquadramento legal --------------------------------------------

export const ANGOLA_TIMELINE = [
  {
    date: '16 Jun 2021',
    title: 'Política Nacional do Voluntariado',
    text: 'Aprovada pelo Decreto Presidencial n.º 157-A/21.',
    url: 'https://lex.ao/docs/presidente-da-republica/2021/decreto-presidencial-n-o-157-a-21-de-16-de-junho/',
  },
  {
    date: '30 Jul 2021',
    title: 'Lei do Voluntariado',
    text: 'A Lei n.º 17/21 define direitos e deveres de voluntários e organizações.',
    url: 'https://lex.ao/docs/assembleia-nacional/2021/lei-n-o-17-21-de-30-de-julho/',
  },
  {
    date: '22 Jul 2022',
    title: 'Plano de Acção do Voluntariado',
    text: 'O Decreto Presidencial n.º 176/22 põe a política e a lei em prática.',
    url: 'https://lex.ao/docs/presidente-da-republica/2022/decreto-presidencial-n-o-176-22-de-22-de-julho/',
  },
  {
    date: '2026',
    title: 'Ano Internacional do Voluntariado',
    text: 'A ONU proclamou 2026 Ano Internacional do Voluntariado para o Desenvolvimento Sustentável (A/RES/78/127).',
    url: 'https://www.unv.org/pressrelease/un-general-assembly-proclaims-2026-international-year-volunteers-sustainable',
  },
]

/** 2100000000 → "2,1 mil milhões"; 539 (milhões) → "539 milhões" */
export function formatPeople(value: number) {
  if (value >= 1e9) return `${formatDecimal(value / 1e9)} mil milhões`
  if (value >= 1e6) return `${formatDecimal(value / 1e6)} milhões`
  return formatNumber(value)
}

/** 34.5 → "34,5" ; 14 → "14" */
export function formatDecimal(value: number, digits = 1) {
  return new Intl.NumberFormat('pt-AO', { maximumFractionDigits: digits }).format(value)
}

/** 58.5 → "58,5 %" (espaço inquebrável: o "%" nunca fica sozinho na linha seguinte) */
export function formatPct(value: number) {
  return `${formatDecimal(value)} %`
}

/** 14.3 → "14,3 h" */
export function formatHours(value: number) {
  return `${formatDecimal(value)} h`
}
