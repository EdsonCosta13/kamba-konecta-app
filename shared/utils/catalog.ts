import type { ApplicationStatus } from '../types'

// As causas e as províncias vêm da API (GET /api/categories e /api/provinces): ver
// app/composables/useCatalog.ts. Aqui fica só a forma como a app mostra os estados.

/** Como cada estado de uma candidatura aparece no painel. */
export const APPLICATION_STATUS: Record<
  ApplicationStatus,
  { label: string; tone: 'primary' | 'secondary' | 'accent' | 'neutral' }
> = {
  pendente: { label: 'Pendente', tone: 'accent' },
  confirmada: { label: 'Confirmada', tone: 'secondary' },
  concluida: { label: 'Concluída', tone: 'primary' },
  recusada: { label: 'Recusada', tone: 'neutral' },
  cancelada: { label: 'Cancelada', tone: 'neutral' },
}
