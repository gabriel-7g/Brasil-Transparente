import { useState } from 'react'
import { Link } from 'react-router'
import { Vote, Search, ChevronLeft, ChevronRight } from 'lucide-react'
import Header from '../components/Header/Header'
import { useVotacoes } from '../hooks/useLegislativo'
import type { FiltrosVotacoes } from '../types/legislativo'
import {
  formatarData, resultadoVotacao, periodoMes, mesAtual
} from '../utils/votacoes'
import '../styles/Legislativo.css'
import '../styles/Votacoes.css'

export default function VotacoesPage() {
  const [filtros, setFiltros] = useState<FiltrosVotacoes>(() => ({
    ...periodoMes(mesAtual()), pagina: 1
  }))

  const consulta = useVotacoes(filtros)
  const resultado = consulta.data
  const pagina = filtros.pagina ?? 1

  const navegar = (pagina: number) =>
    setFiltros(anterior => ({ ...anterior, pagina }))

  return (
    <>
      <Header
        title="Votações parlamentares"
        description="Acompanhe as decisões e os votos registrados na Câmara dos Deputados."
      />

      <main className="page-content">
        <form className="legislativo-filtros votacoes-filtros"
          onSubmit={e => {
            e.preventDefault()
            const dados = new FormData(e.currentTarget)

            setFiltros({
              ...periodoMes(String(dados.get('mes'))),
              idProposicao: Number(dados.get('projeto')) || undefined,
              pagina: 1
            })
          }}>
          <label>
            Mês da consulta
            <input name="mes" type="month" required
              defaultValue={mesAtual()} max={mesAtual()} />
          </label>

          <label>
            ID da proposição (opcional)
            <input name="projeto" type="number" min={1}
              placeholder="Identificador da Câmara" />
          </label>

          <button type="submit">
            <Search size={18} /> Pesquisar
          </button>
        </form>

        {consulta.isPending &&
          <p role="status">Carregando votações...</p>}

        {consulta.isError && (
          <div className="legislativo-estado" role="alert">
            <p>Não foi possível carregar as votações.</p>
            <button onClick={() => consulta.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {resultado && !consulta.isError && (
          <>
            <div className="legislativo-resumo" aria-live="polite">
              <span>{resultado.dados.length} votações nesta página</span>
              <span>
                {consulta.isFetching ? 'Atualizando...' : `Página ${resultado.pagina}`}
              </span>
            </div>

            <div className="legislativo-grid" aria-busy={consulta.isFetching}>
              {resultado.dados.map(votacao => (
                <article key={votacao.id} className="legislativo-card">
                  <div className="legislativo-card-topo">
                    <span><Vote size={16} /> {votacao.siglaOrgao || 'Câmara'}</span>
                    <small>{formatarData(votacao.data)}</small>
                  </div>

                  <h2>{resultadoVotacao(votacao.aprovacao)}</h2>
                  <p>{votacao.descricao || 'Descrição não disponibilizada.'}</p>
                  <small>ID: {votacao.id}</small>

                  <Link to={`/votacoes/${encodeURIComponent(votacao.id)}`}>
                    Consultar votação <ChevronRight size={17} />
                  </Link>
                </article>
              ))}
            </div>

            {!resultado.dados.length && !consulta.isFetching && (
              <p className="legislativo-estado">
                Nenhuma votação encontrada para o período selecionado.
              </p>
            )}

            <div className="legislativo-paginacao">
              <button disabled={!resultado.temAnterior || consulta.isFetching}
                onClick={() => navegar(pagina - 1)}>
                <ChevronLeft size={18} /> Anterior
              </button>

              <span>Página {resultado.pagina}</span>

              <button disabled={!resultado.temProxima || consulta.isFetching}
                onClick={() => navegar(pagina + 1)}>
                Próxima <ChevronRight size={18} />
              </button>
            </div>
          </>
        )}

        <footer className="legislativo-nota">
          <p>
            A aprovação refere-se ao objeto específico da votação,
            não necessariamente ao texto final de uma lei.
          </p>
          <a href="https://dadosabertos.camara.leg.br/"
            target="_blank" rel="noreferrer">
            Fonte: Dados Abertos da Câmara dos Deputados
          </a>
        </footer>
      </main>
    </>
  )
}
