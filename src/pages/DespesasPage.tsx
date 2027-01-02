import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router'
import { Wallet, Users, Search } from 'lucide-react'
import Header from '../components/Header/Header'
import { useAnosRanking, useRanking } from '../hooks/useRanking'
import '../styles/Despesas.css'

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL'
})

const meses = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril',
  'Maio', 'Junho', 'Julho', 'Agosto',
  'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const normalize = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const somar = (valores: number[], mes: number) =>
  mes ? valores[mes - 1] : valores.reduce((a, b) => a + b, 0)

export default function DespesasPage() {
  const [ano, setAno] = useState(0)
  const [mes, setMes] = useState(0)
  const [busca, setBusca] = useState('')
  const [partido, setPartido] = useState('')
  const [estado, setEstado] = useState('')
  const [ordem, setOrdem] = useState('desc')

  const consultaAnos = useAnosRanking()
  const anos = consultaAnos.data ?? []
  const anoSelecionado = anos.includes(ano) ? ano : anos[0] ?? 0

  const consulta = useRanking(anoSelecionado)
  const base = consulta.data
  const deputados = base?.deputados ?? []

  const vinculos = deputados.flatMap(d => d.vinculos)

  const partidos = [...new Set(vinculos.map(v => v.partido))].sort()
  const estados = [...new Set(vinculos.map(v => v.uf))].sort()
  const termo = normalize(busca.trim())

  const ranking = deputados
    .filter(d => normalize(d.nome).includes(termo))
    .map(d => {
      const encontrados = d.vinculos.filter(v =>
        (!partido || v.partido === partido) &&
        (!estado || v.uf === estado) &&
        somar(v.registros, mes) > 0
      )

      return {
        id: d.id,
        nome: d.nome,
        partidos: [...new Set(encontrados.map(v => v.partido))],
        estados: [...new Set(encontrados.map(v => v.uf))],
        total: encontrados.reduce((s, v) => s + somar(v.valores, mes), 0),
        quantidade: encontrados.reduce((s, v) => s + somar(v.registros, mes), 0)
      }
    })
    .filter(d => d.quantidade > 0)
    .sort((a, b) => ordem === 'desc'
      ? b.total - a.total : a.total - b.total)

  const total = ranking.reduce((s, d) => s + d.total, 0)
  const maior = ranking.reduce((m, d) => Math.max(m, d.total), 0) || 1

  function alterarAno(valor: number) {
    setAno(valor)
    setPartido('')
    setEstado('')
  }

  function limparFiltros() {
    setMes(0)
    setBusca('')
    setPartido('')
    setEstado('')
    setOrdem('desc')
  }

  return (
    <>
      <Header
        title="Gastos dos deputados"
        description="Veja quanto cada deputado gastou com dinheiro público."
      />

      <main className="page-content">
        <div className="ranking-filtros">
          <div className="ranking-busca">
            <Search size={18} />

            <input
              placeholder="Pesquisar parlamentar..."
              aria-label="Pesquisar parlamentar"
              value={busca}
              onChange={e => setBusca(e.target.value)}
            />
          </div>

          <select aria-label="Ano" value={anoSelecionado}
            disabled={!anos.length}
            onChange={e => alterarAno(Number(e.target.value))}>
            {!anos.length && <option value={0}>Sem anos disponíveis</option>}
            {anos.map(a => <option key={a} value={a}>{a}</option>)}
          </select>

          <select aria-label="Mês" value={mes}
            onChange={e => setMes(Number(e.target.value))}>
            <option value={0}>Todos os meses</option>
            {meses.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>

          <select aria-label="Partido" value={partido}
            onChange={e => setPartido(e.target.value)}>
            <option value="">Todos os partidos</option>
            {partidos.map(p => <option key={p}>{p}</option>)}
          </select>

          <select aria-label="Estado" value={estado}
            onChange={e => setEstado(e.target.value)}>
            <option value="">Todos os estados</option>
            {estados.map(uf => <option key={uf}>{uf}</option>)}
          </select>

          <select aria-label="Ordenação" value={ordem}
            onChange={e => setOrdem(e.target.value)}>
            <option value="desc">Maiores despesas</option>
            <option value="asc">Menores despesas</option>
          </select>

          <button className="ranking-limpar" onClick={limparFiltros}>
            Limpar filtros
          </button>
        </div>

        {(consultaAnos.isPending ||
          (anoSelecionado > 0 && consulta.isPending)) && (
          <p className="ranking-estado">Carregando despesas parlamentares...</p>
        )}

        {consultaAnos.isError && (
          <div role="alert" className="ranking-estado">
            <p>Não foi possível carregar os anos disponíveis.</p>
            <button onClick={() => consultaAnos.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {consulta.isError && (
          <div role="alert" className="ranking-estado">
            <p>Não foi possível carregar as despesas do ano selecionado.</p>
            <button onClick={() => consulta.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {consultaAnos.isSuccess && !anos.length && (
          <p>Nenhum ano foi processado até o momento.</p>
        )}

        {base && (
          <>
            <div className="ranking-indicadores">
              <article>
                <Wallet size={24} />
                <span>Total de despesas filtradas</span>
                <strong>{moeda.format(total / 100)}</strong>
              </article>

              <article>
                <Users size={24} />
                <span>Parlamentares com registros</span>
                <strong>{ranking.length}</strong>
              </article>
            </div>

            <section className="ranking-painel">
              <h2>Ranking de despesas - {anoSelecionado}</h2>

              <div className="ranking-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Posição</th>
                      <th>Parlamentar</th>
                      <th>Partido</th>
                      <th>UF</th>
                      <th>Registros</th>
                      <th>Valor líquido</th>
                    </tr>
                  </thead>

                  <tbody>
                    {ranking.map((d, i) => (
                      <tr key={d.id}>
                        <td>{i + 1}º</td>

                        <td>
                          <Link to={`/parlamentares/${d.id}`}>
                            <img
                              src={`https://www.camara.leg.br/internet/deputado/bandep/${d.id}.jpg`}
                              alt=""
                              loading="lazy"
                            />
                            {d.nome}
                          </Link>
                        </td>

                        <td>
                          {d.partidos.map(p => (
                            <span key={p} className="ranking-tag">{p}</span>
                          ))}
                        </td>
                        <td>{d.estados.join(' / ')}</td>
                        <td>{d.quantidade.toLocaleString('pt-BR')}</td>
                        <td style={{
                          '--pct': Math.max(d.total, 0) / maior
                        } as CSSProperties}>
                          {moeda.format(d.total / 100)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!ranking.length && (
                  <p className="ranking-vazio">
                    Nenhum registro encontrado para os filtros selecionados.
                  </p>
                )}
              </div>
            </section>

            <div className="ranking-nota">
              <p>
                Base processada em{' '}
                {new Date(base.atualizadoEm).toLocaleString('pt-BR')}.
              </p>

              <p>
                {base.processados.toLocaleString('pt-BR')} registros processados.
                {' '}{base.semIdentificador.toLocaleString('pt-BR')} sem
                identificador parlamentar válido.
                {' '}{base.invalidos.toLocaleString('pt-BR')} registros inválidos.
              </p>

              <p>
                Os valores correspondem às despesas líquidas da cota
                parlamentar com identificação válida. Não representam
                todos os gastos públicos nem incluem ajuste pela inflação.
              </p>

              <p>
                Os partidos são os registrados na base anual da Câmara,
                não necessariamente na data de cada despesa.
              </p>

              <a
                href="https://dadosabertos.camara.leg.br/"
                target="_blank"
                rel="noreferrer"
              >
                Fonte: Dados Abertos da Câmara dos Deputados
              </a>
            </div>
          </>
        )}
      </main>
    </>
  )
}