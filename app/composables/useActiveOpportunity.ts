/**
 * Transição partilhada entre o cartão de uma oportunidade e o cabeçalho do detalhe.
 *
 * O navegador anima entre dois elementos com o mesmo view-transition-name, mas o nome
 * tem de ser único na página. Por isso só o cartão aberto por último o recebe:
 * - ao abrir um cartão, a faixa colorida expande-se até ao cabeçalho do detalhe;
 * - ao voltar à lista, o cabeçalho encolhe até ao mesmo cartão.
 */
export const OPPORTUNITY_HERO = 'opp-hero'

export function useActiveOpportunity() {
  return useState<string | null>('kc-active-opportunity', () => null)
}
