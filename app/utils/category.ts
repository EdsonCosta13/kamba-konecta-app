import type { CategorySlug } from '#shared/types'

export type Tone = 'primary' | 'secondary' | 'accent'

// Cor de cada causa, sempre dentro da paleta da marca.
const TONES: Record<CategorySlug, Tone> = {
  educacao: 'secondary',
  saude: 'primary',
  ambiente: 'primary',
  inclusao: 'accent',
  cultura: 'accent',
  comunidade: 'secondary',
}

export function categoryTone(slug: CategorySlug): Tone {
  return TONES[slug]
}
