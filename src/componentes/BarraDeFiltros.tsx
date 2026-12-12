import { NOME_DA_SITUACAO } from '../dominio/nomes'
import { SITUACOES } from '../dominio/tipos'
import type { Situacao } from '../dominio/tipos'
import { TRANSPORTADORAS } from '../estado/filtros'
import type { Filtros } from '../estado/filtros'
import { Caixa } from './Caixa'

interface Props {
  filtros: Filtros
  contagem: Record<Situacao, number>
  aoMudar: (novo: Partial<Filtros>) => void
}

/** Os botões de situação também são a legenda das caixas. */
export function BarraDeFiltros({ filtros, contagem, aoMudar }: Props) {
  return (
    <div className="filtros">
      <div className="situacoes" role="group" aria-label="Situação">
        {SITUACOES.map((situacao) => {
          const ativa = filtros.situacao === situacao
          return (
            <button
              key={situacao}
              className="situacao"
              aria-pressed={ativa}
              onClick={() => aoMudar({ situacao: ativa ? '' : situacao })}
            >
              <Caixa situacao={situacao} />
              {NOME_DA_SITUACAO[situacao]} <strong>{contagem[situacao]}</strong>
            </button>
          )
        })}
      </div>
      <label>
        <span>Pedido ou cidade</span>
        <input
          type="search"
          value={filtros.busca}
          onChange={(e) => aoMudar({ busca: e.target.value })}
        />
      </label>
      <label>
        <span>Transportadora</span>
        <select
          value={filtros.transportadora}
          onChange={(e) => aoMudar({ transportadora: e.target.value })}
        >
          <option value="">Todas</option>
          {TRANSPORTADORAS.map((nome) => (
            <option key={nome}>{nome}</option>
          ))}
        </select>
      </label>
    </div>
  )
}
