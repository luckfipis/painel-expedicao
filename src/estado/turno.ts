import {
  CAMINHOES,
  FIM_DO_TURNO,
  INICIO_DO_TURNO,
  PASSO_DO_RELOGIO,
  PEDIDOS,
} from '../dominio/dados'
import {
  caminhaoDaDoca,
  formatarHora,
  proximoCaminhao,
  situacaoDoPedido,
} from '../dominio/expedicao'
import { NOME_DA_ETAPA } from '../dominio/nomes'
import { ETAPAS } from '../dominio/tipos'
import type { Minutos, Pedido } from '../dominio/tipos'

interface Retrato {
  agora: Minutos
  pedidos: Pedido[]
}

export interface Turno extends Retrato {
  /** Como estava antes da última ação, para poder desfazer. */
  anterior: Retrato | null
  aviso: string
}

export type Acao =
  | { tipo: 'avancar'; numero: string }
  | { tipo: 'realocar'; numero: string }
  | { tipo: 'passarTempo' }
  | { tipo: 'desfazer' }
  | { tipo: 'recomecar' }

export function turnoInicial(): Turno {
  return { agora: INICIO_DO_TURNO, pedidos: PEDIDOS, anterior: null, aviso: '' }
}

// Quando a ação não é permitida, devolve o mesmo objeto e a tela não muda.
export function turnoReducer(turno: Turno, acao: Acao): Turno {
  const { agora, pedidos } = turno
  const mudar = (novo: Partial<Retrato>, aviso: string): Turno => ({
    agora,
    pedidos,
    ...novo,
    anterior: { agora, pedidos },
    aviso,
  })
  const trocar = (numero: string, novo: Partial<Pedido>) =>
    pedidos.map((p) => (p.numero === numero ? { ...p, ...novo } : p))

  switch (acao.tipo) {
    case 'avancar': {
      const pedido = pedidos.find((p) => p.numero === acao.numero)
      if (!pedido) return turno
      const { saida } = caminhaoDaDoca(CAMINHOES, pedido.doca)
      const situacao = situacaoDoPedido(pedido, saida, agora)
      const etapa = ETAPAS[ETAPAS.indexOf(pedido.etapa) + 1]
      if (situacao === 'atrasado' || !etapa) return turno
      return mudar(
        { pedidos: trocar(pedido.numero, { etapa }) },
        `Pedido ${pedido.numero}: ${NOME_DA_ETAPA[etapa].toLowerCase()}.`,
      )
    }

    case 'realocar': {
      const pedido = pedidos.find((p) => p.numero === acao.numero)
      if (!pedido) return turno
      const { saida } = caminhaoDaDoca(CAMINHOES, pedido.doca)
      const destino = proximoCaminhao(CAMINHOES, pedido.doca, agora)
      if (situacaoDoPedido(pedido, saida, agora) !== 'atrasado' || !destino) return turno
      return mudar(
        { pedidos: trocar(pedido.numero, { doca: destino.doca }) },
        `Pedido ${pedido.numero} passou para a doca ${destino.doca}, saída às ${formatarHora(destino.saida)}.`,
      )
    }

    case 'passarTempo': {
      const depois = Math.min(agora + PASSO_DO_RELOGIO, FIM_DO_TURNO)
      if (depois === agora) return turno
      return mudar({ agora: depois }, `Agora são ${formatarHora(depois)}.`)
    }

    case 'desfazer':
      if (!turno.anterior) return turno
      return { ...turno.anterior, anterior: null, aviso: 'Última ação desfeita.' }

    case 'recomecar':
      return mudar({ agora: INICIO_DO_TURNO, pedidos: PEDIDOS }, 'O turno recomeçou.')
  }
}
