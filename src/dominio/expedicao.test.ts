import { describe, expect, it } from 'vitest'
import {
  formatarHora,
  minutosRestantes,
  ordenarPorUrgencia,
  proximoCaminhao,
  situacaoDoPedido,
} from './expedicao'
import type { Caminhao, Etapa, Pedido } from './tipos'

const caminhoes: Caminhao[] = [
  { doca: 1, transportadora: 'Via Norte', saida: 600 },
  { doca: 2, transportadora: 'Rota Sul', saida: 660 },
  { doca: 3, transportadora: 'Via Norte', saida: 780 },
  { doca: 4, transportadora: 'Via Norte', saida: 720 },
]

const pedido = (etapa: Etapa, doca = 1, numero = '100'): Pedido => ({
  numero,
  cidade: 'Campinas',
  volumes: 1,
  etapa,
  doca,
})

it('mostra a hora com dois dígitos', () => {
  expect(formatarHora(860)).toBe('14:20')
  expect(formatarHora(545)).toBe('09:05')
})

it('soma o tempo da etapa atual e das próximas', () => {
  expect(minutosRestantes('separacao')).toBe(50)
  expect(minutosRestantes('conferencia')).toBe(25)
  expect(minutosRestantes('embalagem')).toBe(15)
  expect(minutosRestantes('carregado')).toBe(0)
})

describe('situação do pedido', () => {
  it('fica no prazo quando o tempo é justo', () => {
    expect(situacaoDoPedido(pedido('embalagem'), 600, 585)).toBe('no-prazo')
  })

  it('fica em risco quando falta um minuto', () => {
    expect(situacaoDoPedido(pedido('embalagem'), 600, 586)).toBe('em-risco')
  })

  it('fica atrasado no minuto em que o caminhão sai', () => {
    expect(situacaoDoPedido(pedido('embalagem'), 600, 600)).toBe('atrasado')
  })

  it('continua carregado depois da saída', () => {
    expect(situacaoDoPedido(pedido('carregado'), 600, 700)).toBe('carregado')
  })
})

describe('próximo caminhão', () => {
  it('escolhe a saída mais próxima da mesma transportadora', () => {
    expect(proximoCaminhao(caminhoes, 1, 610)?.doca).toBe(4)
  })

  it('não oferece caminhão que já saiu', () => {
    expect(proximoCaminhao(caminhoes, 1, 720)?.doca).toBe(3)
    expect(proximoCaminhao(caminhoes, 1, 780)).toBeUndefined()
  })
})

it('ordena por situação, depois por saída e número, sem mudar a lista original', () => {
  const lista = [
    pedido('carregado', 1, '1'),
    pedido('embalagem', 3, '2'),
    pedido('embalagem', 4, '4'),
    pedido('embalagem', 4, '3'),
    pedido('embalagem', 1, '5'),
    pedido('separacao', 2, '6'),
  ]
  const ordem = ordenarPorUrgencia(lista, caminhoes, 615).map((p) => p.numero)

  expect(ordem).toEqual(['5', '6', '3', '4', '2', '1'])
  expect(lista[0]?.numero).toBe('1')
})
