import { CAMINHOES } from '../dominio/dados'
import { formatarHora, ordenarPorUrgencia, situacaoDoPedido } from '../dominio/expedicao'
import { NOME_DA_ETAPA } from '../dominio/nomes'
import { contarSituacoes } from '../dominio/resumo'
import type { Caminhao, Minutos, Pedido } from '../dominio/tipos'
import { Caixa } from './Caixa'

interface Props {
  pedidos: Pedido[]
  agora: Minutos
  docaEscolhida: number | null
  aoEscolher: (doca: number | null) => void
}

export function Docas({ pedidos, agora, docaEscolhida, aoEscolher }: Props) {
  return (
    <section aria-labelledby="titulo-docas">
      <div className="titulo-secao">
        <h2 id="titulo-docas">Docas</h2>
        <p>Cada caixa é um pedido. Escolha uma doca para ver só os pedidos dela.</p>
      </div>
      <ul className="docas">
        {CAMINHOES.map((caminhao) => (
          <li key={caminhao.doca}>
            <Doca
              caminhao={caminhao}
              pedidos={pedidos.filter((p) => p.doca === caminhao.doca)}
              agora={agora}
              escolhida={docaEscolhida === caminhao.doca}
              aoEscolher={aoEscolher}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}

interface PropsDaDoca {
  caminhao: Caminhao
  pedidos: Pedido[]
  agora: Minutos
  escolhida: boolean
  aoEscolher: Props['aoEscolher']
}

function Doca({ caminhao, pedidos, agora, escolhida, aoEscolher }: PropsDaDoca) {
  const { doca, saida, transportadora } = caminhao
  const saiu = agora >= saida
  const carregados = pedidos.filter((p) => p.etapa === 'carregado')
  const noChao = ordenarPorUrgencia(
    pedidos.filter((p) => p.etapa !== 'carregado'),
    CAMINHOES,
    agora,
  )
  const contagem = contarSituacoes(pedidos, agora)
  // As caixas são só visuais, então a descrição conta o que elas mostram.
  const descricao = [
    `Doca ${doca}, ${transportadora}, ${saiu ? 'saiu' : 'sai'} às ${formatarHora(saida)}`,
    `${carregados.length} de ${pedidos.length} carregados`,
    contagem.atrasado && `${contagem.atrasado} fora do caminhão`,
    contagem['em-risco'] && `${contagem['em-risco']} em risco`,
  ]
    .filter(Boolean)
    .join(', ')
  const caixa = (pedido: Pedido) => (
    <Caixa
      key={pedido.numero}
      situacao={situacaoDoPedido(pedido, saida, agora)}
      dica={`${pedido.numero}, ${pedido.cidade}: ${NOME_DA_ETAPA[pedido.etapa].toLowerCase()}`}
    />
  )

  return (
    <button
      className={`doca${saiu ? ' saiu' : ''}`}
      aria-label={descricao}
      aria-pressed={escolhida}
      onClick={() => aoEscolher(escolhida ? null : doca)}
    >
      <span className="doca-topo">
        <span className="doca-numero">{doca}</span>
        <span className="doca-saida">
          <strong>{saiu ? `Saiu às ${formatarHora(saida)}` : formatarHora(saida)}</strong>
          <span>{transportadora}</span>
        </span>
      </span>
      <span className="bau">{!saiu && carregados.map(caixa)}</span>
      <span className="chao">{noChao.map(caixa)}</span>
      <span className="doca-contagem">
        {carregados.length} de {pedidos.length} carregados
      </span>
    </button>
  )
}
