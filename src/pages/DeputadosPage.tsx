
import { useState } from 'react'
import { Link } from 'react-router'
import { Search, FilterX } from 'lucide-react'
import Header from '../components/Header/Header'
import { useDeputados } from '../hooks/useDeputados'
import '../styles/Deputados.css'

const normalize = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function DeputadosPage() {
  const { data = [], isPending, isError } = useDeputados()
  const [search, setSearch] = useState('')
  const [partido, setPartido] = useState('')
  const [estado, setEstado] = useState('')

  const partidos = [...new Set(data.map(d => d.siglaPartido))].sort()
  const estados = [...new Set(data.map(d => d.siglaUf))].sort()
  const termo = normalize(search.trim())

  const deputados = data.filter(d =>
    normalize(d.nome).includes(termo) &&
    (!partido || d.siglaPartido === partido) &&
    (!estado || d.siglaUf === estado)
  )

  function limparFiltros() {
    setSearch('')
    setPartido('')
    setEstado('')
  }

  return (
    <>
      <Header
        title="Parlamentares"
        description="Conheça os deputados federais do Brasil."
      />

      <main className="page-content">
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

        {isPending && <p>Carregando deputados...</p>}
        {isError && <p>Erro ao carregar os deputados.</p>}

        {!isPending && !isError && (
          <p className="search-result" aria-live="polite">
            {deputados.length} de {data.length} deputados encontrados
          </p>
        )}

        {!isPending && !isError && !deputados.length && (
          <p>Nenhum deputado encontrado.</p>
        )}

        <div className="deputados-grid">
          {deputados.map(d => (
            <Link key={d.id} to={`/parlamentares/${d.id}`}
              className="deputado-card">
              <img src={d.urlFoto} alt={d.nome} loading="lazy" />
              <h3>{d.nome}</h3>
              <p>{d.siglaPartido} - {d.siglaUf}</p>
            </Link>
          ))}
        </div>
      </main>
    </>
  )
}
