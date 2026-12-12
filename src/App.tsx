import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { BarraDeFiltros } from './componentes/BarraDeFiltros'
import { Cabecalho } from './componentes/Cabecalho'
import { Docas } from './componentes/Docas'
import { TabelaDePedidos } from './componentes/TabelaDePedidos'
import { CAMINHOES } from './dominio/dados'
import { ordenarPorUrgencia } from './dominio/expedicao'
import { contarSituacoes } from './dominio/resumo'
import { carregarTurno, salvarTurno } from './estado/armazenamento'
import { FILTROS_VAZIOS, escreverFiltros, filtrarPedidos, lerFiltros } from './estado/filtros'
import type { Filtros } from './estado/filtros'
import { turnoReducer } from './estado/turno'

const POR_VEZ = 12

export function App() {
  const [turno, despachar] = useReducer(turnoReducer, undefined, carregarTurno)
  const [filtros, setFiltros] = useState(() => lerFiltros(location.search))
  const [limite, setLimite] = useState(POR_VEZ)
  const tituloDosPedidos = useRef<HTMLHeadingElement>(null)
  const { agora, pedidos } = turno

  useEffect(() => {
    salvarTurno(turno)
    // Quando o botão clicado some da tela, o teclado continua de um lugar conhecido.
    if (turno.aviso && document.activeElement === document.body) {
      tituloDosPedidos.current?.focus({ preventScroll: true })
    }
  }, [turno])

  useEffect(() => {
    history.replaceState(null, '', location.pathname + escreverFiltros(filtros))
  }, [filtros])

  const encontrados = useMemo(
    () => ordenarPorUrgencia(filtrarPedidos(pedidos, filtros, agora), CAMINHOES, agora),
    [pedidos, filtros, agora],
  )

  function mudarFiltros(novo: Partial<Filtros>) {
    setFiltros((atual) => ({ ...atual, ...novo }))
    setLimite(POR_VEZ)
  }

  const temFiltro = escreverFiltros(filtros) !== ''
  const limpar = (
    <button className="botao" onClick={() => mudarFiltros(FILTROS_VAZIOS)}>
      Limpar filtros
    </button>
  )

  return (
    <>
      <Cabecalho
        agora={agora}
        pedidos={pedidos}
        aoPassarTempo={() => despachar({ tipo: 'passarTempo' })}
        aoRecomecar={() => despachar({ tipo: 'recomecar' })}
      />
      <main>
        <Docas
          pedidos={pedidos}
          agora={agora}
          docaEscolhida={filtros.doca}
          aoEscolher={(doca) => mudarFiltros({ doca })}
        />

        <section aria-labelledby="titulo-pedidos">
          <div className="titulo-secao">
            <h2 id="titulo-pedidos" ref={tituloDosPedidos} tabIndex={-1}>
              {filtros.doca === null ? 'Pedidos' : `Pedidos da doca ${filtros.doca}`}
            </h2>
            <p>
              {encontrados.length === 1 ? '1 pedido' : `${encontrados.length} pedidos`}, do mais
              urgente para o menos urgente.
            </p>
            {temFiltro && encontrados.length > 0 && limpar}
          </div>
          <BarraDeFiltros
            filtros={filtros}
            contagem={contarSituacoes(filtrarPedidos(pedidos, { ...filtros, situacao: '' }, agora), agora)}
            aoMudar={mudarFiltros}
          />
          {encontrados.length > 0 ? (
            <TabelaDePedidos
              pedidos={encontrados.slice(0, limite)}
              agora={agora}
              despachar={despachar}
            />
          ) : (
            <div className="vazio">
              <p>Nenhum pedido com esses filtros.</p>
              {limpar}
            </div>
          )}
          {encontrados.length > limite && (
            <button className="botao mais" onClick={() => setLimite(limite + POR_VEZ)}>
              Mostrar mais pedidos
            </button>
          )}
        </section>
      </main>

      <footer>Dados fictícios, criados para demonstração.</footer>

      <div className={`aviso${turno.aviso ? ' visivel' : ''}`}>
        <p role="status">{turno.aviso}</p>
        {turno.anterior && (
          <button className="botao claro" onClick={() => despachar({ tipo: 'desfazer' })}>
            Desfazer
          </button>
        )}
      </div>
    </>
  )
}
