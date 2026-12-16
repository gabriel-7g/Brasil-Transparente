import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight, FileText } from 'lucide-react'
import VotacoesRelacionadas from '../components/VotacoesRelacionadas/VotacoesRelacionadas'
import Header from '../components/Header/Header'
import {
  useProposicao, useAutores, useTemasProposicao, useTramitacoes
} from '../hooks/useLegislativo'
import '../styles/Legislativo.css'

function formatarData(data?: string | null) {
  const partes = data?.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return partes
    ? `${partes[3]}/${partes[2]}/${partes[1]}`
    : 'Não informada'
}

function formatarInformacao(valor?: string | null) {
  const texto = valor?.trim()
  return texto && texto !== '.' && texto !== '-'
    ? texto : 'Não informado'
}

function linkValido(url?: string | null) {
  return url && /^https?:\/\//i.test(url) ? url : undefined
}

function SecaoLista<T>({ titulo, consulta, renderizar }: {
  titulo: string
  consulta: {
    data?: T[]
    isPending: boolean
    isError: boolean
    refetch: () => unknown
  }
  renderizar: (dados: T[]) => ReactNode
}) {
  return (
    <section className="legislativo-painel">
      <h2>{titulo}</h2>

      {consulta.isPending ? <p role="status">Carregando...</p>
        : consulta.isError || !Array.isArray(consulta.data) ? (
          <div className="legislativo-estado" role="alert">
            <p>Não foi possível carregar estas informações.</p>
            <button onClick={() => consulta.refetch()}>
              Tentar novamente
            </button>
          </div>
        ) : consulta.data.length
          ? renderizar(consulta.data)
          : <p>Nenhum registro disponibilizado.</p>}
    </section>
  )
}

export default function ProjetoDetalhesPage() {
  const { id } = useParams()
  const numero = Number(id)
  const valido = Number.isSafeInteger(numero) && numero > 0
  const codigo = valido ? numero : 0

  const consulta = useProposicao(codigo)
  const autores = useAutores(codigo)
  const temas = useTemasProposicao(codigo)
  const tramitacoes = useTramitacoes(codigo)

  const projeto = consulta.data
  const status = projeto?.statusProposicao
  const texto = linkValido(projeto?.urlInteiroTeor)
  const ficha = `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${codigo}`

  const informacoes = [
    ['Situação legislativa', status?.descricaoSituacao],
    ['Data de apresentação', formatarData(projeto?.dataApresentacao)],
    ['Regime de tramitação', status?.regime],
    ['Órgão do último registro', status?.siglaOrgao],
    ['Última movimentação registrada', formatarData(status?.dataHora)],
    ['Tipo de proposição', projeto?.descricaoTipo || projeto?.siglaTipo]
  ]

  return (
    <>
      <Header
        title={projeto
          ? `${projeto.siglaTipo} ${projeto.numero}/${projeto.ano}`
          : 'Detalhes da proposição'}
        description="Acompanhe as informações oficiais e a tramitação legislativa."
      />

      <main className="page-content">
        <Link className="legislativo-voltar" to="/projetos">
          <ArrowLeft size={18} /> Voltar aos projetos
        </Link>

        {!valido ? (
          <p role="alert">Identificador de proposição inválido.</p>
        ) : consulta.isPending ? (
          <p role="status">Carregando proposição...</p>
        ) : consulta.isError || !projeto ? (
          <div className="legislativo-estado" role="alert">
            <p>Não foi possível carregar a proposição.</p>
            <button onClick={() => consulta.refetch()}>
              Tentar novamente
            </button>
          </div>
        ) : (
          <>
            <section className="legislativo-painel">
              <h2>Ementa oficial</h2>
              <p>{projeto.ementa || 'Ementa não disponibilizada.'}</p>

              {projeto.ementaDetalhada &&
                projeto.ementaDetalhada !== projeto.ementa && (
                  <p>{projeto.ementaDetalhada}</p>
              )}

              <div className="legislativo-informacoes">
                {informacoes.map(([titulo, valor]) => (
                  <article key={titulo}>
                    <small>{titulo}</small>
                    <strong>{formatarInformacao(valor)}</strong>
                  </article>
                ))}
              </div>

              {status?.despacho && (
                <>
                  <h3>Último despacho registrado</h3>
                  <p>{status.despacho}</p>
                </>
              )}

              <div className="legislativo-acoes">
                {texto && (
                  <a href={texto} target="_blank" rel="noreferrer">
                    <FileText size={18} /> Consultar texto integral
                  </a>
                )}

                <a href={ficha} target="_blank" rel="noreferrer">
                  Ficha oficial da Câmara <ArrowUpRight size={18} />
                </a>
              </div>
            </section>

            <div className="legislativo-grid">
              <SecaoLista titulo="Autores" consulta={autores}
                renderizar={dados => (
                  <ul className="legislativo-autores">
                    {dados.map((autor, i) => {
                      const deputado = autor.uri?.match(
                        /^https?:\/\/dadosabertos\.camara\.leg\.br\/api\/v2\/deputados\/(\d+)\/?$/
                      )?.[1]

                      return (
                        <li key={`${autor.uri}-${autor.nome}-${i}`}>
                          {deputado ? (
                            <Link to={`/parlamentares/${deputado}`}>
                              {autor.nome}
                            </Link>
                          ) : (
                            <strong>{autor.nome || 'Não informado'}</strong>
                          )}

                          {autor.tipo && <small>{autor.tipo}</small>}
                        </li>
                      )
                    })}
                  </ul>
                )}
              />

              <SecaoLista titulo="Temas relacionados" consulta={temas}
                renderizar={dados => (
                  <div className="legislativo-tags">
                    {dados.map((tema, i) => (
                      <span key={`${tema.codTema}-${i}`}>{tema.tema}</span>
                    ))}
                  </div>
                )}
              />
            </div>

            <VotacoesRelacionadas key={codigo} id={codigo} />

            <SecaoLista titulo="Histórico de tramitação" consulta={tramitacoes}
              renderizar={dados => (
                <ol className="legislativo-timeline">
                  {[...dados].sort((a, b) =>
                    (b.dataHora ?? '').localeCompare(a.dataHora ?? '') ||
                    (b.sequencia ?? 0) - (a.sequencia ?? 0)
                  ).map((item, i) => (
                    <li key={`${item.sequencia}-${item.dataHora}-${i}`}>
                      <small>
                        {formatarData(item.dataHora)}
                        {item.siglaOrgao && ` • ${item.siglaOrgao}`}
                      </small>

                      <h3>
                        {item.descricaoTramitacao ||
                          item.descricaoSituacao ||
                          'Movimentação legislativa'}
                      </h3>

                      {item.despacho && <p>{item.despacho}</p>}

                      {linkValido(item.url) && (
                        <a href={linkValido(item.url)}
                          target="_blank" rel="noreferrer">
                          Documento relacionado <ArrowUpRight size={15} />
                        </a>
                      )}
                    </li>
                  ))}
                </ol>
              )}
            />

            <footer className="legislativo-nota">
              <p>
                As informações correspondem aos registros disponibilizados
                pela Câmara dos Deputados. A aprovação de uma proposição
                não significa necessariamente sua transformação em lei.
              </p>

              <p>
                A ausência de registros de votação não comprova que
                a proposição nunca tenha sido votada.
                A identificação individual dos votos depende da
                disponibilidade dos registros oficiais.
              </p>

              <a href={ficha} target="_blank" rel="noreferrer">
                Fonte: Câmara dos Deputados
              </a>
            </footer>
          </>
        )}
      </main>
    </>
  )
}