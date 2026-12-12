import { ETAPAS, SITUACOES } from './tipos'
import type { Caminhao, Etapa, Minutos, Pedido, Situacao } from './tipos'

/** Tempo médio de cada etapa, em minutos. */
export const TEMPO_DA_ETAPA: Record<Etapa, Minutos> = {
  separacao: 25,
  conferencia: 10,
  embalagem: 15,
  carregado: 0,
}

export function formatarHora(minutos: Minutos): string {
  const horas = Math.floor(minutos / 60)
  return `${String(horas).padStart(2, '0')}:${String(minutos % 60).padStart(2, '0')}`
}

/** Quanto falta para o pedido entrar no caminhão. */
export function minutosRestantes(etapa: Etapa): Minutos {
  return ETAPAS.slice(ETAPAS.indexOf(etapa)).reduce(
    (total, atual) => total + TEMPO_DA_ETAPA[atual],
    0,
  )
}

export function situacaoDoPedido(pedido: Pedido, saida: Minutos, agora: Minutos): Situacao {
  if (pedido.etapa === 'carregado') return 'carregado'
  if (agora >= saida) return 'atrasado'
  return minutosRestantes(pedido.etapa) > saida - agora ? 'em-risco' : 'no-prazo'
}

export function caminhaoDaDoca(caminhoes: Caminhao[], doca: number): Caminhao {
  const caminhao = caminhoes.find((c) => c.doca === doca)
  if (!caminhao) throw new Error(`Não há caminhão na doca ${doca}`)
  return caminhao
}

/** Próxima saída da mesma transportadora, se ainda houver uma hoje. */
export function proximoCaminhao(
  caminhoes: Caminhao[],
  doca: number,
  agora: Minutos,
): Caminhao | undefined {
  const { transportadora } = caminhaoDaDoca(caminhoes, doca)
  return caminhoes
    .filter((c) => c.transportadora === transportadora && c.doca !== doca && c.saida > agora)
    .sort((a, b) => a.saida - b.saida)[0]
}

export function ordenarPorUrgencia(
  pedidos: Pedido[],
  caminhoes: Caminhao[],
  agora: Minutos,
): Pedido[] {
  return pedidos
    .map((pedido) => {
      const { saida } = caminhaoDaDoca(caminhoes, pedido.doca)
      return { pedido, saida, peso: SITUACOES.indexOf(situacaoDoPedido(pedido, saida, agora)) }
    })
    .sort(
      (a, b) =>
        a.peso - b.peso || a.saida - b.saida || a.pedido.numero.localeCompare(b.pedido.numero),
    )
    .map(({ pedido }) => pedido)
}
