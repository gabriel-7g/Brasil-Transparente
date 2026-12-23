import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import {
  Landmark, Users, Flag, MapPin, Search,
  ExternalLink, ChevronRight, RotateCcw, AlertTriangle,
  RefreshCw, Info
} from 'lucide-react'
import '../styles/Senadores.css'

const API_SENADO = '/senado-api'

type Orientacao = 'Esquerda' | 'Centro' | 'Direita' | 'Não classificado'

type Senador = {
  id: string
  nome: string
  nomeCompleto: string
  partido: string
  uf: string
  foto?: string
  paginaOficial?: string
  email?: string
  mandato: string
  orientacaoPartido: Orientacao
  posicaoPessoal: Orientacao
}

const ORIENTACAO_PARTIDO: Record<string, Orientacao> = {
  PT: 'Esquerda',
  PSOL: 'Esquerda',
  REDE: 'Esquerda',
  PCdoB: 'Esquerda',
  PV: 'Esquerda',
  PSB: 'Esquerda',
  PDT: 'Esquerda',
  MDB: 'Centro',
  PSD: 'Centro',
  UNIÃO: 'Centro',
  UNIAO: 'Centro',
  REPUBLICANOS: 'Centro',
  PODE: 'Centro',
  SOLIDARIEDADE: 'Centro',
  AVANTE: 'Centro',
  PSDB: 'Centro',
  CIDADANIA: 'Centro',
  PL: 'Direita',
  PP: 'Direita',
  NOVO: 'Direita',
  PRD: 'Direita',
  MISSÃO: 'Direita'
}

function orientacaoDoPartido(partido: string): Orientacao {
  const chave = (partido || '').toUpperCase().trim()
  return ORIENTACAO_PARTIDO[chave] || 'Não classificado'
}

function normalizar(txt: string) {
  return (txt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean)
  if (!partes.length) return '?'
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase()
}

async function buscarSenadores(): Promise<Senador[]> {
  const res = await fetch(`${API_SENADO}/senador/lista/atual.json`, {
    headers: { Accept: 'application/json' }
  })
  if (!res.ok) throw new Error('Falha ao consultar Senado')

  const json = await res.json()
  const lista =
    json?.ListaParlamentarEmExercicio?.Parlamentares?.Parlamentar || []

  return lista.map((item: any) => {
    const idData = item?.IdentificacaoParlamentar || {}
    const partido = idData.SiglaPartidoParlamentar || 'S/Partido'
    const mandatoRaw = idData.DescricaoParticipacao || ''
    const mandato = normalizar(mandatoRaw).includes('suplente')
      ? 'Suplente'
      : 'Titular'

    return {
      id: String(idData.CodigoParlamentar || ''),
      nome: idData.NomeParlamentar || 'Sem nome',
      nomeCompleto: idData.NomeCompletoParlamentar || '',
      partido,
      uf: idData.UfParlamentar || '-',
      foto: idData.UrlFotoParlamentar || '',
      paginaOficial: idData.UrlPaginaParlamentar || '',
      email: idData.EmailParlamentar || '',
      mandato,
      orientacaoPartido: orientacaoDoPartido(partido),
      posicaoPessoal: 'Não classificado'
    }
  })
}

