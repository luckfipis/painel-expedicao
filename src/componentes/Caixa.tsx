import type { Situacao } from '../dominio/tipos'

const MARCA: Record<Situacao, string> = {
  atrasado: '×',
  'em-risco': '!',
  'no-prazo': '',
  carregado: '',
}

/** Uma caixa é um pedido. A marca evita depender só da cor. */
export function Caixa({ situacao, dica }: { situacao: Situacao; dica?: string }) {
  return (
    <span className={`caixa ${situacao}`} title={dica} aria-hidden="true">
      {MARCA[situacao]}
    </span>
  )
}
