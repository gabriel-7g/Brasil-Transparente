import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  Vote, ChevronRight, ArrowUpRight, Users, ChevronDown,
  CalendarDays, Landmark, Info, FilterX
} from 'lucide-react'
import {
  useVotacoesProposicao, useVotos
} from '../../hooks/useLegislativo'
import {
  formatarData, resultadoVotacao, classeVoto, normalizar
} from '../../utils/votacoes'
import {
  orientacaoPartido, orientacaoParlamentar
} from '../../data/orientacaoPolitica'
import {
  EtiquetaOrientacao, FiltroOrientacao
} from '../OrientacaoPolitica/OrientacaoPolitica'
import '../../styles/Legislativo.css'
import '../../styles/Votacoes.css'

function extrairPlacar(descricao: string) {
  const texto = normalizar(descricao)

  const extrair = (campo: string) => {
    const valor = texto.match(new RegExp(`\\b${campo}\\s*:\\s*(\\d+)`))
    return valor ? Number(valor[1]) : null
  }

  return {
    sim: extrair('sim'),
    nao: extrair('nao'),
    abstencao: extrair('abstenc(?:ao|oes)'),
    total: extrair('total')
  }
}

function PlacarOficial({ descricao }: { descricao: string }) {
  const { sim, nao, abstencao, total } = extrairPlacar(descricao)

  const itens = [
    { titulo: 'Sim', valor: sim, classe: 'voto-sim' },
    { titulo: 'Não', valor: nao, classe: 'voto-nao' },
    { titulo: 'Abstenções', valor: abstencao, classe: 'voto-outros' },
    { titulo: 'Total', valor: total, classe: 'voto-total' }
  ]

  if (itens.every(item => item.valor === null)) return null

  const soma = (sim ?? 0) + (nao ?? 0) + (abstencao ?? 0)

  return (
    <div className="votacao-placar">
      <small>Placar informado na descrição oficial</small>

      <div className="votacoes-indicadores">
        {itens.map(item => (
          <article key={item.titulo} className={item.classe}>
            <span>{item.titulo}</span>
            <strong>{item.valor ?? '—'}</strong>
          </article>
        ))}
      </div>

      {total !== null && total > 0 && soma === total && (
        <>
          <div className="votacoes-barra" aria-hidden="true">
            {itens.slice(0, 3).map(item => (
              <div key={item.titulo} className={item.classe}
                style={{ width: `${(item.valor ?? 0) / total * 100}%` }} />
            ))}
          </div>

          <div className="votacao-percentuais">
            {itens.slice(0, 3)
              .filter(item => item.valor !== null)
              .map(item => (
                <span key={item.titulo}>
                  {item.titulo}: {((item.valor ?? 0) / total * 100)
                    .toFixed(1).replace('.', ',')}%
                </span>
              ))}
          </div>
        </>
      )}

      <small>
        Os números referem-se exclusivamente a esta deliberação.
        O símbolo — indica valor não informado.
      </small>
    </div>
  )
}

