import { useState } from 'react'
import { Link } from 'react-router'
import { Search, FilterX } from 'lucide-react'
import Header from '../components/Header/Header'
import { useDeputados } from '../hooks/useDeputados'
import type { Deputado } from '../types/deputado'
import {
  orientacaoPartido, orientacaoParlamentar, fontePartidos
} from '../data/orientacaoPolitica'
import {
  FiltroOrientacao, EtiquetaOrientacao
} from '../components/OrientacaoPolitica/OrientacaoPolitica'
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
  const [ideologiaPartido, setIdeologiaPartido] = useState('')
  const [ideologiaPessoal, setIdeologiaPessoal] = useState('')

  const { data = [], isPending, isError, refetch } =
    useDeputados(legislatura || undefined)

  const partidos = [...new Set(data.map(d => d.siglaPartido))]
    .filter(Boolean).sort()

  const estados = [...new Set(data.map(d => d.siglaUf))]
    .filter(Boolean).sort()

  const termo = normalize(search.trim())
  const total = new Set(data.map(d => d.id)).size

  const registros = data.filter(d =>
    normalize(d.nome).includes(termo) &&
    (!partido || d.siglaPartido === partido) &&
    (!estado || d.siglaUf === estado) &&
    (!ideologiaPartido ||
      orientacaoPartido(d.siglaPartido) === ideologiaPartido) &&
    (!ideologiaPessoal ||
      orientacaoParlamentar('camara', d.id) === ideologiaPessoal)
  )

  const grupos = new Map<number, {
    deputado: Deputado
    vinculos: Set<string>
    siglas: Set<string>
  }>()

  for (const d of registros) {
    if (!grupos.has(d.id)) {
      grupos.set(d.id, {
        deputado: d,
        vinculos: new Set(),
        siglas: new Set()
      })
    }

    const grupo = grupos.get(d.id)

    grupo?.vinculos.add(`${d.siglaPartido} - ${d.siglaUf}`)
    grupo?.siglas.add(d.siglaPartido || 'Não informado')
  }

  const deputados = [...grupos.values()]

  function limparFiltros() {
    setSearch('')
    setPartido('')
    setEstado('')
    setIdeologiaPartido('')
    setIdeologiaPessoal('')
  }

  function alterarLegislatura(id: number) {
    setLegislatura(id)
    setPartido('')
    setEstado('')
    setIdeologiaPartido('')
    setIdeologiaPessoal('')
  }

  return (
    <>
      <Header
        title="Deputados federais"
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

          <FiltroOrientacao
            titulo="Orientação do partido"
            valor={ideologiaPartido}
            alterar={setIdeologiaPartido}
          />

          <FiltroOrientacao
            titulo="Posição pessoal declarada"
            valor={ideologiaPessoal}
            alterar={setIdeologiaPessoal}
          />

          <button type="button" onClick={limparFiltros}>
            <FilterX size={18} />
            Limpar filtros
          </button>
        </div>

        {legislatura !== 0 && (
          <p className="search-result">
            A classificação política utiliza as referências cadastradas,
            não necessariamente correspondentes à época da legislatura selecionada.
          </p>
        )}

        {isPending && <p role="status">Carregando parlamentares...</p>}

        {isError && (
          <div role="alert">
            <p>Erro ao carregar parlamentares.</p>

            <button onClick={() => refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {!isPending && !isError && (
          <>
            <p className="search-result" aria-live="polite">
              {deputados.length} de {total} parlamentares encontrados
            </p>

            {!deputados.length && (
              <p>Nenhum parlamentar encontrado.</p>
            )}

            <div className="deputados-grid">
              {deputados.map(({ deputado: d, vinculos, siglas }) => (
                <Link key={d.id} to={`/parlamentares/${d.id}`}
                  className="deputado-card">

                  <img src={d.urlFoto} alt={d.nome} loading="lazy" />

                  <h3>{d.nome}</h3>

                  <p>{[...vinculos].join(' | ')}</p>

                  <div style={{
                    display: 'grid',
                    gap: 8,
                    fontSize: 12,
                    marginTop: 10
                  }}>
                    {[...siglas].map(sigla => (
                      <div key={sigla}>
                        {sigla}:{' '}
                        <EtiquetaOrientacao
                          valor={orientacaoPartido(sigla)}
                        />
                      </div>
                    ))}

                    <div>
                      Pessoal:{' '}
                      <EtiquetaOrientacao
                        valor={orientacaoParlamentar('camara', d.id)}
                      />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}

        <footer style={{
          marginTop: 24,
          fontSize: 12,
          lineHeight: 1.8,
          color: 'var(--color-muted)'
        }}>
          <p>
            A orientação partidária utiliza a classificação do INESC de 2024.
            A posição pessoal considera declarações públicas cadastradas.
          </p>

          <p>
            A filiação partidária não determina necessariamente a posição
            individual do parlamentar. A ausência de classificação indica
            que não há informação suficiente na nossa base.
          </p>

          <a href={fontePartidos} target="_blank" rel="noreferrer">
            Metodologia da classificação política — INESC 2024
          </a>
        </footer>
      </main>
    </>
  )
}
