import { useEffect, useMemo, useState } from 'react'
import {
  Search, AlertTriangle, RefreshCw,
  ChevronDown, ChevronUp, CheckCircle2, XCircle,
  Landmark, Users, Info
} from 'lucide-react'
import '../styles/Bolso.css'

const API_CAMARA = 'https://dadosabertos.camara.leg.br/api/v2'
const API_SENADO = '/senado-api'
const ANO_MAX = Math.max(2026, new Date().getFullYear())
const anos = Array.from({ length: ANO_MAX - 2018 + 1 }, (_, i) => ANO_MAX - i)

const PALAVRAS_BOLSO = [
  'imposto', 'tribut', 'combust', 'energia', 'elétric', 'eletric',
  'tarifa', 'orçamento', 'orcamento', 'salário', 'salario', 'mínimo', 'minimo',
  'previdên', 'previden', 'aposentad', 'pensão', 'pensao', 'benefício', 'beneficio',
  'auxílio', 'auxilio', 'taxa', 'contribui', 'reforma tribut', 'icms', 'pis', 'cofins',
  'ipi', 'imposto de renda', 'dólar', 'dolar', 'câmbio', 'cambio', 'inflação', 'inflacao',
  'juros', 'dívida', 'divida', 'petróleo', 'petroleo', 'gás', 'gas', 'saneamento',
  'transporte', 'pedágio', 'pedagio', 'subsídio', 'subsidio', 'isenção', 'isencao',
  'alíquota', 'aliquota', 'crédito', 'credito', 'financ', 'preço', 'preco',
  'cesta básica', 'cesta basica', 'alimento', 'remédio', 'remedio', 'medicamento'
]

type Votacao = {
  id: string
  data: string
  descricao: string
  objeto?: string
  fonte: 'Câmara' | 'Senado'
}

type VotoParlamentar = {
  nome: string
  partido: string
  uf: string
  voto: string
}

type Orientacao = {
  partido: string
  orientacao: string
}

type DetalheVotacao = {
  votos: VotoParlamentar[]
  orientacoes: Orientacao[]
}

const CACHE_TTL_MS = 10 * 60 * 1000
const cacheVotacoes = new Map<number, { ts: number; dados: Votacao[] }>()
const cacheDetalhes = new Map<string, { ts: number; dados: DetalheVotacao }>()

