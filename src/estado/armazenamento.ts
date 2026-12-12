import { CAMINHOES, FIM_DO_TURNO, INICIO_DO_TURNO, PEDIDOS } from '../dominio/dados'
import { ETAPAS } from '../dominio/tipos'
import type { Etapa } from '../dominio/tipos'
import { turnoInicial } from './turno'
import type { Turno } from './turno'

export const CHAVE = 'painel-expedicao:turno'

const ehObjeto = (valor: unknown): valor is Record<string, unknown> =>
  typeof valor === 'object' && valor !== null && !Array.isArray(valor)

const ehPosicao = (valor: unknown): valor is [Etapa, number] =>
  Array.isArray(valor) &&
  ETAPAS.includes(valor[0]) &&
  CAMINHOES.some((caminhao) => caminhao.doca === valor[1])

// Guarda só o que muda: a etapa e a doca de cada pedido.
export function salvarTurno({ agora, pedidos }: Turno): void {
  const posicoes = Object.fromEntries(pedidos.map((p) => [p.numero, [p.etapa, p.doca]]))
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ agora, pedidos: posicoes }))
  } catch {
    // Navegação privada ou sem espaço: o painel segue funcionando, só não salva.
  }
}

export function carregarTurno(): Turno {
  const inicial = turnoInicial()
  try {
    const salvo: unknown = JSON.parse(localStorage.getItem(CHAVE) ?? 'null')
    if (!ehObjeto(salvo) || !ehObjeto(salvo.pedidos)) return inicial

    const { agora, pedidos: posicoes } = salvo
    if (!Number.isInteger(agora)) return inicial
    const hora = agora as number
    if (hora < INICIO_DO_TURNO || hora > FIM_DO_TURNO) return inicial

    const pedidos = []
    for (const pedido of PEDIDOS) {
      const posicao = posicoes[pedido.numero]
      if (!ehPosicao(posicao)) return inicial
      pedidos.push({ ...pedido, etapa: posicao[0], doca: posicao[1] })
    }
    return { ...inicial, agora: hora, pedidos }
  } catch {
    return inicial
  }
}