function VotosIndividuais({ id }: { id: string }) {
  const consulta = useVotos(id)
  const [busca, setBusca] = useState('')
  const [voto, setVoto] = useState('')
  const [partido, setPartido] = useState('')
  const [uf, setUf] = useState('')
  const [ideologia, setIdeologia] = useState('')
  const [pessoal, setPessoal] = useState('')

  const registros = Array.isArray(consulta.data) ? consulta.data : []
  const contagem = new Map<string, number>()

  for (const item of registros) {
    const tipo = item.tipoVoto?.trim() || 'Não informado'
    contagem.set(tipo, (contagem.get(tipo) ?? 0) + 1)
  }

  const partidos = [...new Set(registros.map(
    v => v.deputado_?.siglaPartido || 'Não informado'
  ))].sort()

  const estados = [...new Set(registros.map(
    v => v.deputado_?.siglaUf || 'Não informado'
  ))].sort()

  const filtrados = registros.filter(v =>
    normalizar(v.deputado_?.nome || '')
      .includes(normalizar(busca.trim())) &&
    (!voto || (v.tipoVoto?.trim() || 'Não informado') === voto) &&
    (!partido || (v.deputado_?.siglaPartido || 'Não informado') === partido) &&
    (!uf || (v.deputado_?.siglaUf || 'Não informado') === uf) &&
    (!ideologia ||
      orientacaoPartido(v.deputado_?.siglaPartido) === ideologia) &&
    (!pessoal ||
      orientacaoParlamentar('camara', v.deputado_?.id ?? '') === pessoal)
  ).sort((a, b) =>
    (a.deputado_?.nome || '').localeCompare(
      b.deputado_?.nome || '', 'pt-BR'
    )
  )

  function limpar() {
    setBusca('')
    setVoto('')
    setPartido('')
    setUf('')
    setIdeologia('')
    setPessoal('')
  }

  if (consulta.isPending)
    return <p role="status">Carregando votos individuais...</p>

  if (consulta.isError || !Array.isArray(consulta.data))
    return (
      <div className="legislativo-estado" role="alert">
        <p>Não foi possível carregar os votos individuais.</p>
        <button onClick={() => consulta.refetch()}>
          Tentar novamente
        </button>
      </div>
    )

  if (!registros.length)
    return (
      <div className="votacoes-aviso">
        <Info size={20} />
        <p>
          Esta votação não possui registros individuais disponibilizados.
          O resultado coletivo pode existir mesmo sem a identificação
          de como cada parlamentar votou.
        </p>
      </div>
    )

  return (
    <div className="votacoes-individuais">
      <h3><Users size={20} /> Como cada parlamentar votou</h3>

      <p>
        Consulte os votos nominais registrados pela Câmara.
        Utilize os filtros para identificar os parlamentares.
      </p>

      <div className="votacoes-indicadores">
        {[...contagem].map(([tipo, quantidade]) => (
          <article key={tipo} className={classeVoto(tipo)}>
            <span>{tipo}</span>
            <strong>{quantidade}</strong>
          </article>
        ))}
      </div>

      <small>
        {registros.length} registros individuais recebidos.
        Esta contagem pode não representar o placar oficial completo.
      </small>

      <div className="legislativo-filtros votacoes-individuais-filtros">
        <label>
          Parlamentar
          <input value={busca} placeholder="Pesquisar nome..."
            onChange={e => setBusca(e.target.value)} />
        </label>

        <label>
          Voto registrado
          <select value={voto} onChange={e => setVoto(e.target.value)}>
            <option value="">Todos os votos</option>
            {[...contagem.keys()].map(v => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>

        <label>
          Partido
          <select value={partido}
            onChange={e => setPartido(e.target.value)}>
            <option value="">Todos os partidos</option>
            {partidos.map(p => <option key={p}>{p}</option>)}
          </select>
        </label>

        <label>
          Estado
          <select value={uf} onChange={e => setUf(e.target.value)}>
            <option value="">Todos os estados</option>
            {estados.map(e => <option key={e}>{e}</option>)}
          </select>
        </label>

        <FiltroOrientacao
          titulo="Orientação partidária"
          valor={ideologia}
          alterar={setIdeologia}
        />

        <FiltroOrientacao
          titulo="Posição pessoal declarada"
          valor={pessoal}
          alterar={setPessoal}
        />

        <button type="button" onClick={limpar}>
          <FilterX size={17} /> Limpar filtros
        </button>
      </div>

      <div className="votacoes-contador" aria-live="polite">
        <Users size={17} />
        {filtrados.length} de {registros.length} registros encontrados
      </div>

      <div className="votacoes-scroll">
        <table className="votacoes-tabela">
          <thead>
            <tr>
              <th>Parlamentar</th>
              <th>Partido</th>
              <th>UF</th>
              <th>Orientação partidária</th>
              <th>Posição pessoal</th>
              <th>Voto</th>
            </tr>
          </thead>

          <tbody>
            {filtrados.map((v, i) => {
              const d = v.deputado_
              const tipo = v.tipoVoto?.trim() || 'Não informado'

              return (
                <tr key={`${d?.id}-${i}`}>
                  <td>
                    <div className="votacoes-parlamentar">
                      {d?.urlFoto && (
                        <img src={d.urlFoto} alt="" loading="lazy" />
                      )}

                      {d?.id ? (
                        <Link to={`/parlamentares/${d.id}`}>
                          {d.nome || 'Consultar perfil'}
                        </Link>
                      ) : 'Não identificado'}
                    </div>
                  </td>

                  <td>{d?.siglaPartido || '—'}</td>
                  <td>{d?.siglaUf || '—'}</td>

                  <td>
                    <EtiquetaOrientacao
                      valor={orientacaoPartido(d?.siglaPartido)}
                    />
                  </td>

                  <td>
                    <EtiquetaOrientacao
                      valor={orientacaoParlamentar('camara', d?.id ?? '')}
                    />
                  </td>

                  <td>
                    <span className={`votacoes-tag ${classeVoto(tipo)}`}>
                      {tipo}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {!filtrados.length && <p>Nenhum registro encontrado.</p>}

      <small>
        Orientação partidária: referência INESC 2024.
        Posição pessoal: declarações públicas cadastradas.
        As classificações não são necessariamente
        contemporâneas à votação.
      </small>
    </div>
  )
}

export default function VotacoesRelacionadas({ id }: { id: number }) {
  const [limite, setLimite] = useState(10)
  const [selecionada, setSelecionada] = useState('')
  const consulta = useVotacoesProposicao(id)

  const votacoes = useMemo(() => {
    if (!Array.isArray(consulta.data)) return []

    return [...new Map(consulta.data
      .filter(item => typeof item.id === 'string' && item.id)
      .map(item => [item.id, item])).values()]
      .sort((a, b) =>
        (b.data ?? '').localeCompare(a.data ?? '') ||
        (b.dataHoraRegistro ?? '').localeCompare(a.dataHoraRegistro ?? '')
      )
  }, [consulta.data])

  return (
    <section className="legislativo-painel votacoes-secao">
      <h2 className="votacoes-titulo">
        <Vote size={24} /> Votações relacionadas
      </h2>

      <p>
        Acompanhe as deliberações relacionadas à matéria,
        consulte os resultados oficiais e descubra
        como cada parlamentar votou.
      </p>

      {consulta.isPending ? (
        <p role="status">Carregando votações...</p>
      ) : consulta.isError || !Array.isArray(consulta.data) ? (
        <div className="legislativo-estado" role="alert">
          <p>Não foi possível carregar as votações.</p>
          <button onClick={() => consulta.refetch()}>
            Tentar novamente
          </button>
        </div>
      ) : !votacoes.length ? (
        <div className="votacoes-aviso">
          <Info size={22} />
          <div>
            <strong>Nenhuma votação relacionada disponível</strong>
            <p>
              A API da Câmara não retornou registros para esta matéria.
              Isso não comprova que ela nunca tenha sido votada.
            </p>
          </div>
        </div>
      ) : (
        <>
          <div className="votacoes-resumo">
            <div>
              <small>Votações relacionadas recebidas</small>
              <strong>{votacoes.length}</strong>
              <span>Deliberações da Câmara dos Deputados</span>
            </div>
            <Vote size={38} />
          </div>

          <div className="votacoes-aviso">
            <Info size={22} />
            <p>
              Uma matéria pode receber várias votações durante sua
              tramitação. Os votos Sim e Não referem-se ao objeto
              específico de cada deliberação, não necessariamente
              à aprovação definitiva da lei.
            </p>
          </div>

          <small>
            Exibindo {Math.min(limite, votacoes.length)}
            {' '}de {votacoes.length} votações
          </small>

          <div className="votacoes-relacionadas">
            {votacoes.slice(0, limite).map((v, i) => {
              const descricao = v.descricao?.trim() || ''
              const titulo = descricao
                .split(/\b(?:Sim|Não|Abstenção|Abstenções|Total)\s*:/i)[0]
                .trim().replace(/[.;]\s*$/, '')

              const aberta = selecionada === v.id

              return (
                <article key={v.id} className="votacao-card">
                  <div className="votacoes-relacionadas-topo">
                    <span className="votacao-numero">
                      Votação {i + 1}
                    </span>

                    <small>
                      <CalendarDays size={15} />
                      {formatarData(v.data)}
                    </small>

                    <small>
                      <Landmark size={15} />
                      {v.siglaOrgao === 'PLEN'
                        ? 'Plenário' : v.siglaOrgao || 'Órgão não informado'}
                    </small>
                  </div>

                  <h3 className="votacao-resultado-titulo">
                    {titulo ||
                      (v.aprovacao === 1 || v.aprovacao === 0
                        ? resultadoVotacao(v.aprovacao)
                        : 'Resultado não informado')}
                  </h3>

                  <PlacarOficial descricao={descricao} />

                  {descricao && (
                    <details className="votacao-descricao">
                      <summary>Consultar descrição oficial completa</summary>
                      <p>{descricao}</p>
                    </details>
                  )}

                  <div className="votacao-acoes">
                    <button type="button" className="votacao-botao"
                      aria-expanded={aberta}
                      onClick={() => setSelecionada(aberta ? '' : v.id)}>
                      <Users size={18} />
                      {aberta ? 'Ocultar votos' : 'Mostrar quem votou'}
                      <ChevronDown size={16}
                        className={aberta ? 'votacao-seta-aberta' : ''} />
                    </button>

                    <Link className="votacao-botao-secundario"
                      to={`/votacoes/${encodeURIComponent(v.id)}`}>
                      Detalhes da votação <ChevronRight size={17} />
                    </Link>
                  </div>

                  {aberta && <VotosIndividuais key={v.id} id={v.id} />}
                </article>
              )
            })}
          </div>

          {limite < votacoes.length && (
            <button type="button" className="votacoes-mais"
              onClick={() => setLimite(n => n + 10)}>
              Exibir mais votações <ChevronDown size={18} />
            </button>
          )}
        </>
      )}

      <footer className="legislativo-nota">
        <p>
          Nem todas as votações possuem registros individuais.
          A ausência de um voto não comprova ausência do parlamentar.
        </p>

        <a href={`https://dadosabertos.camara.leg.br/api/v2/proposicoes/${id}/votacoes`}
          target="_blank" rel="noreferrer">
          Consultar registros oficiais <ArrowUpRight size={15} />
        </a>
      </footer>
    </section>
  )
}