import { useState, useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import Header from '../components/Header/Header'
import { useVotacao, useVotos } from '../hooks/useLegislativo'
import {
  normalizar, formatarData, resultadoVotacao, classeVoto
} from '../utils/votacoes'
import '../styles/Legislativo.css'
import '../styles/Votacoes.css'

const opcoes = (valores: string[]) =>
  [...new Set(valores.filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR'))

export default function VotacaoDetalhesPage() {
  const { id = '' } = useParams()
  const [busca, setBusca] = useState('')
  const [voto, setVoto] = useState('')
  const [partido, setPartido] = useState('')
  const [uf, setUf] = useState('')

  const consulta = useVotacao(id)
  const consultaVotos = useVotos(id)
  const votacao = consulta.data

  const registros = useMemo(() => {
    if (!Array.isArray(consultaVotos.data)) return []

    return consultaVotos.data.map((item, i) => ({
      chave: i,
      id: item.deputado_?.id,
      nome: item.deputado_?.nome || 'Não identificado',
      partido: item.deputado_?.siglaPartido || 'Não informado',
      uf: item.deputado_?.siglaUf || 'Não informada',
      voto: item.tipoVoto?.trim() || 'Não informado'
    })).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  }, [consultaVotos.data])

  const contagem = useMemo(() => {
    const mapa = new Map<string, number>()

    for (const registro of registros)
      mapa.set(registro.voto, (mapa.get(registro.voto) ?? 0) + 1)

    return [...mapa].sort((a, b) => b[1] - a[1])
  }, [registros])

  const filtrados = registros.filter(item =>
    normalizar(item.nome).includes(normalizar(busca.trim())) &&
    (!voto || item.voto === voto) &&
    (!partido || item.partido === partido) &&
    (!uf || item.uf === uf)
  )

  const filtros = [
    { titulo: 'Voto', valor: voto, alterar: setVoto,
      opcoes: opcoes(registros.map(item => item.voto)) },
    { titulo: 'Partido', valor: partido, alterar: setPartido,
      opcoes: opcoes(registros.map(item => item.partido)) },
    { titulo: 'UF', valor: uf, alterar: setUf,
      opcoes: opcoes(registros.map(item => item.uf)) }
  ]

  const projeto = votacao?.uriProposicaoObjeto?.match(
    /^https?:\/\/dadosabertos\.camara\.leg\.br\/api\/v2\/proposicoes\/(\d+)\/?$/
  )?.[1]

  function limpar() {
    setBusca('')
    setVoto('')
    setPartido('')
    setUf('')
  }

  return (
    <>
      <Header title="Detalhes da votação"
        description="Consulte o resultado oficial e os votos individuais disponibilizados." />

      <main className="page-content">
        <Link className="legislativo-voltar" to="/votacoes">
          <ArrowLeft size={18} /> Voltar às votações
        </Link>

        {!id ? <p role="alert">Identificador inválido.</p>
          : consulta.isPending ? <p role="status">Carregando votação...</p>
          : consulta.isError || !votacao ? (
            <div className="legislativo-estado" role="alert">
              <p>Não foi possível carregar a votação.</p>
              <button onClick={() => consulta.refetch()}>
                Tentar novamente
              </button>
            </div>
          ) : (
            <>
              <section className="legislativo-painel">
                <h2>{resultadoVotacao(votacao.aprovacao)}</h2>
                <p>{votacao.descricao || 'Descrição não disponibilizada.'}</p>

                <div className="legislativo-informacoes">
                  {[
                    ['Data', formatarData(votacao.data)],
                    ['Órgão legislativo', votacao.siglaOrgao],
                    ['Identificador', votacao.id]
                  ].map(([titulo, valor]) => (
                    <article key={titulo}>
                      <small>{titulo}</small>
                      <strong>{valor || 'Não informado'}</strong>
                    </article>
                  ))}
                </div>

                <div className="legislativo-acoes">
                  {projeto && (
                    <Link to={`/projetos/${projeto}`}>
                      Consultar proposição
                    </Link>
                  )}

                  <a href={`https://dadosabertos.camara.leg.br/api/v2/votacoes/${encodeURIComponent(id)}`}
                    target="_blank" rel="noreferrer">
                    Registro oficial <ArrowUpRight size={18} />
                  </a>
                </div>
              </section>

              <section className="legislativo-painel">
                <h2>Votos individuais registrados</h2>

                {consultaVotos.isPending ? <p>Carregando votos...</p>
                  : consultaVotos.isError || !Array.isArray(consultaVotos.data) ? (
                    <div className="legislativo-estado" role="alert">
                      <p>Não foi possível carregar os votos.</p>
                      <button onClick={() => consultaVotos.refetch()}>
                        Tentar novamente
                      </button>
                    </div>
                  ) : !registros.length ? (
                    <p>Nenhum voto individual disponibilizado para esta votação.</p>
                  ) : (
                    <>
                      <div className="votacoes-indicadores">
                        {contagem.map(([tipo, quantidade]) => (
                          <article key={tipo} className={classeVoto(tipo)}>
                            <span>{tipo}</span>
                            <strong>{quantidade}</strong>
                          </article>
                        ))}
                      </div>

                      <div className="votacoes-barra" aria-hidden="true">
                        {contagem.map(([tipo, quantidade]) => (
                          <div key={tipo} className={classeVoto(tipo)}
                            style={{ width: `${quantidade / registros.length * 100}%` }}
                            title={`${tipo}: ${quantidade}`} />
                        ))}
                      </div>

                      <p>
                        Total de registros disponibilizados: {registros.length}.
                        Os números não representam necessariamente o placar completo.
                      </p>

                      <div className="legislativo-filtros votacoes-busca">
                        <label>
                          Parlamentar
                          <input value={busca} placeholder="Pesquisar nome..."
                            onChange={e => setBusca(e.target.value)} />
                        </label>

                        {filtros.map(filtro => (
                          <label key={filtro.titulo}>
                            {filtro.titulo}
                            <select value={filtro.valor}
                              onChange={e => filtro.alterar(e.target.value)}>
                              <option value="">Todos</option>
                              {filtro.opcoes.map(item => (
                                <option key={item}>{item}</option>
                              ))}
                            </select>
                          </label>
                        ))}

                        <button onClick={limpar}>Limpar filtros</button>
                      </div>

                      <small aria-live="polite">
                        {filtrados.length} de {registros.length} registros
                      </small>

                      <div className="votacoes-scroll">
                        <table className="votacoes-tabela">
                          <thead>
                            <tr>
                              <th>Parlamentar</th>
                              <th>Partido</th>
                              <th>UF</th>
                              <th>Voto</th>
                            </tr>
                          </thead>

                          <tbody>
                            {filtrados.map(item => (
                              <tr key={item.chave}>
                                <td>
                                  {item.id ? (
                                    <Link to={`/parlamentares/${item.id}`}>
                                      {item.nome}
                                    </Link>
                                  ) : item.nome}
                                </td>
                                <td>{item.partido}</td>
                                <td>{item.uf}</td>
                                <td>
                                  <span className={`votacoes-tag ${classeVoto(item.voto)}`}>
                                    {item.voto}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {!filtrados.length &&
                        <p>Nenhum registro encontrado para os filtros.</p>}
                    </>
                  )}
              </section>

              <footer className="legislativo-nota">
                <p>
                  A ausência de um registro não comprova ausência na sessão.
                  Votações simbólicas ou secretas podem não disponibilizar
                  todos os votos individuais.
                </p>
                <p>
                  Partido e UF correspondem aos dados fornecidos no registro
                  da votação, não necessariamente à filiação atual.
                </p>
                <a href="https://dadosabertos.camara.leg.br/"
                  target="_blank" rel="noreferrer">
                  Fonte: Dados Abertos da Câmara dos Deputados
                </a>
              </footer>
            </>
          )}
      </main>
    </>
  )
}
