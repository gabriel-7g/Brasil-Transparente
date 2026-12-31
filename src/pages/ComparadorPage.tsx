import { useEffect, useMemo, useState } from 'react'
import {
  Trophy, ArrowLeftRight, Search, Info,
  AlertTriangle, RefreshCw, Check, User
} from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  CartesianGrid, ResponsiveContainer
} from 'recharts'
import '../styles/Comparador.css'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const ANO_MAX = Math.max(2026, new Date().getFullYear())
const anos = Array.from({ length: ANO_MAX - 2008 + 1 }, (_, i) => ANO_MAX - i)
const mesesAbrev = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

type Deputado = {
  id: number
  nome: string
  siglaPartido?: string
  siglaUf?: string
  atual?: boolean
}

type Despesa = {
  valorLiquido: number
  tipoDespesa?: string
  mes?: number
}

async function buscarPaginasDeputados(params: string, limitePaginas = 30): Promise<Deputado[]> {
  const primeira = await fetch(`https://dadosabertos.camara.leg.br/api/v2/deputados?${params}&itens=100&pagina=1`)
  if (!primeira.ok) return []
  const json = await primeira.json()
  let todos: Deputado[] = json.dados || []

  const linkLast = (json.links || []).find((l: any) => l.rel === 'last')?.href
  const totalPaginas = linkLast
    ? Math.min(limitePaginas, Number(new URL(linkLast, window.location.origin).searchParams.get('pagina')))
    : 1

  if (totalPaginas > 1) {
    const paginas = Array.from({ length: totalPaginas - 1 }, (_, i) => i + 2)
    for (let i = 0; i < paginas.length; i += 8) {
      const bloco = paginas.slice(i, i + 8)
      const respostas = await Promise.all(
        bloco.map(p =>
          fetch(`https://dadosabertos.camara.leg.br/api/v2/deputados?${params}&itens=100&pagina=${p}`)
            .then(r => (r.ok ? r.json() : { dados: [] }))
            .then(j => j.dados || [])
        )
      )
      respostas.forEach(lista => todos.push(...lista))
    }
  }
  return todos
}

async function buscarTodosDeputados(): Promise<Deputado[]> {
  const [todos, atuais] = await Promise.all([
    buscarPaginasDeputados('ordem=ASC&ordenarPor=nome', 35),
    buscarPaginasDeputados('idLegislatura=57&ordem=ASC&ordenarPor=nome', 8)
  ])

  const idsAtuais = new Set(atuais.map(d => d.id))
  const mapa = new Map<number, Deputado>()

  todos.forEach(d => {
    mapa.set(d.id, {
      id: d.id,
      nome: d.nome,
      siglaPartido: d.siglaPartido,
      siglaUf: d.siglaUf,
      atual: idsAtuais.has(d.id)
    })
  })

  return Array.from(mapa.values()).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
}

async function buscarDespesas(id: number, ano: number): Promise<Despesa[]> {
  const primeira = await fetch(`https://dadosabertos.camara.leg.br/api/v2/deputados/${id}/despesas?ano=${ano}&itens=100&pagina=1`)
  if (!primeira.ok) return []
  const json = await primeira.json()
  let todas: Despesa[] = json.dados || []

  const linkLast = (json.links || []).find((l: any) => l.rel === 'last')?.href
  const totalPaginas = linkLast
    ? Number(new URL(linkLast, window.location.origin).searchParams.get('pagina'))
    : 1

  if (totalPaginas > 1) {
    const paginas = Array.from({ length: totalPaginas - 1 }, (_, i) => i + 2)
    for (let i = 0; i < paginas.length; i += 6) {
      const bloco = paginas.slice(i, i + 6)
      const respostas = await Promise.all(
        bloco.map(p =>
          fetch(`https://dadosabertos.camara.leg.br/api/v2/deputados/${id}/despesas?ano=${ano}&itens=100&pagina=${p}`)
            .then(r => (r.ok ? r.json() : { dados: [] }))
            .then(j => j.dados || [])
        )
      )
      respostas.forEach(lista => todas.push(...lista))
    }
  }
  return todas
}

