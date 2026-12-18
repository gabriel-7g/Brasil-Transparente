import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import {
  Landmark, Scale, FileText, Vote, Users, Wallet,
  ChartNoAxesColumn, Search, ArrowRight
} from 'lucide-react'
import Header from '../components/Header/Header'
import { useProposicoes, useVotacoes, useTemas } from '../hooks/useLegislativo'
import { identificarLei, formatarData } from '../data/leis'
import { useLeisPublicadas } from '../hooks/useLeis'
import { resultadoVotacao, mesAtual } from '../utils/votacoes'
import type { FiltrosProposicoes, Pagina } from '../types/legislativo'
import '../styles/Legislativo.css'
import '../styles/Inicio.css'

const atalhos = [
  { titulo: 'Parlamentares', path: '/parlamentares', icon: Users },
  { titulo: 'Despesas públicas', path: '/despesas', icon: Wallet },
  { titulo: 'Comparador', path: '/comparador', icon: ChartNoAxesColumn }
]

function TituloSecao({ titulo, path }: { titulo: string; path: string }) {
  return (
    <div className="inicio-titulo">
      <h2>{titulo}</h2>
      <Link to={path}>Ver todos <ArrowRight size={16} /></Link>
    </div>
  )
}

function Resultados<T>({ consulta, renderizar }: {
  consulta: {
    data?: Pagina<T>
    isPending: boolean
    isError: boolean
    isFetching: boolean
    refetch: () => unknown
  }
  renderizar: (item: T) => ReactNode
}) {
  if (consulta.isPending)
    return <p role="status">Carregando informações...</p>

  if (consulta.isError || !consulta.data)
    return (
      <div className="legislativo-estado" role="alert">
        <p>Não foi possível carregar os dados.</p>
        <button onClick={() => consulta.refetch()}>Tentar novamente</button>
      </div>
    )

  return (
    <div aria-busy={consulta.isFetching}>
      {consulta.isFetching && <small role="status">Atualizando resultados...</small>}

      {consulta.data.dados.length ? (
        <div className="legislativo-grid">
          {consulta.data.dados.map(renderizar)}
        </div>
      ) : <p>Nenhum registro encontrado.</p>}
    </div>
  )
}

