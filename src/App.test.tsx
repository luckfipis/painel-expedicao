import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it } from 'vitest'
import { App } from './App'

const linhas = () => screen.getAllByRole('row').slice(1)

it('mostra primeiro quem perdeu o caminhão e deixa passar para o próximo', async () => {
  render(<App />)
  const primeira = linhas()[0]!
  expect(primeira).toHaveTextContent('Perdeu o caminhão')

  await userEvent.click(within(primeira).getByRole('button', { name: /Passar para as 16:15/ }))

  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('1 pedido perdeu o caminhão')
  expect(screen.getByRole('status')).toHaveTextContent('passou para a doca 4')
})

it('desfaz a última ação', async () => {
  render(<App />)
  const frase = screen.getByRole('heading', { level: 1 }).textContent
  await userEvent.click(screen.getByRole('button', { name: 'Passar 15 min' }))
  expect(screen.getByRole('heading', { level: 1 })).not.toHaveTextContent(frase!)

  await userEvent.click(screen.getByRole('button', { name: 'Desfazer' }))
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(frase!)
})

it('filtra por doca e guarda no endereço', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('button', { name: /Doca 2, Rota Sul.*1 em risco/ }))

  expect(location.search).toBe('?doca=2')
  expect(linhas()).toHaveLength(11)
  expect(screen.getByRole('heading', { name: 'Pedidos da doca 2' })).toBeInTheDocument()
})

it('abre já filtrado pelo endereço', () => {
  history.replaceState(null, '', '/?situacao=atrasado')
  render(<App />)
  expect(linhas()).toHaveLength(2)
})

it('ajuda a sair de uma busca sem resultado', async () => {
  render(<App />)
  await userEvent.type(screen.getByRole('searchbox'), 'zzz')
  expect(screen.getByText('Nenhum pedido com esses filtros.')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }))
  expect(linhas()).toHaveLength(12)
})

it('continua de onde parou ao abrir de novo', async () => {
  const { unmount } = render(<App />)
  await userEvent.click(screen.getByRole('button', { name: 'Passar 15 min' }))
  unmount()
  render(<App />)
  expect(screen.getByText('14:35')).toBeInTheDocument()
})

it('os números das situações acompanham os outros filtros', async () => {
  render(<App />)
  await userEvent.click(screen.getByRole('button', { name: /Doca 2/ }))
  const situacoes = within(screen.getByRole('group', { name: 'Situação' }))

  expect(situacoes.getByRole('button', { name: 'No prazo 5' })).toBeInTheDocument()

  await userEvent.click(situacoes.getByRole('button', { name: 'Em risco 1' }))
  expect(linhas()).toHaveLength(1)
  expect(situacoes.getByRole('button', { name: 'No prazo 5' })).toBeInTheDocument()
})
