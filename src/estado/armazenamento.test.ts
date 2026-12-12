import { afterEach, expect, it, vi } from 'vitest'
import { INICIO_DO_TURNO, PEDIDOS } from '../dominio/dados'
import { CHAVE, carregarTurno, salvarTurno } from './armazenamento'
import { turnoInicial, turnoReducer } from './turno'

afterEach(() => vi.restoreAllMocks())

it('começa do zero quando não há nada salvo', () => {
  expect(carregarTurno()).toEqual(turnoInicial())
})

it('recupera o relógio e os pedidos', () => {
  const numero = PEDIDOS.find((p) => p.etapa === 'separacao')!.numero
  const turno = turnoReducer(turnoReducer(turnoInicial(), { tipo: 'passarTempo' }), {
    tipo: 'avancar',
    numero,
  })
  salvarTurno(turno)

  expect(carregarTurno()).toMatchObject({ agora: turno.agora, pedidos: turno.pedidos })
})

it.each([
  ['texto quebrado', '{oi'],
  ['nulo', 'null'],
  ['sem pedidos', '{"agora":870}'],
  ['hora impossível', JSON.stringify({ agora: 99999, pedidos: {} })],
  ['etapa inválida', JSON.stringify({ agora: 875, pedidos: { [PEDIDOS[0]!.numero]: ['voando', 1] } })],
  ['doca inválida', JSON.stringify({ agora: 875, pedidos: { [PEDIDOS[0]!.numero]: ['separacao', 42] } })],
])('volta ao início com dados salvos inválidos: %s', (_, salvo) => {
  localStorage.setItem(CHAVE, salvo)
  expect(carregarTurno()).toEqual(turnoInicial())
})

it('funciona mesmo quando o navegador bloqueia o armazenamento', () => {
  const bloqueio = () => {
    throw new Error('bloqueado')
  }
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(bloqueio)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(bloqueio)

  expect(carregarTurno().agora).toBe(INICIO_DO_TURNO)
  expect(() => salvarTurno(turnoInicial())).not.toThrow()
})
