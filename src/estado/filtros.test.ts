import { describe, expect, it } from 'vitest'
import { INICIO_DO_TURNO, PEDIDOS } from '../dominio/dados'
import { FILTROS_VAZIOS, escreverFiltros, filtrarPedidos, lerFiltros } from './filtros'

const filtrar = (filtros: Partial<typeof FILTROS_VAZIOS>) =>
  filtrarPedidos(PEDIDOS, { ...FILTROS_VAZIOS, ...filtros }, INICIO_DO_TURNO)

describe('filtrar', () => {
  it('sem filtro mostra tudo', () => {
    expect(filtrar({})).toHaveLength(PEDIDOS.length)
  })

  it('acha a cidade sem acento e em minúsculas', () => {
    const achados = filtrar({ busca: ' ribeirao ' })
    expect(achados.length).toBeGreaterThan(0)
    expect(achados.every((p) => p.cidade === 'Ribeirão Preto')).toBe(true)
  })

  it('acha pelo número', () => {
    expect(filtrar({ busca: PEDIDOS[0]!.numero })).toEqual([PEDIDOS[0]])
  })

  it('combina os filtros', () => {
    const achados = filtrar({ transportadora: 'Via Norte', situacao: 'atrasado' })
    expect(achados).toHaveLength(2)
    expect(achados.every((p) => p.doca === 1)).toBe(true)
    expect(filtrar({ doca: 2, situacao: 'atrasado' })).toEqual([])
  })
})

describe('endereço da página', () => {
  it('vai e volta sem perder nada', () => {
    const filtros = {
      busca: 'são josé',
      transportadora: 'Expresso Leste',
      situacao: 'em-risco' as const,
      doca: 3,
    }
    expect(lerFiltros(escreverFiltros(filtros))).toEqual(filtros)
  })

  it('fica limpo sem filtros', () => {
    expect(escreverFiltros(FILTROS_VAZIOS)).toBe('')
  })

  it('ignora valores que não existem', () => {
    expect(lerFiltros('?situacao=voando&doca=99&transportadora=Outra')).toEqual(FILTROS_VAZIOS)
  })
})