function resumo(despesas: Despesa[]) {
  const pagos = despesas.filter(d => d.valorLiquido > 0).reduce((s, d) => s + d.valorLiquido, 0)
  const devolvidos = Math.abs(
    despesas.filter(d => d.valorLiquido < 0).reduce((s, d) => s + d.valorLiquido, 0)
  )
  return { pagos, devolvidos, liquido: pagos - devolvidos, registros: despesas.length }
}

function textoPartidoUf(d: Deputado) {
  return [d.siglaPartido, d.siglaUf].filter(Boolean).join(' - ') || 'Sem partido/UF'
}

type PickerProps = {
  titulo: string
  classeCor: string
  selecionado: Deputado | null
  outroSelecionadoId?: number
  busca: string
  onBusca: (v: string) => void
  filtro: 'todos' | 'atuais' | 'antigos'
  onFiltro: (f: 'todos' | 'atuais' | 'antigos') => void
  lista: Deputado[]
  carregando: boolean
  onSelecionar: (d: Deputado) => void
  onLimpar: () => void
}

function SeletorDeputado({
  titulo, classeCor, selecionado, outroSelecionadoId,
  busca, onBusca, filtro, onFiltro, lista, carregando,
  onSelecionar, onLimpar
}: PickerProps) {
  const termo = busca.trim().toLowerCase()
  const filtrados = useMemo(() => {
    return lista.filter(d => {
      if (filtro === 'atuais' && !d.atual) return false
      if (filtro === 'antigos' && d.atual) return false
      if (!termo) return true
      const alvo = `${d.nome} ${d.siglaPartido || ''} ${d.siglaUf || ''}`.toLowerCase()
      return alvo.includes(termo)
    })
  }, [lista, filtro, termo])

  const visiveis = filtrados.slice(0, 60)

  return (
    <div className={`comp-picker ${classeCor}`}>
      <div className="comp-picker-header">
        <span className="comp-picker-titulo">{titulo}</span>
        {selecionado && (
          <button type="button" className="comp-btn-trocar" onClick={onLimpar}>
            Trocar
          </button>
        )}
      </div>

      {selecionado ? (
        <div className="comp-selecionado-box">
          <div className="comp-selecionado-icone">
            <Check size={18} />
          </div>
          <div className="comp-selecionado-info">
            <strong>{selecionado.nome}</strong>
            <span>
              {textoPartidoUf(selecionado)} • {selecionado.atual ? 'Deputado atual' : 'Ex-deputado'}
            </span>
          </div>
        </div>
      ) : (
        <>
          <div className="comp-search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Digite o nome do deputado..."
              value={busca}
              onChange={e => onBusca(e.target.value)}
            />
          </div>

          <div className="comp-pills">
            <button
              type="button"
              className={filtro === 'todos' ? 'active' : ''}
              onClick={() => onFiltro('todos')}
            >
              Todos
            </button>
            <button
              type="button"
              className={filtro === 'atuais' ? 'active' : ''}
              onClick={() => onFiltro('atuais')}
            >
              Atuais
            </button>
            <button
              type="button"
              className={filtro === 'antigos' ? 'active' : ''}
              onClick={() => onFiltro('antigos')}
            >
              Ex-deputados
            </button>
          </div>

          <div className="comp-lista-deputados">
            {carregando ? (
              <p className="comp-lista-aviso">
                <RefreshCw size={15} /> Carregando deputados...
              </p>
            ) : visiveis.length === 0 ? (
              <p className="comp-lista-aviso">
                Nenhum deputado encontrado com esse filtro.
              </p>
            ) : (
              visiveis.map(d => {
                const jaNoOutro = outroSelecionadoId === d.id
                return (
                  <button
                    key={d.id}
                    type="button"
                    className={`comp-deputado-item ${jaNoOutro ? 'disabled' : ''}`}
                    onClick={() => !jaNoOutro && onSelecionar(d)}
                    disabled={jaNoOutro}
                    title={jaNoOutro ? 'Já selecionado no outro lado' : 'Clique para escolher'}
                  >
                    <div className="comp-deputado-nome">
                      <User size={15} />
                      <span>{d.nome}</span>
                    </div>
                    <div className="comp-deputado-meta">
                      <span>{textoPartidoUf(d)}</span>
                      <span className={`comp-badge ${d.atual ? 'atual' : 'antigo'}`}>
                        {d.atual ? 'Atual' : 'Ex'}
                      </span>
                    </div>
                  </button>
                )
              })
            )}
          </div>

          {filtrados.length > 60 && (
            <small className="comp-hint">
              Mostrando 60 de {filtrados.length}. Digite o nome para achar mais rápido.
            </small>
          )}
        </>
      )}
    </div>
  )
}

