import { expect, it } from 'vitest'
import { FIM_DO_TURNO, INICIO_DO_TURNO, PEDIDOS } from './dados'
import { fraseDeAtencao, fraseDaProximaSaida } from './resumo'

const todosCarregados = PEDIDOS.map((p) => ({ ...p, etapa: 'carregado' as const }))

it('conta o que precisa de atenção', () => {
  expect(fraseDeAtencao(PEDIDOS, INICIO_DO_TURNO)).toBe(
    '2 pedidos perderam o caminhão e 1 está em risco',
  )
})

it('usa o singular e omite o que está zerado', () => {
  const semAtraso = PEDIDOS.filter((p) => p.doca !== 1)
  expect(fraseDeAtencao(semAtraso, INICIO_DO_TURNO)).toBe('1 pedido está em risco')
})

it('diz quando está tudo certo', () => {
  expect(fraseDeAtencao(PEDIDOS.filter((p) => p.doca === 6), INICIO_DO_TURNO)).toBe(
    'Todos os pedidos estão no prazo',
  )
  expect(fraseDeAtencao(todosCarregados, FIM_DO_TURNO)).toBe('Todos os pedidos foram carregados')
})

it('mostra a próxima saída', () => {
  expect(fraseDaProximaSaida(PEDIDOS, INICIO_DO_TURNO)).toBe(
    'Próxima saída às 14:45, na doca 2. Faltam carregar 6 de 11 pedidos.',
  )
  expect(fraseDaProximaSaida(todosCarregados, INICIO_DO_TURNO)).toBe(
    'Próxima saída às 14:45, na doca 2. O caminhão está completo.',
  )
  expect(fraseDaProximaSaida(PEDIDOS, FIM_DO_TURNO)).toBe('Não há mais saídas hoje.')
})