export default function SenadoresPage() {
  const [senadores, setSenadores] = useState<Senador[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const [busca, setBusca] = useState('')
  const [partido, setPartido] = useState('Todos')
  const [uf, setUf] = useState('Todos')
  const [orientacao, setOrientacao] = useState('Todos')
  const [posicao, setPosicao] = useState('Todos')
  const [fotosComErro, setFotosComErro] = useState<Record<string, boolean>>({})

  const carregar = async () => {
    setCarregando(true)
    setErro('')
    try {
      const dados = await buscarSenadores()
      setSenadores(dados)
    } catch {
      setErro('Não foi possível consultar o Senado Federal agora.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [])

  const partidos = useMemo(() => {
    const set = new Set(senadores.map(s => s.partido))
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'pt-BR'))
  }, [senadores])

  const ufs = useMemo(() => {
    const set = new Set(senadores.map(s => s.uf))
    return Array.from(set).sort()
  }, [senadores])

  const composicao = useMemo(() => {
    const mapa = new Map<string, number>()
    senadores.forEach(s => {
      mapa.set(s.partido, (mapa.get(s.partido) || 0) + 1)
    })
    const total = senadores.length || 1
    return Array.from(mapa, ([nome, qtd]) => ({
      nome,
      qtd,
      pct: (qtd / total) * 100
    })).sort((a, b) => b.qtd - a.qtd)
  }, [senadores])

  const filtrados = useMemo(() => {
    const termo = normalizar(busca.trim())
    return senadores.filter(s => {
      if (partido !== 'Todos' && s.partido !== partido) return false
      if (uf !== 'Todos' && s.uf !== uf) return false
      if (orientacao !== 'Todos' && s.orientacaoPartido !== orientacao) return false
      if (posicao !== 'Todos' && s.posicaoPessoal !== posicao) return false
      if (!termo) return true
      return (
        normalizar(s.nome).includes(termo) ||
        normalizar(s.nomeCompleto).includes(termo) ||
        normalizar(s.partido).includes(termo) ||
        normalizar(s.uf).includes(termo)
      )
    })
  }, [senadores, busca, partido, uf, orientacao, posicao])

  const limparFiltros = () => {
    setBusca('')
    setPartido('Todos')
    setUf('Todos')
    setOrientacao('Todos')
    setPosicao('Todos')
  }

  const temFiltroAtivo =
    busca || partido !== 'Todos' || uf !== 'Todos' ||
    orientacao !== 'Todos' || posicao !== 'Todos'

  return (
    <main className="sen-page">
      <header className="sen-header">
        <div>
          <h1>Senadores</h1>
          <p>Conheça os representantes em exercício no Senado Federal.</p>
        </div>
        <a
          className="sen-fonte-btn"
          href="https://legis.senado.leg.br/dadosabertos"
          target="_blank"
          rel="noreferrer"
        >
          <Landmark size={16} /> Dados Abertos do Senado Federal
        </a>
      </header>

      {carregando && (
        <p className="sen-loading">
          <RefreshCw size={16} /> Carregando senadores...
        </p>
      )}

      {erro && (
        <div className="sen-aviso-erro" role="alert">
          <AlertTriangle size={18} />
          <span>{erro}</span>
          <button type="button" onClick={carregar}>Tentar novamente</button>
        </div>
      )}

      {!carregando && !erro && (
        <>
          <section className="sen-kpis">
            <article className="sen-kpi">
              <div className="sen-kpi-icone"><Users size={20} /></div>
              <span>Senadores em exercício</span>
              <strong>{senadores.length}</strong>
            </article>

            <article className="sen-kpi">
              <div className="sen-kpi-icone"><Flag size={20} /></div>
              <span>Partidos representados</span>
              <strong>{partidos.length}</strong>
            </article>

            <article className="sen-kpi">
              <div className="sen-kpi-icone"><MapPin size={20} /></div>
              <span>Estados representados</span>
              <strong>{ufs.length}</strong>
            </article>
          </section>

          <section className="sen-bloco">
            <div className="sen-bloco-topo">
              <h2>Composição partidária do Senado</h2>
              <span className="sen-bloco-sub">
                {senadores.length} senadores distribuídos em {partidos.length} partidos
              </span>
            </div>

            <div className="sen-composicao-grid">
              {composicao.map(item => (
                <div key={item.nome} className="sen-composicao-item">
                  <div className="sen-composicao-linha">
                    <strong>{item.nome}</strong>
                    <span>{item.qtd} ({item.pct.toFixed(1).replace('.', ',')}%)</span>
                  </div>
                  <div className="sen-barra">
                    <div
                      className="sen-barra-preenchida"
                      style={{ width: `${Math.max(item.pct, 4)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="sen-filtros">
            <label className="sen-campo sen-campo-busca">
              <span>Pesquisar senador</span>
              <div className="sen-input-wrap">
                <Search size={16} />
                <input
                  type="text"
                  placeholder="Nome do parlamentar..."
                  value={busca}
                  onChange={e => setBusca(e.target.value)}
                />
              </div>
            </label>

            <label className="sen-campo">
              <span>Partido</span>
              <select value={partido} onChange={e => setPartido(e.target.value)}>
                <option value="Todos">Todos os partidos</option>
                {partidos.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </label>

            <label className="sen-campo">
              <span>Estado</span>
              <select value={uf} onChange={e => setUf(e.target.value)}>
                <option value="Todos">Todos os estados</option>
                {ufs.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </label>

            <label className="sen-campo">
              <span>Orientação do partido</span>
              <select value={orientacao} onChange={e => setOrientacao(e.target.value)}>
                <option value="Todos">Todos</option>
                <option value="Esquerda">Esquerda</option>
                <option value="Centro">Centro</option>
                <option value="Direita">Direita</option>
                <option value="Não classificado">Não classificado</option>
              </select>
            </label>

            <label className="sen-campo">
              <span>Posição pessoal</span>
              <select value={posicao} onChange={e => setPosicao(e.target.value)}>
                <option value="Todos">Todos</option>
                <option value="Esquerda">Esquerda</option>
                <option value="Centro">Centro</option>
                <option value="Direita">Direita</option>
                <option value="Não classificado">Não classificado</option>
              </select>
            </label>

            <button
              type="button"
              className="sen-btn-limpar"
              onClick={limparFiltros}
              disabled={!temFiltroAtivo}
            >
              <RotateCcw size={15} /> Limpar filtros
            </button>
          </section>

          <div className="sen-resultado-info">
            <span>
              <strong>{filtrados.length}</strong> de <strong>{senadores.length}</strong> senadores encontrados
            </span>
            <span className="sen-info-dica">
              <Info size={14} /> Clique em “Ver detalhes” para abrir o perfil completo
            </span>
          </div>

          {filtrados.length === 0 ? (
            <div className="sen-vazio">
              <AlertTriangle size={20} />
              <p>Nenhum senador encontrado com esses filtros.</p>
            </div>
          ) : (
            <section className="sen-grid">
              {filtrados.map(s => {
                const semFoto = !s.foto || fotosComErro[s.id]
                return (
                  <article key={s.id} className="sen-card">
                    <div className="sen-foto-wrap">
                      {semFoto ? (
                        <div className="sen-foto-fallback">{iniciais(s.nome)}</div>
                      ) : (
                        <img
                          src={s.foto}
                          alt={s.nome}
                          loading="lazy"
                          onError={() =>
                            setFotosComErro(prev => ({ ...prev, [s.id]: true }))
                          }
                        />
                      )}
                    </div>

                    <h3 className="sen-nome">{s.nome}</h3>

                    <div className="sen-chips">
                      <span className="sen-chip sen-chip-partido">{s.partido}</span>
                      <span className="sen-chip sen-chip-uf">{s.uf}</span>
                    </div>

                    <span className="sen-mandato">{s.mandato}</span>

                    <div className="sen-posicoes">
                      <div className="sen-posicao-linha">
                        <span className="sen-posicao-label">Partido</span>
                        <span className={`sen-posicao-pill ${normalizar(s.orientacaoPartido)}`}>
                          {s.orientacaoPartido}
                        </span>
                      </div>
                      <div className="sen-posicao-linha">
                        <span className="sen-posicao-label">Pessoal</span>
                        <span className={`sen-posicao-pill ${normalizar(s.posicaoPessoal)}`}>
                          {s.posicaoPessoal}
                        </span>
                      </div>
                    </div>

                    <div className="sen-card-acoes">
                      <Link to={`/senadores/${s.id}`} className="sen-btn-detalhes">
                        Ver detalhes <ChevronRight size={15} />
                      </Link>

                      {s.paginaOficial ? (
                        <a
                          href={s.paginaOficial}
                          target="_blank"
                          rel="noreferrer"
                          className="sen-btn-oficial"
                        >
                          Perfil oficial <ExternalLink size={14} />
                        </a>
                      ) : (
                        <span className="sen-btn-oficial desativado">
                          Sem perfil oficial
                        </span>
                      )}
                    </div>
                  </article>
                )
              })}
            </section>
          )}
        </>
      )}
    </main>
  )
}