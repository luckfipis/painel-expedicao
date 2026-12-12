import { describe, expect, it } from 'vitest'
import { CAMINHOES, FIM_DO_TURNO, INICIO_DO_TURNO, PEDIDOS } from '../dominio/dados'
import type { Pedido } from '../dominio/tipos'
import { turnoInicial, turnoReducer } from './turno'
import type { Turno } from './turno'

const achar = (turno: Turno, numero: string) => turno.pedidos.find((p) => p.numero === numero)!
const naDoca = (doca: number, etapa: Pedido['etapa']) =>
  PEDIDOS.find((p) => p.doca === doca && p.etapa === etapa)!.numero

it('os dados de exemplo são coerentes', () => {
  expect(new Set(PEDIDOS.map((p) => p.numero)).size).toBe(PEDIDOS.length)
  expect(PEDIDOS.every((p) => CAMINHOES.some((c) => c.doca === p.doca))).toBe(true)
})

describe('avançar', () => {
  it('leva o pedido para a etapa seguinte', () => {
    const numero = naDoca(2, 'conferencia')
    const turno = turnoReducer(turnoInicial(), { tipo: 'avancar', numero })
    expect(achar(turno, numero).etapa).toBe('embalagem')
  })

  it('não mexe em pedido carregado', () => {
    const antes = turnoInicial()
    expect(turnoReducer(antes, { tipo: 'avancar', numero: naDoca(2, 'carregado') })).toBe(antes)
  })

  it('não carrega pedido em caminhão que já saiu', () => {
    const antes = turnoInicial()
    expect(turnoReducer(antes, { tipo: 'avancar', numero: naDoca(1, 'embalagem') })).toBe(antes)
  })
})

describe('realocar', () => {
  it('passa o atrasado para o próximo caminhão da transportadora', () => {
    const numero = naDoca(1, 'embalagem')
    const turno = turnoReducer(turnoInicial(), { tipo: 'realocar', numero })
    expect(achar(turno, numero)).toMatchObject({ doca: 4, etapa: 'embalagem' })
  })

  it('não muda quem ainda pode sair no horário', () => {
    const antes = turnoInicial()
    expect(turnoReducer(antes, { tipo: 'realocar', numero: naDoca(2, 'embalagem') })).toBe(antes)
  })
})

describe('relógio', () => {
  it('anda 15 minutos', () => {
    expect(turnoReducer(turnoInicial(), { tipo: 'passarTempo' }).agora).toBe(INICIO_DO_TURNO + 15)
  })

  it('para no fim do turno', () => {
    const fim = { ...turnoInicial(), agora: FIM_DO_TURNO }
    expect(turnoReducer(fim, { tipo: 'passarTempo' })).toBe(fim)
  })
})

describe('desfazer', () => {
  it('volta só a última ação', () => {
    const numero = naDoca(2, 'conferencia')
    const avancado = turnoReducer(turnoInicial(), { tipo: 'avancar', numero })
    const voltou = turnoReducer(avancado, { tipo: 'desfazer' })
    expect(achar(voltou, numero).etapa).toBe('conferencia')
    expect(turnoReducer(voltou, { tipo: 'desfazer' })).toBe(voltou)
  })

  it('também recupera um recomeço sem querer', () => {
    const adiantado = turnoReducer(turnoInicial(), { tipo: 'passarTempo' })
    const zerado = turnoReducer(adiantado, { tipo: 'recomecar' })
    expect(zerado.agora).toBe(INICIO_DO_TURNO)
    expect(turnoReducer(zerado, { tipo: 'desfazer' }).agora).toBe(adiantado.agora)
  })
})
