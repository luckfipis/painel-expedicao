import type { Etapa, Situacao } from './tipos'

export const NOME_DA_ETAPA: Record<Etapa, string> = {
  separacao: 'Separação',
  conferencia: 'Conferência',
  embalagem: 'Embalagem',
  carregado: 'Carregado',
}

export const NOME_DA_SITUACAO: Record<Situacao, string> = {
  atrasado: 'Perdeu o caminhão',
  'em-risco': 'Em risco',
  'no-prazo': 'No prazo',
  carregado: 'Carregado',
}