function normalizar(texto: string) {
  return (texto || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function ehDoBolso(v: Votacao) {
  const texto = normalizar(`${v.descricao} ${v.objeto || ''}`)
  return PALAVRAS_BOLSO.some(p => texto.includes(normalizar(p)))
}

function gerarTrimestres(ano: number) {
  return [
    { inicio: `${ano}-01-01`, fim: `${ano}-03-31` },
    { inicio: `${ano}-04-01`, fim: `${ano}-06-30` },
    { inicio: `${ano}-07-01`, fim: `${ano}-09-30` },
    { inicio: `${ano}-10-01`, fim: `${ano}-12-31` }
  ]
}

function explicarOrientacao(o: string) {
  const n = normalizar(o)
  if (n.includes('sim')) return 'A favor (Sim)'
  if (n.includes('nao')) return 'Contra (Não)'
  if (n.includes('liber')) return 'Liberado (cada um vota como quiser)'
  if (n.includes('obstru')) return 'Obstrução (tentar travar a votação)'
  return o
}

async function buscarVotacoesCamara(ano: number): Promise<Votacao[]> {
  const cache = cacheVotacoes.get(ano)
  if (cache && Date.now() - cache.ts < CACHE_TTL_MS) return cache.dados

  const trimestres = gerarTrimestres(ano)
  const listas = await Promise.all(
    trimestres.map(async ({ inicio, fim }) => {
      try {
        const res = await fetch(
          `${API_CAMARA}/votacoes?dataInicio=${inicio}&dataFim=${fim}&itens=100&pagina=1`
        )
        if (!res.ok) return [] as Votacao[]
        const json = await res.json()
        return (json.dados || []).map((v: any) => ({
          id: String(v.id),
          data: v.dataHoraRegistro || v.data || '',
          descricao: v.descricao || `Votação ${v.id}`,
          objeto: v.proposicaoObjeto || '',
          fonte: 'Câmara' as const
        }))
      } catch {
        return [] as Votacao[]
      }
    })
  )

  const todas = listas.flat()
  cacheVotacoes.set(ano, { ts: Date.now(), dados: todas })
  return todas
}

async function buscarVotacoesSenado(ano: number): Promise<Votacao[]> {
  try {
    const res = await fetch(
      `${API_SENADO}/votacao?dataInicio=${ano}-01-01&dataFim=${ano}-12-31`,
      { headers: { Accept: 'application/json' } }
    )
    if (!res.ok) return []
    const json = await res.json()
    const lista = json.Votacoes?.Votacao || json.votacoes || json.dados || []
    return (Array.isArray(lista) ? lista : []).map((v: any) => ({
      id: String(v.codigoSessao || v.CodigoSessao || v.id),
      data: v.dataSessao || v.DataSessao || v.data || '',
      descricao: v.descricaoVotacao || v.DescricaoVotacao || `Votação ${v.codigoSessao}`,
      objeto: v.materia || v.Materia || '',
      fonte: 'Senado' as const
    }))
  } catch {
    return []
  }
}

async function buscarDetalhesCamara(votacaoId: string): Promise<DetalheVotacao> {
  const chave = `Camara-${votacaoId}`
  const cache = cacheDetalhes.get(chave)
  if (cache && Date.now() - cache.ts < CACHE_TTL_MS) return cache.dados

  const [resVotos, resOrient] = await Promise.all([
    fetch(`${API_CAMARA}/votacoes/${votacaoId}/votos`).catch(() => null),
    fetch(`${API_CAMARA}/votacoes/${votacaoId}/orientacoes`).catch(() => null)
  ])

  const votos: VotoParlamentar[] = []
  if (resVotos && resVotos.ok) {
    const json = await resVotos.json().catch(() => ({}))
    ;(json.dados || []).forEach((v: any) => {
      votos.push({
        nome: v.deputado_?.nome || 'Não informado',
        partido: v.deputado_?.siglaPartido || '-',
        uf: v.deputado_?.siglaUf || '-',
        voto: v.voto || 'Não informado'
      })
    })
  }

  const orientacoes: Orientacao[] = []
  if (resOrient && resOrient.ok) {
    const json = await resOrient.json().catch(() => ({}))
    ;(json.dados || []).forEach((o: any) => {
      const partido = o.siglaPartido || o.siglaBancada || 'Bancada'
      if (o.orientacao) {
        orientacoes.push({
          partido,
          orientacao: explicarOrientacao(String(o.orientacao))
        })
      }
    })
  }

  const dados = { votos, orientacoes }
  cacheDetalhes.set(chave, { ts: Date.now(), dados })
  return dados
}

async function buscarDetalhesSenado(codigo: string): Promise<DetalheVotacao> {
  const chave = `Senado-${codigo}`
  const cache = cacheDetalhes.get(chave)
  if (cache && Date.now() - cache.ts < CACHE_TTL_MS) return cache.dados

  try {
    const res = await fetch(`${API_SENADO}/votacao/${codigo}`, {
      headers: { Accept: 'application/json' }
    })
    if (!res.ok) return { votos: [], orientacoes: [] }
    const json = await res.json()
    const lista = json.Votos?.Voto || json.votos || json.dados || []
    const votos: VotoParlamentar[] = (Array.isArray(lista) ? lista : []).map((v: any) => ({
      nome: v.nomeParlamentar || v.NomeParlamentar || v.nome || 'Não informado',
      partido: v.partido || v.Partido || '-',
      uf: v.uf || v.UF || '-',
      voto: v.voto || v.Voto || 'Não informado'
    }))
    const dados = { votos, orientacoes: [] }
    cacheDetalhes.set(chave, { ts: Date.now(), dados })
    return dados
  } catch {
    return { votos: [], orientacoes: [] }
  }
}

export default function BolsoPage() {
  const [ano, setAno] = useState(ANO_MAX)
  const [anoUsado, setAnoUsado] = useState(ANO_MAX)
  const [avisoAno, setAvisoAno] = useState('')
  const [votacoes, setVotacoes] = useState<Votacao[]>([])
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')
  const [mostrarTodas, setMostrarTodas] = useState(false)
  const [abertaChave, setAbertaChave] = useState<string | null>(null)
  const [detalhe, setDetalhe] = useState<DetalheVotacao | null>(null)
  const [carregandoDetalhe, setCarregandoDetalhe] = useState(false)
  const [busca, setBusca] = useState('')

  useEffect(() => {
    let ativo = true
    async function carregar() {
      setCarregando(true)
      setErro('')
      setVotacoes([])
      setAbertaChave(null)
      setDetalhe(null)
      setAvisoAno('')
      setMostrarTodas(false)

      try {
        const [camara, senado] = await Promise.all([
          buscarVotacoesCamara(ano),
          buscarVotacoesSenado(ano)
        ])
        let todas = [...camara, ...senado]

        if (todas.length === 0 && ano >= 2026) {
          const anoFallback = ano - 1
          const [camaraF, senadoF] = await Promise.all([
            buscarVotacoesCamara(anoFallback),
            buscarVotacoesSenado(anoFallback)
          ])
          todas = [...camaraF, ...senadoF]
          if (ativo) {
            setAnoUsado(anoFallback)
            setAvisoAno(`Ainda não há votações registradas em ${ano}. Exibindo o ano de ${anoFallback}.`)
          }
        } else if (ativo) {
          setAnoUsado(ano)
        }

        todas.sort((a, b) => (b.data || '').localeCompare(a.data || ''))

        if (ativo) {
          setVotacoes(todas)
          const temDoBolso = todas.some(ehDoBolso)
          if (todas.length > 0 && !temDoBolso) {
            setMostrarTodas(true)
            setAvisoAno(prev =>
              prev || `Nenhuma votação de ${anoUsado} bateu com as palavras do bolso; exibindo todas as votações do ano.`
            )
          }
        }
      } catch {
        if (ativo) setErro('Não foi possível carregar as votações agora.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => { ativo = false }
  }, [ano])

  const votacoesFiltradas = useMemo(() => {
    const base = mostrarTodas ? votacoes : votacoes.filter(ehDoBolso)
    const termo = normalizar(busca.trim())
    if (!termo) return base
    return base.filter(v => normalizar(`${v.descricao} ${v.objeto || ''}`).includes(termo))
  }, [votacoes, mostrarTodas, busca])

  const abrirVotacao = async (v: Votacao) => {
    const chave = `${v.fonte}-${v.id}`
    if (abertaChave === chave) {
      setAbertaChave(null)
      setDetalhe(null)
      return
    }
    setAbertaChave(chave)
    setDetalhe(null)
    setCarregandoDetalhe(true)
    try {
      const dados = v.fonte === 'Câmara'
        ? await buscarDetalhesCamara(v.id)
        : await buscarDetalhesSenado(v.id)
      setDetalhe(dados)
    } catch {
      setDetalhe({ votos: [], orientacoes: [] })
    } finally {
      setCarregandoDetalhe(false)
    }
  }

  const votos = detalhe?.votos || []
  const orientacoes = detalhe?.orientacoes || []

  const sim = votos.filter(v => normalizar(v.voto) === 'sim').length
  const nao = votos.filter(v => normalizar(v.voto) === 'nao').length
  const outros = votos.length - sim - nao

  return (
    <main className="bolso-page">
      <header className="bolso-header">
        <h1>Decisões que mexem no seu bolso</h1>
        <p>
          Votações de deputados e senadores sobre impostos, combustíveis, energia,
          tarifas e orçamento. Clique em uma votação para ver quem votou a favor,
          quem votou contra e como cada partido orientou.
        </p>
      </header>

      <div className="bolso-filtros">
        <label>
          Ano
          <select value={ano} onChange={e => setAno(Number(e.target.value))}>
            {anos.map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </label>

        <div className="bolso-busca">
          <Search size={16} />
          <input
            type="text"
            placeholder="Filtrar por palavra (ex.: combustível, imposto...)"
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
        </div>

        <label className="bolso-check">
          <input
            type="checkbox"
            checked={mostrarTodas}
            onChange={e => setMostrarTodas(e.target.checked)}
          />
          <span>Mostrar todas as votações do ano</span>
        </label>
      </div>

      <div className="bolso-explicacao">
        <Info size={16} />
        <span>
          <strong>Como ler:</strong> algumas votações são <strong>nominais</strong> (mostram o voto de cada deputado);
          outras são <strong>simbólicas</strong> (só o resultado geral e a orientação dos partidos são registrados).
        </span>
      </div>

      {avisoAno && !carregando && !erro && (
        <div className="bolso-aviso">
          <AlertTriangle size={18} /> {avisoAno}
        </div>
      )}

      {carregando && (
        <p className="bolso-loading">
          <RefreshCw size={16} /> Buscando votações de {ano}...
        </p>
      )}

      {erro && (
        <div className="bolso-aviso">
          <AlertTriangle size={18} /> {erro}
        </div>
      )}

      {!carregando && !erro && votacoesFiltradas.length === 0 && (
        <div className="bolso-aviso">
          <AlertTriangle size={18} />
          Nenhuma votação encontrada com esses filtros em {anoUsado}.
          Tente outro ano, marque “Mostrar todas” ou limpe a busca.
        </div>
      )}

      <div className="bolso-lista">
        {votacoesFiltradas.map(v => {
          const chave = `${v.fonte}-${v.id}`
          const aberta = abertaChave === chave
          return (
            <article key={chave} className="bolso-card">
              <header>
                <div>
                  <span className="bolso-fonte">{v.fonte}</span>
                  {v.objeto && <span className="bolso-objeto">{v.objeto}</span>}
                  <strong>{v.descricao}</strong>
                  <span className="bolso-data">
                    {v.data ? v.data.slice(0, 10).split('-').reverse().join('/') : 'Data não informada'}
                  </span>
                </div>
                <button
                  type="button"
                  className="bolso-btn-abrir"
                  onClick={() => abrirVotacao(v)}
                >
                  {aberta ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  {aberta ? 'Fechar' : 'Ver quem votou'}
                </button>
              </header>

              {aberta && (
                <div className="bolso-detalhe">
                  {carregandoDetalhe ? (
                    <p className="bolso-loading">
                      <RefreshCw size={16} /> Carregando votos e orientações...
                    </p>
                  ) : votos.length === 0 && orientacoes.length === 0 ? (
                    <div className="bolso-aviso-info">
                      <AlertTriangle size={18} />
                      <span>
                        Esta votação foi <strong>simbólica</strong> (sem registro individual de quem votou)
                        ou a API ainda não disponibilizou os dados.
                      </span>
                    </div>
                  ) : (
                    <>
                      {votos.length > 0 ? (
                        <>
                          <div className="bolso-placar">
                            <span className="bolso-placar-sim">
                              <CheckCircle2 size={16} /> Votaram Sim: {sim}
                            </span>
                            <span className="bolso-placar-nao">
                              <XCircle size={16} /> Votaram Não: {nao}
                            </span>
                            <span>Outros: {outros}</span>
                            <span>Total de votos: {votos.length}</span>
                          </div>

                          <div className="bolso-tabela-wrap">
                            <table className="bolso-tabela">
                              <thead>
                                <tr>
                                  <th>Deputado / Senador</th>
                                  <th>Partido</th>
                                  <th>UF</th>
                                  <th>Como votou</th>
                                </tr>
                              </thead>
                              <tbody>
                                {votos.map((p, i) => (
                                  <tr key={`${p.nome}-${i}`}>
                                    <td><strong>{p.nome}</strong></td>
                                    <td>{p.partido}</td>
                                    <td>{p.uf}</td>
                                    <td>
                                      <span className={`bolso-voto voto-${normalizar(p.voto).replace(/\s+/g, '-')}`}>
                                        {p.voto}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </>
                      ) : (
                        <div className="bolso-aviso-info">
                          <AlertTriangle size={18} />
                          <span>
                            Esta votação foi <strong>simbólica</strong>: não há voto individual registrado.
                            Veja abaixo como os partidos orientaram.
                          </span>
                        </div>
                      )}

                      {orientacoes.length > 0 && (
                        <div className="bolso-orientacoes">
                          <h4><Landmark size={16} /> Como os partidos orientaram o voto</h4>
                          <div className="bolso-orientacoes-grid">
                            {orientacoes.map((o, i) => (
                              <div key={`${o.partido}-${i}`} className="bolso-orientacao-item">
                                <span className="bolso-orientacao-partido">
                                  <Users size={14} /> {o.partido}
                                </span>
                                <span className="bolso-orientacao-texto">{o.orientacao}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </article>
          )
        })}
      </div>
    </main>
  )
}