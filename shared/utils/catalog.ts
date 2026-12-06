import type { Category, CategorySlug } from '../types'

// Catálogos partilhados entre a app e a API.

export const CATEGORIES: Category[] = [
  { slug: 'educacao', label: 'Educação', description: 'Explicações, alfabetização e mentoria.', icon: 'book' },
  { slug: 'saude', label: 'Saúde', description: 'Campanhas de prevenção e apoio a centros de saúde.', icon: 'activity' },
  { slug: 'ambiente', label: 'Ambiente', description: 'Limpezas, reflorestação e reciclagem.', icon: 'leaf' },
  { slug: 'inclusao', label: 'Inclusão social', description: 'Apoio a idosos, crianças e pessoas com deficiência.', icon: 'smile' },
  { slug: 'cultura', label: 'Cultura e desporto', description: 'Oficinas, eventos culturais e desporto comunitário.', icon: 'music' },
  { slug: 'comunidade', label: 'Apoio comunitário', description: 'Recolha de bens, reabilitação e logística.', icon: 'home' },
]

export const PROVINCES = [
  'Luanda',
  'Benguela',
  'Huambo',
  'Huíla',
  'Cabinda',
  'Malanje',
  'Namibe',
  'Bié',
]

export function getCategory(slug: CategorySlug): Category {
  return CATEGORIES.find((c) => c.slug === slug) ?? CATEGORIES[0]!
}
