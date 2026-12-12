export const ETAPAS = ['separacao', 'conferencia', 'embalagem', 'carregado'] as const
export type Etapa = (typeof ETAPAS)[number]

// Na ordem em que precisam de atenção.
export const SITUACOES = ['atrasado', 'em-risco', 'no-prazo', 'carregado'] as const
export type Situacao = (typeof SITUACOES)[number]

/** Horários são minutos desde a meia-noite: 14:20 vira 860. */
export type Minutos = number

export interface Caminhao {
  doca: number
  transportadora: string
  saida: Minutos
}

export interface Pedido {
  numero: string
  cidade: string
  volumes: number
  etapa: Etapa
  doca: number
}
