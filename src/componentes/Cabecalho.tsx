import { FIM_DO_TURNO } from '../dominio/dados'
import { formatarHora } from '../dominio/expedicao'
import { fraseDaProximaSaida, fraseDeAtencao } from '../dominio/resumo'
import type { Minutos, Pedido } from '../dominio/tipos'

interface Props {
  agora: Minutos
  pedidos: Pedido[]
  aoPassarTempo: () => void
  aoRecomecar: () => void
}

export function Cabecalho({ agora, pedidos, aoPassarTempo, aoRecomecar }: Props) {
  return (
    <header className="cabecalho">
      <div className="cabecalho-texto">
        <p className="nome">Painel de expedição</p>
        <h1>{fraseDeAtencao(pedidos, agora)}</h1>
        <p>{fraseDaProximaSaida(pedidos, agora)}</p>
      </div>
      <div className="relogio">
        <p>
          <span className="relogio-rotulo">Hora simulada</span>
          <time>{formatarHora(agora)}</time>
        </p>
        <div className="relogio-acoes">
          <button className="botao claro" onClick={aoPassarTempo} disabled={agora >= FIM_DO_TURNO}>
            Passar 15 min
          </button>
          <button className="botao contorno" onClick={aoRecomecar}>
            Recomeçar
          </button>
        </div>
      </div>
    </header>
  )
}
