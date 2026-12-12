import { CAMINHOES } from './dados'
import { caminhaoDaDoca, formatarHora, situacaoDoPedido } from './expedicao'
import { SITUACOES } from './tipos'
import type { Minutos, Pedido, Situacao } from './tipos'

export function contarSituacoes(pedidos: Pedido[], agora: Minutos): Record<Situacao, number> {
  const total = Object.fromEntries(SITUACOES.map((s) => [s, 0])) as Record<Situacao, number>
  for (const pedido of pedidos) {
    total[situacaoDoPedido(pedido, caminhaoDaDoca(CAMINHOES, pedido.doca).saida, agora)] += 1
  }
  return total
}

export function fraseDeAtencao(pedidos: Pedido[], agora: Minutos): string {
  const total = contarSituacoes(pedidos, agora)
  const atrasados = total.atrasado
  const emRisco = total['em-risco']

  if (!atrasados && !emRisco) {
    return total['no-prazo']
      ? 'Todos os pedidos estão no prazo'
      : 'Todos os pedidos foram carregados'
  }

  const fraseAtrasados =
    atrasados === 1 ? '1 pedido perdeu o caminhão' : `${atrasados} pedidos perderam o caminhão`
  const verbo = emRisco === 1 ? 'está' : 'estão'

  if (!emRisco) return fraseAtrasados
  if (!atrasados) return `${emRisco} ${emRisco === 1 ? 'pedido' : 'pedidos'} ${verbo} em risco`
  return `${fraseAtrasados} e ${emRisco} ${verbo} em risco`
}

export function fraseDaProximaSaida(pedidos: Pedido[], agora: Minutos): string {
  const proximo = CAMINHOES.filter((c) => c.saida > agora).sort((a, b) => a.saida - b.saida)[0]
  if (!proximo) return 'Não há mais saídas hoje.'

  const doCaminhao = pedidos.filter((p) => p.doca === proximo.doca)
  const faltam = doCaminhao.filter((p) => p.etapa !== 'carregado').length
  const inicio = `Próxima saída às ${formatarHora(proximo.saida)}, na doca ${proximo.doca}.`
  if (!faltam) return `${inicio} O caminhão está completo.`
  return `${inicio} ${faltam === 1 ? 'Falta' : 'Faltam'} carregar ${faltam} de ${doCaminhao.length} pedidos.`
}
