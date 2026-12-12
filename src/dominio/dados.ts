import { ETAPAS } from './tipos'
import type { Caminhao, Pedido } from './tipos'

// Dados fictícios. Transportadoras, pedidos e quantidades foram inventados.

export const INICIO_DO_TURNO = 14 * 60 + 20
export const FIM_DO_TURNO = 18 * 60 + 35
export const PASSO_DO_RELOGIO = 15

export const CAMINHOES: Caminhao[] = [
  { doca: 1, transportadora: 'Via Norte', saida: 14 * 60 },
  { doca: 2, transportadora: 'Rota Sul', saida: 14 * 60 + 45 },
  { doca: 3, transportadora: 'Expresso Leste', saida: 15 * 60 + 30 },
  { doca: 4, transportadora: 'Via Norte', saida: 16 * 60 + 15 },
  { doca: 5, transportadora: 'Rota Sul', saida: 17 * 60 },
  { doca: 6, transportadora: 'Expresso Leste', saida: 18 * 60 },
]

const CIDADES: Record<string, string[]> = {
  'Via Norte': ['Campinas', 'Jundiaí', 'Ribeirão Preto', 'Americana'],
  'Rota Sul': ['Curitiba', 'Registro', 'Joinville', 'Santos'],
  'Expresso Leste': ['São José dos Campos', 'Taubaté', 'Mogi das Cruzes', 'Guarulhos'],
}

/** Pedidos por doca em cada etapa, na ordem de ETAPAS. */
const QUANTIDADES: Record<number, number[]> = {
  1: [0, 0, 2, 7],
  2: [1, 2, 3, 5],
  3: [3, 3, 2, 4],
  4: [4, 3, 1, 2],
  5: [6, 2, 2, 0],
  6: [7, 3, 0, 0],
}

export const PEDIDOS: Pedido[] = CAMINHOES.flatMap(({ doca, transportadora }) => {
  const cidades = CIDADES[transportadora]!
  const etapas = ETAPAS.flatMap((etapa, i) =>
    Array.from({ length: QUANTIDADES[doca]![i]! }, () => etapa),
  )
  return etapas.map((etapa, i) => ({
    numero: String(48000 + doca * 100 + i * 7),
    cidade: cidades[i % cidades.length]!,
    volumes: 1 + ((doca + i * 3) % 5),
    etapa,
    doca,
  }))
})