export default function ComparadorPage() {
  const [ano, setAno] = useState(ANO_MAX)
  const [deputados, setDeputados] = useState<Deputado[]>([])
  const [carregandoLista, setCarregandoLista] = useState(true)

  const [buscaA, setBuscaA] = useState('')
  const [buscaB, setBuscaB] = useState('')
  const [filtroA, setFiltroA] = useState<'todos' | 'atuais' | 'antigos'>('todos')
  const [filtroB, setFiltroB] = useState<'todos' | 'atuais' | 'antigos'>('todos')

  const [depA, setDepA] = useState<Deputado | null>(null)
  const [depB, setDepB] = useState<Deputado | null>(null)

  const [comparando, setComparando] = useState(false)
  const [erro, setErro] = useState('')
  const [avisoSelecao, setAvisoSelecao] = useState('')

  const [resultado, setResultado] = useState<{
    depA: Deputado
    depB: Deputado
    despesasA: Despesa[]
    despesasB: Despesa[]
    ano: number
  } | null>(null)

  useEffect(() => {
    setCarregandoLista(true)
    buscarTodosDeputados()
      .then(lista => setDeputados(lista))
      .catch(() => setErro('Não foi possível carregar a lista de deputados.'))
      .finally(() => setCarregandoLista(false))
  }, [])

  const limparResultadoSeMudar = () => {
    if (resultado) setResultado(null)
    if (avisoSelecao) setAvisoSelecao('')
  }

  const trocarDeputados = () => {
    const a = depA
    setDepA(depB)
    setDepB(a)
    setBuscaA(buscaB)
    setBuscaB(buscaA)
    setFiltroA(filtroB)
    setFiltroB(filtroA)
    limparResultadoSeMudar()
  }

  const comparar = async () => {
    setAvisoSelecao('')
    setErro('')

    if (!depA || !depB) {
      setAvisoSelecao('Escolha os dois deputados na lista acima antes de clicar em Comparar.')
      return
    }
    if (depA.id === depB.id) {
      setAvisoSelecao('Escolha dois deputados diferentes para fazer a comparação.')
      return
    }

    setComparando(true)
    setResultado(null)
    try {
      const [despesasA, despesasB] = await Promise.all([
        buscarDespesas(depA.id, ano),
        buscarDespesas(depB.id, ano)
      ])
      setResultado({ depA, depB, despesasA, despesasB, ano })
    } catch {
      setErro('Erro ao buscar as despesas na API da Câmara. Tente novamente.')
    } finally {
      setComparando(false)
    }
  }

  const resA = useMemo(() => resumo(resultado?.despesasA || []), [resultado])
  const resB = useMemo(() => resumo(resultado?.despesasB || []), [resultado])

  const diferenca = resA.liquido - resB.liquido
  const percentual =
    resB.liquido !== 0
      ? Math.abs((diferenca / Math.abs(resB.liquido)) * 100).toFixed(1)
      : '0'

  const quemGastouMais =
    resA.liquido > resB.liquido
      ? resultado?.depA.nome
      : resB.liquido > resA.liquido
        ? resultado?.depB.nome
        : null

  const mesesGrafico = useMemo(() => {
    if (!resultado) return []
    const nomeA = resultado.depA.nome
    const nomeB = resultado.depB.nome
    return mesesAbrev.map((mes, i) => {
      const num = i + 1
      const somaA = resultado.despesasA
        .filter(d => d.mes === num)
        .reduce((s, d) => s + d.valorLiquido, 0)
      const somaB = resultado.despesasB
        .filter(d => d.mes === num)
        .reduce((s, d) => s + d.valorLiquido, 0)
      return { mes, [nomeA]: somaA, [nomeB]: somaB }
    })
  }, [resultado])

  const categorias = useMemo(() => {
    if (!resultado) return []
    const mapa = new Map<string, { a: number; b: number }>()
    const add = (lista: Despesa[], chave: 'a' | 'b') => {
      lista.forEach(d => {
        const cat = d.tipoDespesa || 'Outros'
        const atual = mapa.get(cat) || { a: 0, b: 0 }
        atual[chave] += d.valorLiquido
        mapa.set(cat, atual)
      })
    }
    add(resultado.despesasA, 'a')
    add(resultado.despesasB, 'b')
    return Array.from(mapa, ([categoria, v]) => ({
      categoria,
      a: v.a,
      b: v.b,
      diferenca: Math.abs(v.a - v.b),
      quemGastouMais: v.a > v.b ? resultado.depA.nome : v.b > v.a ? resultado.depB.nome : 'Empate'
    }))
      .sort((x, y) => y.diferenca - x.diferenca)
      .slice(0, 8)
  }, [resultado])

  return (
    <main className="comp-page">
      <header className="comp-header">
        <h1>Comparador de Gastos: quem gastou mais?</h1>
        <p>
          Escolha o ano e clique em dois deputados abaixo para descobrir de forma simples quem gastou mais
          com a cota parlamentar. Pode escolher deputados atuais ou de anos anteriores.
        </p>
      </header>

      <section className="comp-panel">
        <div className="comp-panel-title">
          <span className="comp-step">Passo 1</span>
          <h2>Escolha o ano e os dois deputados</h2>
        </div>

        <div className="comp-year-row">
          <label className="comp-field comp-year-field">
            <span>Ano das despesas</span>
            <select
              className="comp-select"
              value={ano}
              onChange={e => {
                setAno(Number(e.target.value))
                limparResultadoSeMudar()
              }}
            >
              {anos.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>
          <p className="comp-dica-ano">
            Dica: escolha o ano e depois clique no nome de um deputado na lista de cada lado.
          </p>
        </div>

        <div className="comp-duel">
          <SeletorDeputado
            titulo="Deputado 1"
            classeCor="picker-a"
            selecionado={depA}
            outroSelecionadoId={depB?.id}
            busca={buscaA}
            onBusca={setBuscaA}
            filtro={filtroA}
            onFiltro={setFiltroA}
            lista={deputados}
            carregando={carregandoLista}
            onSelecionar={d => {
              setDepA(d)
              limparResultadoSeMudar()
            }}
            onLimpar={() => {
              setDepA(null)
              limparResultadoSeMudar()
            }}
          />

          <button
            type="button"
            className="comp-swap-btn"
            onClick={trocarDeputados}
            title="Trocar deputado 1 com deputado 2"
          >
            <ArrowLeftRight size={18} />
            <span>Trocar lados</span>
          </button>

          <SeletorDeputado
            titulo="Deputado 2"
            classeCor="picker-b"
            selecionado={depB}
            outroSelecionadoId={depA?.id}
            busca={buscaB}
            onBusca={setBuscaB}
            filtro={filtroB}
            onFiltro={setFiltroB}
            lista={deputados}
            carregando={carregandoLista}
            onSelecionar={d => {
              setDepB(d)
              limparResultadoSeMudar()
            }}
            onLimpar={() => {
              setDepB(null)
              limparResultadoSeMudar()
            }}
          />
        </div>

        {avisoSelecao && (
          <div className="comp-warning">
            <AlertTriangle size={18} />
            <span>{avisoSelecao}</span>
          </div>
        )}

        {erro && (
          <div className="comp-error">
            <AlertTriangle size={18} />
            <span>{erro}</span>
          </div>
        )}

        <div className="comp-actions">
          <button
            type="button"
            className="comp-btn-primary"
            onClick={comparar}
            disabled={comparando || !depA || !depB}
          >
            {comparando ? 'Buscando despesas...' : 'Comparar quem gastou mais'}
          </button>

          {resultado && (
            <button
              type="button"
              className="comp-btn-ghost"
              onClick={() => setResultado(null)}
            >
              Limpar resultado
            </button>
          )}
        </div>
      </section>

      {!resultado && !comparando && (
        <section className="comp-guide">
          <div className="comp-panel-title">
            <span className="comp-step">Passo 2</span>
            <h2>Como usar (bem simples)</h2>
          </div>
          <ol>
            <li>Escolha o <strong>ano</strong> no topo (por exemplo, 2026).</li>
            <li>No quadro verde (<strong>Deputado 1</strong>), digite o nome ou clique em um deputado da lista.</li>
            <li>No quadro azul (<strong>Deputado 2</strong>), faça o mesmo com o outro deputado.</li>
            <li>Clique no botão verde <strong>Comparar quem gastou mais</strong>.</li>
          </ol>
          <p className="comp-guide-note">
            <Info size={16} />
            O resultado vai mostrar em letras grandes quem gastou mais, quanto foi pago e quanto foi devolvido.
          </p>
        </section>
      )}

      {comparando && (
        <section className="comp-guide">
          <p className="comp-loading">
            <RefreshCw size={18} /> Buscando despesas de {depA?.nome} e {depB?.nome} em {ano}...
          </p>
        </section>
      )}

      {resultado && (
        <>
          {resultado.despesasA.length === 0 && resultado.despesasB.length === 0 ? (
            <section className="comp-guide">
              <h2>Nenhuma despesa encontrada em {resultado.ano}</h2>
              <p>
                Nenhum dos dois deputados escolhidos tem despesas registradas nesse ano.
                Tente trocar o ano ou escolher outros deputados.
              </p>
            </section>
          ) : (
            <>
              <section className={`comp-verdict ${quemGastouMais ? 'has-winner' : 'is-tie'}`}>
                <div className="comp-verdict-label">
                  <Trophy size={26} />
                  <span>{quemGastouMais ? 'QUEM GASTOU MAIS' : 'RESULTADO DA COMPARAÇÃO'}</span>
                </div>

                {quemGastouMais ? (
                  <>
                    <h2 className="comp-winner-name">{quemGastouMais}</h2>
                    <p className="comp-verdict-text">
                      Em <strong>{resultado.ano}</strong>, {quemGastouMais} gastou{' '}
                      <strong>{brl.format(Math.abs(diferenca))}</strong> a mais ({percentual}%)
                      que o outro deputado.
                    </p>
                    <p className="comp-verdict-sub">
                      Saldo líquido: <strong>{brl.format(Math.max(resA.liquido, resB.liquido))}</strong>{' '}
                      contra <strong>{brl.format(Math.min(resA.liquido, resB.liquido))}</strong>.
                    </p>
                  </>
                ) : (
                  <h2 className="comp-winner-name">
                    Empate: os dois têm o mesmo saldo líquido ({brl.format(resA.liquido)}).
                  </h2>
                )}

                {(resA.liquido < 0 || resB.liquido < 0) && (
                  <div className="comp-negative-note">
                    <AlertTriangle size={18} />
                    <span>
                      <strong>Atenção:</strong> um ou ambos os deputados têm saldo líquido negativo.
                      Isso acontece quando as <strong>devoluções/estornos</strong> (dinheiro devolvido)
                      superam os gastos pagos no período.
                    </span>
                  </div>
                )}
              </section>

              <section className="comp-cards-grid">
                {[
                  { dep: resultado.depA, res: resA, classe: 'card-a', vazio: resultado.despesasA.length === 0 },
                  { dep: resultado.depB, res: resB, classe: 'card-b', vazio: resultado.despesasB.length === 0 }
                ].map(({ dep, res, classe, vazio }) => (
                  <article key={dep.id} className={`comp-card ${classe}`}>
                    <h3>{dep.nome}</h3>
                    <p className="comp-card-meta">
                      {textoPartidoUf(dep)} • {dep.atual ? 'Deputado atual' : 'Ex-deputado'}
                    </p>

                    {vazio ? (
                      <p className="comp-empty-card">
                        Sem despesas registradas em {resultado.ano}.
                      </p>
                    ) : (
                      <>
                        <div className="comp-big-number-label">Saldo líquido no ano</div>
                        <div className="comp-big-number">{brl.format(res.liquido)}</div>

                        <dl className="comp-stats">
                          <div>
                            <dt>Gastos pagos</dt>
                            <dd>{brl.format(res.pagos)}</dd>
                          </div>
                          <div>
                            <dt>Devoluções / estornos</dt>
                            <dd>{brl.format(res.devolvidos)}</dd>
                          </div>
                          <div>
                            <dt>Registros</dt>
                            <dd>{res.registros}</dd>
                          </div>
                        </dl>
                      </>
                    )}
                  </article>
                ))}
              </section>

              <section className="comp-section">
                <h3>Comparação mês a mês</h3>
                <p className="comp-section-desc">
                  <strong>Como ler:</strong> barras verdes são do deputado 1; barras azuis são do deputado 2.
                  Valores negativos indicam meses com mais devoluções do que gastos.
                </p>
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={mesesGrafico}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="mes" />
                    <YAxis width={90} tickFormatter={v => brl.format(Number(v)).replace(',00', '')} />
                    <Tooltip formatter={v => brl.format(Number(v))} />
                    <Legend />
                    <Bar dataKey={resultado.depA.nome} fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey={resultado.depB.nome} fill="var(--color-chart-2)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </section>

              <section className="comp-section">
                <h3>Quem gastou mais em cada categoria</h3>
                <p className="comp-section-desc">
                  As categorias com maior diferença entre os dois deputados em {resultado.ano}.
                </p>
                {categorias.length ? (
                  <div className="comp-table-wrap">
                    <table className="comp-table">
                      <thead>
                        <tr>
                          <th>Categoria</th>
                          <th>{resultado.depA.nome}</th>
                          <th>{resultado.depB.nome}</th>
                          <th>Quem gastou mais</th>
                        </tr>
                      </thead>
                      <tbody>
                        {categorias.map(c => (
                          <tr key={c.categoria}>
                            <td>{c.categoria}</td>
                            <td>{brl.format(c.a)}</td>
                            <td>{brl.format(c.b)}</td>
                            <td>
                              <span className={c.quemGastouMais === 'Empate' ? 'tag-tie' : 'tag-winner'}>
                                {c.quemGastouMais === 'Empate' ? 'Empate' : c.quemGastouMais}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p>Sem categorias para comparar neste ano.</p>
                )}
              </section>

              <section className="comp-summary">
                <h3>Resumo em linguagem simples</h3>
                <p>
                  {quemGastouMais
                    ? `Em ${resultado.ano}, ${quemGastouMais} gastou mais com a cota parlamentar: R$ ${
                        Math.abs(diferenca).toLocaleString('pt-BR', { minimumFractionDigits: 2 })
                      } a mais que o outro deputado.`
                    : `Em ${resultado.ano}, os dois deputados tiveram exatamente o mesmo saldo líquido: ${brl.format(resA.liquido)}.`}
                </p>
              </section>
            </>
          )}
        </>
      )}
    </main>
  )
}