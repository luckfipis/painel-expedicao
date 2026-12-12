import { CAMINHOES } from '../dominio/dados'
import {
  caminhaoDaDoca,
  formatarHora,
  proximoCaminhao,
  situacaoDoPedido,
} from '../dominio/expedicao'
import { NOME_DA_ETAPA, NOME_DA_SITUACAO } from '../dominio/nomes'
import { ETAPAS } from '../dominio/tipos'
import type { Etapa, Minutos, Pedido } from '../dominio/tipos'
import type { Acao } from '../estado/turno'
import { Caixa } from './Caixa'

interface Props {
  pedidos: Pedido[]
  agora: Minutos
  despachar: (acao: Acao) => void
}

// O botão diz o que acabou de ser feito, do jeito que se fala no chão da expedição.
const CONCLUIR: Record<Exclude<Etapa, 'carregado'>, string> = {
  separacao: 'Concluir separação',
  conferencia: 'Concluir conferência',
  embalagem: 'Carregar',
}

export function TabelaDePedidos({ pedidos, agora, despachar }: Props) {
  return (
    <table>
      <thead>
        <tr>
          <th scope="col">Pedido</th>
          <th scope="col">Destino</th>
          <th scope="col">Saída</th>
          <th scope="col">Etapa</th>
          <th scope="col">Situação</th>
          <th scope="col">Ação</th>
        </tr>
      </thead>
      <tbody>
        {pedidos.map((pedido) => (
          <Linha key={pedido.numero} pedido={pedido} agora={agora} despachar={despachar} />
        ))}
      </tbody>
    </table>
  )
}

function Linha({ pedido, agora, despachar }: Omit<Props, 'pedidos'> & { pedido: Pedido }) {
  const { numero, cidade, volumes, etapa, doca } = pedido
  const { saida } = caminhaoDaDoca(CAMINHOES, doca)
  const situacao = situacaoDoPedido(pedido, saida, agora)
  const feitas = ETAPAS.indexOf(etapa)

  return (
    <tr>
      <th scope="row">{numero}</th>
      <td className="destino">
        {cidade}
        <small>{volumes === 1 ? '1 volume' : `${volumes} volumes`}</small>
      </td>
      <td className="saida">
        {formatarHora(saida)}
        <small>Doca {doca}</small>
      </td>
      <td className="etapa">
        {NOME_DA_ETAPA[etapa]}
        <span className="progresso" aria-hidden="true">
          {ETAPAS.slice(0, -1).map((e, i) => (
            <span key={e} className={i < feitas ? 'feita' : undefined} />
          ))}
        </span>
      </td>
      <td className="situacao-celula">
        <Caixa situacao={situacao} />
        {NOME_DA_SITUACAO[situacao]}
      </td>
      <td className="acao">
        {situacao === 'atrasado' ? (
          <Realocar pedido={pedido} agora={agora} despachar={despachar} />
        ) : (
          etapa !== 'carregado' && (
            <button
              className="botao"
              aria-label={`${CONCLUIR[etapa]} do pedido ${numero}`}
              onClick={() => despachar({ tipo: 'avancar', numero })}
            >
              {CONCLUIR[etapa]}
            </button>
          )
        )}
      </td>
    </tr>
  )
}

function Realocar({ pedido, agora, despachar }: Omit<Props, 'pedidos'> & { pedido: Pedido }) {
  const destino = proximoCaminhao(CAMINHOES, pedido.doca, agora)
  if (!destino) return <span className="sem-saida">Sem outra saída hoje</span>

  const texto = `Passar para as ${formatarHora(destino.saida)}`
  return (
    <button
      className="botao"
      aria-label={`${texto} o pedido ${pedido.numero}`}
      onClick={() => despachar({ tipo: 'realocar', numero: pedido.numero })}
    >
      {texto}
    </button>
  )
}
