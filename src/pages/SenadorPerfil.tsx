import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft, ArrowUpRight, User, Landmark, Flag, Mail, Phone
} from 'lucide-react'
import Header from '../components/Header/Header'
import {
  useSenadorPerfil, useMandatosSenador, useFiliacoesSenador
} from '../hooks/useSenadorPerfil'
import { comoLista } from '../services/senadorPerfil'
import { formatarData } from '../utils/votacoes'
import '../styles/Legislativo.css'
import '../styles/SenadorPerfil.css'
import AtividadeSenador from '../components/AtividadeSenador/AtividadeSenador'

function Secao<T>({ titulo, consulta, renderizar }: {
  titulo: string
  consulta: {
    data?: T[]
    isPending: boolean
    isError: boolean
    refetch: () => unknown
  }
  renderizar: (item: T, indice: number) => ReactNode
}) {
  return (
    <section className="legislativo-painel">
      <h2>{titulo}</h2>

      {consulta.isPending ? <p role="status">Carregando...</p>
        : consulta.isError ? (
          <div className="legislativo-estado" role="alert">
            <p>Não foi possível carregar as informações.</p>
            <button onClick={() => consulta.refetch()}>
              Tentar novamente
            </button>
          </div>
        ) : consulta.data?.length ? (
          <div className="senador-historico">
            {consulta.data.map(renderizar)}
          </div>
        ) : <p>Nenhum registro disponibilizado.</p>}
    </section>
  )
}

