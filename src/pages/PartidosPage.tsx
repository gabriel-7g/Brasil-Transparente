import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { Users, Flag, ChartPie, ChevronRight } from 'lucide-react'
import Header from '../components/Header/Header'
import { useDeputados } from '../hooks/useDeputados'
import { getPartidos } from '../services/partidos'
import { resumirPartidos } from '../utils/composicaoPartidaria'
import { normalizar } from '../utils/votacoes'
import {
  orientacaoPartido, fontePartidos
} from '../data/orientacaoPolitica'
import {
  FiltroOrientacao, EtiquetaOrientacao
} from '../components/OrientacaoPolitica/OrientacaoPolitica'
import '../styles/Legislativo.css'
import '../styles/Partidos.css'

const percentual = (valor: number) =>
  `${valor.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%`

export default function PartidosPage() {
  const [busca, setBusca] = useState('')
  const [selecionado, setSelecionado] = useState('')
  const [buscaDeputado, setBuscaDeputado] = useState('')
  const [uf, setUf] = useState('')
  const [ideologia, setIdeologia] = useState('')

  const deputados = useDeputados()

  const cadastro = useQuery({
    queryKey: ['partidos'],
    queryFn: ({ signal }) => getPartidos(signal),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 1
  })

  const { total, partidos } = useMemo(
    () => resumirPartidos(deputados.data ?? []), [deputados.data]
  )

  const nomes = useMemo(() => {
    const mapa = new Map<string, Set<string>>()

    for (const partido of cadastro.data ?? []) {
      if (!partido.sigla || !partido.nome) continue

      const grupo = mapa.get(partido.sigla) ?? new Set<string>()
      grupo.add(partido.nome)
      mapa.set(partido.sigla, grupo)
    }

    return new Map([...mapa]
      .filter(([, valores]) => valores.size === 1)
      .map(([sigla, valores]) => [sigla, [...valores][0]]))
  }, [cadastro.data])

  const filtrados = partidos.filter(p =>
    (!ideologia || orientacaoPartido(p.sigla) === ideologia) &&
    normalizar(`${p.sigla} ${nomes.get(p.sigla) ?? ''}`)
      .includes(normalizar(busca.trim()))
  )

  const atual = filtrados.find(p => p.sigla === selecionado)

  const estados = [...new Set(atual?.membros
    .map(d => d.siglaUf).filter(Boolean) ?? [])].sort()

  const membros = (atual?.membros ?? []).filter(d =>
    (!uf || d.siglaUf === uf) &&
    normalizar(d.nome || '').includes(normalizar(buscaDeputado.trim()))
  ).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  function selecionar(sigla: string) {
    setSelecionado(sigla === selecionado ? '' : sigla)
    setBuscaDeputado('')
    setUf('')
  }

  function limparFiltros() {
    setBusca('')
    setIdeologia('')
    setSelecionado('')
    setBuscaDeputado('')
    setUf('')
  }

  const indicadores = [
    { titulo: 'Deputados consultados', valor: total, icon: Users },
    {
      titulo: 'Partidos representados',
      valor: partidos.filter(p => p.sigla !== 'Não informado').length,
      icon: Flag
    },
    {
      titulo: 'Maior grupo partidário',
      valor: partidos.find(p => p.sigla !== 'Não informado')?.sigla ?? '—',
      icon: ChartPie
    }
  ]

  return (
    <>
      <Header title="Partidos políticos"
        description="Conheça a composição partidária da Câmara dos Deputados." />

      <main className="page-content">
        {deputados.isPending &&
          <p role="status">Carregando composição partidária...</p>}

        {deputados.isError && (
          <div className="legislativo-estado" role="alert">
            <p>Não foi possível consultar os deputados.</p>
            <button onClick={() => deputados.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {cadastro.isError && (
          <div className="legislativo-estado" role="alert">
            <p>Nomes oficiais indisponíveis. As siglas continuam acessíveis.</p>
            <button onClick={() => cadastro.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {deputados.isSuccess && (
          <>
            <div className="partidos-indicadores">
              {indicadores.map(({ titulo, valor, icon: Icon }) => (
                <article key={titulo}>
                  <Icon size={24} />
                  <span>{titulo}</span>
                  <strong>{valor}</strong>
                </article>
              ))}
            </div>

            <section className="legislativo-painel">
              <h2>Composição partidária</h2>
              <p>Distribuição dos deputados na consulta atual da Câmara.</p>

              <div className="partidos-barras">
                {partidos.map(p => (
                  <div key={p.sigla} className="partidos-barra">
                    <strong>{p.sigla}</strong>

                    <div className="partidos-trilho" aria-hidden="true">
                      <div style={{ width: `${p.percentual}%` }} />
                    </div>

                    <span>{p.quantidade} ({percentual(p.percentual)})</span>
                  </div>
                ))}
              </div>

              {!partidos.length && <p>Nenhum registro encontrado.</p>}
            </section>

            <section className="legislativo-painel">
              <h2>Partidos representados</h2>

              <div className="legislativo-filtros">
                <label>
                  Pesquisar partido
                  <input className="partidos-input" value={busca}
                    placeholder="Pesquisar nome ou sigla..."
                    onChange={e => setBusca(e.target.value)} />
                </label>

                <FiltroOrientacao
                  titulo="Orientação política"
                  valor={ideologia}
                  alterar={setIdeologia}
                />

                <button type="button" onClick={limparFiltros}>
                  Limpar filtros
                </button>
              </div>

              <small aria-live="polite">
                {filtrados.length} de {partidos.length} grupos partidários
              </small>

              <div className="partidos-grid">
                {filtrados.map(p => (
                  <button key={p.sigla} type="button"
                    aria-pressed={selecionado === p.sigla}
                    className={`partidos-card ${selecionado === p.sigla ? 'ativo' : ''}`}
                    onClick={() => selecionar(p.sigla)}>

                    <strong>{p.sigla}</strong>

                    <div>
                      <EtiquetaOrientacao valor={orientacaoPartido(p.sigla)} />
                    </div>

                    <span>{nomes.get(p.sigla) || 'Nome não identificado'}</span>

                    <small>
                      {p.quantidade} deputados • {percentual(p.percentual)}
                    </small>

                    <span className="partidos-link">
                      Consultar parlamentares <ChevronRight size={16} />
                    </span>
                  </button>
                ))}
              </div>

              {!filtrados.length && <p>Nenhum partido encontrado.</p>}
            </section>

            {atual && (
              <section className="legislativo-painel" id="membros-partido">
                <div className="partidos-titulo">
                  <h2>Parlamentares — {atual.sigla}</h2>
                  <button onClick={() => setSelecionado('')}>Fechar</button>
                </div>

                <div>
                  <EtiquetaOrientacao valor={orientacaoPartido(atual.sigla)} />
                </div>

                <p>
                  {nomes.get(atual.sigla) || atual.sigla}
                  {' — '}{atual.quantidade} deputados
                </p>

                <div className="partidos-filtros">
                  <input className="partidos-input" value={buscaDeputado}
                    aria-label="Pesquisar parlamentar"
                    placeholder="Pesquisar parlamentar..."
                    onChange={e => setBuscaDeputado(e.target.value)} />

                  <select className="partidos-input" value={uf}
                    aria-label="Estado"
                    onChange={e => setUf(e.target.value)}>
                    <option value="">Todos os estados</option>
                    {estados.map(estado => (
                      <option key={estado}>{estado}</option>
                    ))}
                  </select>
                </div>

                <small>{membros.length} parlamentares encontrados</small>

                <div className="partidos-grid">
                  {membros.map(d => (
                    <Link key={d.id} to={`/parlamentares/${d.id}`}
                      className="partidos-membro">

                      {d.urlFoto &&
                        <img src={d.urlFoto} alt="" loading="lazy" />}

                      <div>
                        <strong>{d.nome || 'Não informado'}</strong>
                        <small>{d.siglaUf || 'UF não informada'}</small>
                      </div>

                      <ChevronRight size={18} />
                    </Link>
                  ))}
                </div>

                {!membros.length && <p>Nenhum parlamentar encontrado.</p>}
              </section>
            )}
          </>
        )}

        <footer className="legislativo-nota">
          <p>
            Os percentuais são calculados sobre os deputados únicos
            retornados pela consulta atual, incluindo registros sem
            filiação identificada.
          </p>

          <p>
            A composição parlamentar pode mudar durante a legislatura.
            Os dados não representam necessariamente o resultado das eleições.
          </p>

          <p>
            A identificação dos nomes utiliza as siglas disponíveis no cadastro.
            Nomes ambíguos não são atribuídos automaticamente.
          </p>

          <p>
            A classificação política dos partidos utiliza como referência
            o estudo Perfil do Poder, publicado pelo INESC em 2024.
            A orientação partidária não determina necessariamente
            a posição individual de seus parlamentares.
          </p>

          <a href={fontePartidos} target="_blank" rel="noreferrer">
            Metodologia da classificação política — INESC 2024
          </a>

          <a href="https://dadosabertos.camara.leg.br/"
            target="_blank" rel="noreferrer">
            Fonte: Dados Abertos da Câmara dos Deputados
          </a>
        </footer>
      </main>
    </>
  )
}
