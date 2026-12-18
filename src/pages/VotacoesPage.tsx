import { useState } from 'react'
import { Link } from 'react-router'
import { Vote, Search, ChevronLeft, ChevronRight, Info } from 'lucide-react'
import Header from '../components/Header/Header'
import { useVotacoes, useProposicao } from '../hooks/useLegislativo'
import type { FiltrosVotacoes } from '../types/legislativo'
import {
  formatarData, periodoMes, mesAtual,
  nomeOrgao, tipoDoItem, resumoResultado, idDaUri
} from '../utils/votacoes'
import '../styles/Legislativo.css'
import '../styles/Votacoes.css'

function ObjetoDaVotacao({ uri }: { uri?: string | null }) {
  const id = idDaUri(uri)
  const projeto = useProposicao(id)

  if (!id) return null

  if (projeto.isPending)
    return <p className="votacao-objeto-carregando">Identificando o projeto votado...</p>

  if (projeto.isError || !projeto.data)
    return (
      <div className="votacao-objeto">
        <small>Projeto relacionado</small>
        <Link to={`/projetos/${id}`}>
          Ver projeto <ChevronRight size={16} />
        </Link>
      </div>
    )

  const { siglaTipo, numero, ano, ementa } = projeto.data

  return (
    <div className="votacao-objeto">
      <small>Projeto relacionado</small>
      <strong>{siglaTipo} {numero}/{ano}</strong>
      {ementa && <p>{ementa}</p>}
      <Link to={`/projetos/${id}`}>
        Ver projeto completo <ChevronRight size={16} />
      </Link>
    </div>
  )
}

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
        <section className="votacoes-aviso votacoes-guia">
          <Info size={20} aria-hidden="true" />

          <div>
            <strong>Como ler esta página</strong>
            <p>
              Aqui estão as votações feitas pelos deputados no Plenário e nas
              comissões da Câmara no mês escolhido.
            </p>
            <ul>
              <li>
                <b>Aprovada</b> ou <b>Não aprovada</b> vale para o item votado
                (um pedido, um parecer, um trecho ou um projeto). Não significa
                que algo virou lei.
              </li>
              <li>
                O <b>Plenário</b> reúne todos os deputados. As <b>comissões</b> são
                grupos menores, organizados por tema, como Saúde ou Educação.
              </li>
              <li>Abra uma votação para ver como cada deputado votou.</li>
            </ul>
          </div>
        </section>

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
            Código do projeto (opcional)
            <input name="projeto" type="number" min={1}
              placeholder="Ex.: 2593723 (aparece no endereço da página do projeto)" />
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
              {resultado.dados.map(votacao => {
                const situacao = resumoResultado(votacao.aprovacao)
                const tipo = tipoDoItem(votacao.descricao)

                return (
                  <article key={votacao.id} className="legislativo-card votacao-card">
                    <div className="legislativo-card-topo">
                      <span title={nomeOrgao(votacao.siglaOrgao)}>
                        <Vote size={16} /> {votacao.siglaOrgao || 'Câmara'}
                      </span>
                      <small>{formatarData(votacao.data)}</small>
                    </div>

                    <small className="votacao-orgao">
                      {nomeOrgao(votacao.siglaOrgao)}
                    </small>

                    <div className="votacao-selos">
                      <span className={`votacao-selo votacao-selo-${situacao.classe}`}>
                        {situacao.texto}
                      </span>

                      {tipo && (
                        <span className="votacao-selo votacao-selo-tipo"
                          title={tipo.explicacao}>
                          {tipo.nome}
                        </span>
                      )}
                    </div>

                    <ObjetoDaVotacao uri={votacao.uriProposicaoObjeto} />

                    <div className="votacao-decisao">
                      <small>O que foi decidido</small>
                      <p>{votacao.descricao || 'Descrição não disponibilizada.'}</p>
                    </div>

                    <Link to={`/votacoes/${encodeURIComponent(votacao.id)}`}>
                      Ver votos dos deputados <ChevronRight size={17} />
                    </Link>

                    <small className="votacao-codigo">Código da votação: {votacao.id}</small>
                  </article>
                )
              })}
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