export default function InicioPage() {
  const { leis } = useLeisPublicadas()

  const leisRecentes = [...leis]
    .sort((a, b) => b.dataPublicacao.localeCompare(a.dataPublicacao))
    .slice(0, 4)

  const [filtros, setFiltros] = useState<FiltrosProposicoes>({
    siglaTipo: 'PL', itens: 4
  })

  const mes = mesAtual()
  const dia = String(new Date().getDate()).padStart(2, '0')
  const hoje = `${mes}-${dia}`

  const temas = useTemas()
  const projetos = useProposicoes(filtros)
  const votacoes = useVotacoes({
    dataInicio: `${mes}-01`, dataFim: hoje, itens: 4
  })

  const indicadores = [
    { titulo: 'Leis cadastradas', valor: leis.length, icon: Scale },
    {
      titulo: 'Projetos exibidos',
      valor: projetos.isError || projetos.isPlaceholderData
        ? '—' : projetos.data?.dados.length ?? '—',
      icon: FileText
    },
    {
      titulo: 'Votações exibidas',
      valor: votacoes.isError || votacoes.isPlaceholderData
        ? '—' : votacoes.data?.dados.length ?? '—',
      icon: Vote
    }
  ]

  return (
    <>
      <Header title="Visão geral legislativa"
        description="Acompanhe leis, projetos e decisões legislativas." />

      <main className="page-content inicio">
        <section className="inicio-banner">
          <div>
            <span>TRANSPARÊNCIA E CIDADANIA</span>
            <h2>Entenda as decisões que transformam o Brasil</h2>
            <p>
              Consulte informações legislativas, acompanhe seus representantes
              e conheça as decisões que afetam a sociedade.
            </p>
            <Link to="/leis">
              Explorar legislação <ArrowRight size={18} />
            </Link>
          </div>
          <Landmark size={120} aria-hidden="true" />
        </section>

        <div className="inicio-indicadores">
          {indicadores.map(({ titulo, valor, icon: Icon }) => (
            <article key={titulo}>
              <Icon size={25} />
              <span>{titulo}</span>
              <strong>{valor}</strong>
            </article>
          ))}
        </div>

        <small className="inicio-nota">
          Os indicadores representam a base local e os resultados exibidos,
          não a totalidade da atividade legislativa.
        </small>

        <section className="inicio-secao">
          <TituloSecao titulo="Leis publicadas" path="/leis" />

          <div className="legislativo-grid">
            {leisRecentes.map(lei => (
              <article key={lei.id} className="legislativo-card">
                <div className="legislativo-card-topo">
                  <span><Scale size={16} /> Publicada</span>
                  <small>{formatarData(lei.dataPublicacao)}</small>
                </div>

                <small>{identificarLei(lei)}</small>
                <h2>{lei.titulo}</h2>
                <p>{lei.resumo}</p>

                <div className="legislativo-tags">
                  <span>{lei.tema}</span>
                </div>

                <Link to={`/leis/${lei.id}`}>
                  Ver detalhes <ArrowRight size={17} />
                </Link>
              </article>
            ))}
          </div>

          {!leisRecentes.length && <p>Nenhuma lei cadastrada.</p>}
          <small className="inicio-nota">
            Seleção de normas da base local, ordenada pela publicação.
          </small>
        </section>

        <section className="inicio-secao">
          <TituloSecao titulo="Explore os projetos de lei" path="/projetos" />

          <form className="legislativo-filtros inicio-filtros"
            onSubmit={e => {
              e.preventDefault()
              const dados = new FormData(e.currentTarget)

              setFiltros({
                siglaTipo: 'PL',
                keywords: String(dados.get('busca') ?? '').trim() || undefined,
                codTema: Number(dados.get('tema')) || undefined,
                itens: 4
              })
            }}>
            <label>
              Palavra-chave
              <input name="busca" placeholder="Ex.: educação, saúde, segurança..." />
            </label>

            <label>
              Tema
              <select name="tema" disabled={!temas.data?.length}>
                <option value="">Todos os temas</option>
                {temas.data?.map(tema => (
                  <option key={tema.cod} value={tema.cod}>
                    {tema.nome || tema.descricao || tema.sigla || tema.cod}
                  </option>
                ))}
              </select>
            </label>

            <button type="submit">
              <Search size={18} /> Pesquisar
            </button>
          </form>

          {temas.isError && (
            <div className="legislativo-estado" role="alert">
              <p>Não foi possível carregar os temas.</p>
              <button onClick={() => temas.refetch()}>Tentar novamente</button>
            </div>
          )}

          <Resultados consulta={projetos} renderizar={projeto => (
            <article key={projeto.id} className="legislativo-card">
              <div className="legislativo-card-topo">
                <span><FileText size={16} /> {projeto.siglaTipo}</span>
                <small>{projeto.ano}</small>
              </div>

              <h2>{projeto.siglaTipo} {projeto.numero}/{projeto.ano}</h2>
              <p>{projeto.ementa || 'Ementa não disponibilizada.'}</p>

              <Link to={`/projetos/${projeto.id}`}>
                Acompanhar projeto <ArrowRight size={17} />
              </Link>
            </article>
          )} />

          <small className="inicio-nota">
            Projetos de lei ordenados por identificador decrescente.
            Consulte os detalhes para verificar a situação legislativa.
          </small>
        </section>

        <section className="inicio-secao">
          <TituloSecao titulo="Votações do mês" path="/votacoes" />

          <Resultados consulta={votacoes} renderizar={votacao => (
            <article key={votacao.id} className="legislativo-card">
              <div className="legislativo-card-topo">
                <span><Vote size={16} /> {votacao.siglaOrgao || 'Câmara'}</span>
                <small>{votacao.data
                  ? formatarData(votacao.data.slice(0, 10))
                  : 'Data não informada'}</small>
              </div>

              <h2>{resultadoVotacao(votacao.aprovacao)}</h2>
              <p>{votacao.descricao || 'Descrição não disponibilizada.'}</p>

              <Link to={`/votacoes/${encodeURIComponent(votacao.id)}`}>
                Consultar votação <ArrowRight size={17} />
              </Link>
            </article>
          )} />

          <small className="inicio-nota">
            Período: {formatarData(`${mes}-01`)} a {formatarData(hoje)}.
            A aprovação refere-se ao objeto específico da votação.
          </small>
        </section>

        <section className="inicio-secao">
          <h2>Transparência pública</h2>

          <div className="inicio-atalhos">
            {atalhos.map(({ titulo, path, icon: Icon }) => (
              <Link key={path} to={path}>
                <Icon size={26} />
                <strong>{titulo}</strong>
                <ArrowRight size={18} />
              </Link>
            ))}
          </div>
        </section>

        <footer className="legislativo-nota">
          <p>
            Brasil Transparente é um projeto independente de informação
            e transparência pública, sem vinculação partidária.
          </p>
          <a href="https://dadosabertos.camara.leg.br/"
            target="_blank" rel="noreferrer">
            Fonte: Dados Abertos da Câmara dos Deputados
          </a>
          <a href="https://www.camara.leg.br/legislacao/"
            target="_blank" rel="noreferrer">
            Fonte: Legislação da Câmara dos Deputados
          </a>
        </footer>
      </main>
    </>
  )
}