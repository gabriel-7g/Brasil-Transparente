
import { useState } from 'react'
import { Link } from 'react-router'
import { Search, FilterX } from 'lucide-react'
import Header from '../components/Header/Header'
import { useDeputados } from '../hooks/useDeputados'
import type { Deputado } from '../types/deputado'
import '../styles/Deputados.css'

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const legislaturas = Array.from({ length: 7 }, (_, i) => ({
  id: 57 - i,
  inicio: 2023 - i * 4,
  fim: 2027 - i * 4
}))

export default function DeputadosPage() {
  const [legislatura, setLegislatura] = useState(0)
  const [search, setSearch] = useState('')
  const [partido, setPartido] = useState('')
  const [estado, setEstado] = useState('')

  const { data = [], isPending, isError, refetch } =
    useDeputados(legislatura || undefined)

  const partidos = [...new Set(data.map(d => d.siglaPartido))].filter(Boolean).sort()
  const estados = [...new Set(data.map(d => d.siglaUf))].filter(Boolean).sort()
  const termo = normalize(search.trim())
  const total = new Set(data.map(d => d.id)).size

  const registros = data.filter(d =>
    normalize(d.nome).includes(termo) &&
    (!partido || d.siglaPartido === partido) &&
    (!estado || d.siglaUf === estado)
  )

  const grupos = new Map<number, {
    deputado: Deputado
    vinculos: Set<string>
  }>()

  for (const d of registros) {
    if (!grupos.has(d.id)) {
      grupos.set(d.id, {
        deputado: d,
        vinculos: new Set()
      })
    }

    grupos.get(d.id)?.vinculos.add(`${d.siglaPartido} - ${d.siglaUf}`)
  }

  const deputados = [...grupos.values()]

  function limparFiltros() {
    setSearch('')
    setPartido('')
    setEstado('')
  }

  function alterarLegislatura(id: number) {
    setLegislatura(id)
    setPartido('')
    setEstado('')
  }

  return (
    <>
      <Header
        title="Parlamentares"
        description="Consulte deputados atuais e de legislaturas anteriores."
      />

      <main className="page-content">
        <div className="legislatura-filtro">
          <label>
            Legislatura
            <select value={legislatura}
              onChange={e => alterarLegislatura(Number(e.target.value))}>
              <option value={0}>Deputados atualmente em exercício</option>
              {legislaturas.map(l => (
                <option key={l.id} value={l.id}>
                  {l.id}ª Legislatura ({l.inicio} - {l.fim})
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="deputados-filters">
          <div className="search-bar">
            <Search size={20} />
            <input
              type="search"
              placeholder="Pesquisar deputado pelo nome..."
              aria-label="Pesquisar deputado pelo nome"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <select aria-label="Filtrar por partido" value={partido}
            onChange={e => setPartido(e.target.value)}>
            <option value="">Todos os partidos</option>
            {partidos.map(p => <option key={p}>{p}</option>)}
          </select>

          <select aria-label="Filtrar por estado" value={estado}
            onChange={e => setEstado(e.target.value)}>
            <option value="">Todos os estados</option>
            {estados.map(uf => <option key={uf}>{uf}</option>)}
          </select>

          <button type="button" onClick={limparFiltros}>
            <FilterX size={18} />
            Limpar filtros
          </button>
        </div>

        {isPending && <p>Carregando parlamentares...</p>}

        {isError && (
          <div role="alert">
            <p>Erro ao carregar parlamentares.</p>
            <button onClick={() => refetch()}>Tentar novamente</button>
          </div>
        )}

        {!isPending && !isError && (
          <p className="search-result" aria-live="polite">
            {deputados.length} de {total} parlamentares encontrados
          </p>
        )}

        {!isPending && !isError && !deputados.length && (
          <p>Nenhum parlamentar encontrado.</p>
        )}

        <div className="deputados-grid">
          {deputados.map(({ deputado: d, vinculos }) => (
            <Link key={d.id} to={`/parlamentares/${d.id}`}
              className="deputado-card">
              <img src={d.urlFoto} alt={d.nome} loading="lazy" />
              <h3>{d.nome}</h3>
              <p>{[...vinculos].join(' | ')}</p>
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}
