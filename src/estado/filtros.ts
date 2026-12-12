import { CAMINHOES } from '../dominio/dados'
import { caminhaoDaDoca, situacaoDoPedido } from '../dominio/expedicao'
import { SITUACOES } from '../dominio/tipos'
import type { Minutos, Pedido, Situacao } from '../dominio/tipos'

export interface Filtros {
  busca: string
  transportadora: string
  situacao: Situacao | ''
  doca: number | null
}

export const FILTROS_VAZIOS: Filtros = { busca: '', transportadora: '', situacao: '', doca: null }

export const TRANSPORTADORAS = [...new Set(CAMINHOES.map((c) => c.transportadora))].sort()

const simplificar = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

export function filtrarPedidos(pedidos: Pedido[], filtros: Filtros, agora: Minutos): Pedido[] {
  const busca = simplificar(filtros.busca)
  return pedidos.filter((pedido) => {
    const { transportadora, saida } = caminhaoDaDoca(CAMINHOES, pedido.doca)
    return (
      (!busca || pedido.numero.includes(busca) || simplificar(pedido.cidade).includes(busca)) &&
      (!filtros.transportadora || transportadora === filtros.transportadora) &&
      (!filtros.situacao || situacaoDoPedido(pedido, saida, agora) === filtros.situacao) &&
      (filtros.doca === null || pedido.doca === filtros.doca)
    )
  })
}

/** Lê os filtros do endereço. O que não existir é ignorado. */
export function lerFiltros(endereco: string): Filtros {
  const parametros = new URLSearchParams(endereco)
  const transportadora = parametros.get('transportadora') ?? ''
  return {
    busca: parametros.get('busca') ?? '',
    transportadora: TRANSPORTADORAS.includes(transportadora) ? transportadora : '',
    situacao: SITUACOES.find((s) => s === parametros.get('situacao')) ?? '',
    doca: CAMINHOES.find((c) => String(c.doca) === parametros.get('doca'))?.doca ?? null,
  }
}

export function escreverFiltros(filtros: Filtros): string {
  const parametros = new URLSearchParams()
  if (filtros.busca.trim()) parametros.set('busca', filtros.busca.trim())
  if (filtros.transportadora) parametros.set('transportadora', filtros.transportadora)
  if (filtros.situacao) parametros.set('situacao', filtros.situacao)
  if (filtros.doca !== null) parametros.set('doca', String(filtros.doca))
  const texto = parametros.toString()
  return texto && `?${texto}`
}