export default function SenadorPerfil() {
  const { id = '' } = useParams()
  const valido = /^\d+$/.test(id)

  const consulta = useSenadorPerfil(id)
  const mandatos = useMandatosSenador(id)
  const filiacoes = useFiliacoesSenador(id)

  const perfil = consulta.data
  const p = perfil?.IdentificacaoParlamentar
  const dados = perfil?.DadosBasicosParlamentar

  const telefones = comoLista(perfil?.Telefones?.Telefone)
    .filter(t => t.NumeroTelefone && t.IndicadorFax === 'Não')

  const oficial = `https://www25.senado.leg.br/web/senadores/senador/-/perfil/${id}`

  const informacoes = [
    ['Nome completo', p?.NomeCompletoParlamentar],
    ['Partido informado', p?.SiglaPartidoParlamentar],
    ['Estado representado', p?.UfParlamentar],
    ['Nascimento', formatarData(dados?.DataNascimento)],
    ['Naturalidade', [dados?.Naturalidade, dados?.UfNaturalidade]
      .filter(Boolean).join(' - ')],
    ['Casa legislativa', 'Senado Federal']
  ]

  return (
    <>
      <Header title={p?.NomeParlamentar || 'Perfil do senador'}
        description="Conheça a trajetória e os registros oficiais do parlamentar." />

      <main className="page-content">
        <Link className="legislativo-voltar" to="/senadores">
          <ArrowLeft size={18} /> Voltar aos senadores
        </Link>

        {!valido ? <p role="alert">Identificador inválido.</p>
          : consulta.isPending ? <p role="status">Carregando perfil...</p>
          : consulta.isError || !p ? (
            <div className="legislativo-estado" role="alert">
              <p>Não foi possível carregar o perfil.</p>
              <button onClick={() => consulta.refetch()}>
                Tentar novamente
              </button>
            </div>
          ) : (
            <>
              <section className="legislativo-painel">
                <div className="senador-cabecalho">
                  <div className="senador-retrato">
                    {p.UrlFotoParlamentar ? (
                      <img src={p.UrlFotoParlamentar.replace(/^http:/, 'https:')}
                        alt={p.NomeParlamentar || 'Senador'} />
                    ) : <User size={48} />}
                  </div>

                  <div className="senador-identidade">
                    <h2>{p.NomeParlamentar}</h2>
                    <p>{p.NomeCompletoParlamentar}</p>

                    <div className="legislativo-tags">
                      <span>{p.SiglaPartidoParlamentar || 'Não informado'}</span>
                      <span>{p.UfParlamentar || 'UF não informada'}</span>
                      <span>Senado Federal</span>
                    </div>

                    <a href={oficial} target="_blank" rel="noreferrer">
                      Perfil oficial <ArrowUpRight size={16} />
                    </a>
                  </div>
                </div>

                <div className="legislativo-informacoes">
                  {informacoes.map(([titulo, valor]) => (
                    <article key={titulo}>
                      <small>{titulo}</small>
                      <strong>{valor || 'Não informado'}</strong>
                    </article>
                  ))}
                </div>
              </section>

              <section className="legislativo-painel">
                <h2>Contato institucional</h2>

                <div className="senador-contatos">
                  <div>
                    <Mail size={20} />
                    <span>{p.EmailParlamentar || 'E-mail não informado'}</span>
                  </div>

                  <div>
                    <Phone size={20} />
                    <span>
                      {telefones.map(t => t.NumeroTelefone).join(' / ') ||
                        'Telefone não informado'}
                    </span>
                  </div>

                  <div>
                    <Landmark size={20} />
                    <span>{dados?.EnderecoParlamentar || 'Gabinete não informado'}</span>
                  </div>
                </div>
              </section>

              <Secao titulo="Histórico de mandatos" consulta={mandatos}
                renderizar={(m, i) => {
                  const inicio = m.PrimeiraLegislaturaDoMandato
                  const fim = m.SegundaLegislaturaDoMandato
                  const exercicios = comoLista(m.Exercicios?.Exercicio)
                  const suplentes = comoLista(m.Suplentes?.Suplente)

                  return (
                    <article key={`${m.CodigoMandato}-${i}`}>
                      <div className="senador-historico-topo">
                        <Landmark size={22} />
                        <strong>{m.DescricaoParticipacao || 'Mandato'}</strong>
                        <span>{m.UfParlamentar}</span>
                      </div>

                      <p>
                        Período previsto: {formatarData(inicio?.DataInicio)}
                        {' a '}
                        {formatarData(fim?.DataFim || inicio?.DataFim)}
                      </p>

                      <small>
                        Legislaturas: {[inicio?.NumeroLegislatura,
                          fim?.NumeroLegislatura].filter(Boolean).join(' e ') ||
                          'Não informadas'}
                      </small>

                      <h3>Períodos de exercício</h3>

                      {exercicios.length ? exercicios.map((e, j) => (
                        <div className="senador-registro" key={`${e.CodigoExercicio}-${j}`}>
                          <strong>
                            {formatarData(e.DataInicio)} — {
                              e.DataFim ? formatarData(e.DataFim) : 'Sem término informado'
                            }
                          </strong>

                          {e.DescricaoCausaAfastamento &&
                            <small>{e.DescricaoCausaAfastamento}</small>}
                        </div>
                      )) : <small>Nenhum período disponibilizado.</small>}

                      <h3>Suplentes registrados</h3>

                      {suplentes.length ? suplentes.map((s, j) => (
                        <div className="senador-registro" key={`${s.CodigoParlamentar}-${j}`}>
                          {s.CodigoParlamentar ? (
                            <Link to={`/senadores/${s.CodigoParlamentar}`}>
                              {s.NomeParlamentar || 'Consultar perfil'}
                            </Link>
                          ) : <strong>{s.NomeParlamentar || 'Não informado'}</strong>}
                          <small>{s.DescricaoParticipacao}</small>
                        </div>
                      )) : <small>Nenhum suplente disponibilizado.</small>}
                    </article>
                  )
                }}
              />

              <Secao titulo="Histórico de filiações partidárias" consulta={filiacoes}
                renderizar={(f, i) => (
                  <article key={`${f.Partido?.SiglaPartido}-${f.DataFiliacao}-${i}`}>
                    <div className="senador-historico-topo">
                      <Flag size={22} />
                      <strong>{f.Partido?.SiglaPartido || 'Não informado'}</strong>
                    </div>

                    <p>{f.Partido?.NomePartido || 'Nome não disponibilizado'}</p>

                    <small>
                      {formatarData(f.DataFiliacao)} — {
                        f.DataDesfiliacao
                          ? formatarData(f.DataDesfiliacao)
                          : 'Sem término informado'
                      }
                    </small>
                  </article>
                )}
              />

                <AtividadeSenador key={id} id={id} />
                
              <footer className="legislativo-nota">
                <p>
                  Os períodos previstos dos mandatos não equivalem
                  necessariamente aos períodos efetivos de exercício.
                </p>
                <p>
                  A ausência de uma data de término não comprova,
                  isoladamente, que o mandato ou a filiação esteja vigente.
                </p>

                <a href={oficial} target="_blank" rel="noreferrer">
                  Fonte: Senado Federal
                </a>

                <a href={`https://legis.senado.leg.br/dadosabertos/senador/${id}/mandatos.json`}
                  target="_blank" rel="noreferrer">
                  Dados oficiais dos mandatos
                </a>

                <a href={`https://legis.senado.leg.br/dadosabertos/senador/${id}/filiacoes.json`}
                  target="_blank" rel="noreferrer">
                  Dados oficiais das filiações
                </a>
              </footer>
            </>
          )}
      </main>
    </>
  )
}
