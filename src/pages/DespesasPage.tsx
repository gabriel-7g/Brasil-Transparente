import { useState } from 'react'
import { Link } from 'react-router'
import { useQuery } from '@tanstack/react-query'
import { Wallet, Users, Search } from 'lucide-react'
import Header from '../components/Header/Header'
import '../styles/Despesas.css'

type Parlamentar = {
  id: number
  nome: string
  partido: string
  uf: string
  valores: number[]
  registros: number[]
}

type Ranking = {
  ano: number
  atualizadoEm: string
  deputados: Parlamentar[]
}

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

async function getRanking(): Promise<Ranking[]> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/ranking.json`)

  if (!response.ok) throw new Error('Erro ao carregar ranking')

  return response.json()
}

export default function DespesasPage() {
  const { data = [], isPending, isError } = useQuery({
    queryKey: ['ranking'],
    queryFn: getRanking,
    staleTime: 5 * 60 * 1000
  })

  const [ano, setAno] = useState(0)
  const [mes, setMes] = useState(0)
  const [busca, setBusca] = useState('')
  const [partido, setPartido] = useState('')
  const [estado, setEstado] = useState('')
  const [ordem, setOrdem] = useState('desc')

  const base = data.find(d => d.ano === ano) ?? data[0]
  const deputados = base?.deputados ?? []

  const partidos = [...new Set(deputados.map(d => d.partido))].filter(Boolean).sort()
  const estados = [...new Set(deputados.map(d => d.uf))].filter(Boolean).sort()
  const termo = normalize(busca.trim())

  const ranking = deputados.map(d => ({
    ...d,
    total: mes ? d.valores[mes - 1] : d.valores.reduce((a, b) => a + b, 0),
    quantidade: mes ? d.registros[mes - 1] : d.registros.reduce((a, b) => a + b, 0)
  })).filter(d =>
    d.quantidade > 0 &&
    normalize(d.nome).includes(termo) &&
    (!partido || d.partido === partido) &&
    (!estado || d.uf === estado)
  ).sort((a, b) => ordem === 'desc' ? b.total - a.total : a.total - b.total)

  const total = ranking.reduce((soma, d) => soma + d.total, 0)

  return (
    <>
      <Header title="Despesas públicas"
        description="Acompanhe os valores registrados na cota parlamentar." />

      <main className="page-content">
        <div className="ranking-filtros">
          <label className="ranking-busca">
            <Search size={20} />
            <input type="search" value={busca}
              aria-label="Pesquisar deputado"
              placeholder="Pesquisar deputado..."
              onChange={e => setBusca(e.target.value)} />
          </label>

          <select aria-label="Ano" value={base?.ano ?? ''}
            onChange={e => {
              setAno(Number(e.target.value))
              setPartido('')
              setEstado('')
            }}>
            {data.map(d => <option key={d.ano}>{d.ano}</option>)}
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
        </div>

        {isPending && <p>Carregando despesas...</p>}
        {isError && <p role="alert">Não foi possível carregar o ranking.</p>}

        {!isPending && !isError && (
          <>
            <div className="ranking-indicadores">
              <article>
                <Wallet size={24} />
                <span>Total de despesas filtradas</span>
                <strong>{moeda.format(total / 100)}</strong>
              </article>

              <article>
                <Users size={24} />
                <span>Parlamentares encontrados</span>
                <strong>{ranking.length}</strong>
              </article>
            </div>

            <section className="ranking-painel">
              <h2>Ranking de despesas</h2>
              <p>{ranking.length} parlamentares encontrados</p>

              <div className="ranking-scroll">
                <table className="ranking-table">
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
                            <img loading="lazy"
                              src={`https://www.camara.leg.br/internet/deputado/bandep/${d.id}.jpg`}
                              alt="" />
                            {d.nome}
                          </Link>
                        </td>
                        <td>{d.partido}</td>
                        <td>{d.uf}</td>
                        <td>{d.quantidade}</td>
                        <td>{moeda.format(d.total / 100)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!ranking.length && <p>Nenhum registro encontrado.</p>}
            </section>

            <p className="ranking-nota">
              Base processada em {base ? new Date(base.atualizadoEm).toLocaleString('pt-BR') : '-'}.
              Os valores representam despesas líquidas registradas na cota parlamentar.
              As filiações partidárias correspondem à base anual da Câmara.
              Os valores não constituem, isoladamente, evidência de irregularidades.
            </p>
          </>
        )}
      </main>
    </>
  )
}
