import { useState, useMemo } from 'react'
import { Link } from 'react-router'
import {
  Users, Flag, MapPin, ArrowUpRight, User, ChevronRight
} from 'lucide-react'
import Header from '../components/Header/Header'
import { useSenadores } from '../hooks/useSenadores'
import { resumirSenadores } from '../services/senado'
import { normalizar } from '../utils/votacoes'
import {
  orientacaoPartido, orientacaoParlamentar
} from '../data/orientacaoPolitica'
import {
  FiltroOrientacao, OrientacaoParlamentar
} from '../components/OrientacaoPolitica/OrientacaoPolitica'
import '../styles/Legislativo.css'
import '../styles/Partidos.css'
import '../styles/Senadores.css'

export default function SenadoresPage() {
  const [busca, setBusca] = useState('')
  const [partido, setPartido] = useState('')
  const [uf, setUf] = useState('')
  const [ideologiaPartido, setIdeologiaPartido] = useState('')
  const [ideologiaPessoal, setIdeologiaPessoal] = useState('')

  const consulta = useSenadores()
  const senadores = consulta.data ?? []

  const composicao = useMemo(
    () => resumirSenadores(consulta.data ?? []), [consulta.data]
  )

  const partidos = composicao.map(p => p.sigla).sort()
  const estados = [...new Set(senadores.map(s => s.uf).filter(Boolean))].sort()
  const termo = normalizar(busca.trim())

  const filtrados = senadores.filter(s =>
    normalizar(`${s.nome} ${s.nomeCompleto}`).includes(termo) &&
    (!partido || s.partido === partido) &&
    (!uf || s.uf === uf) &&
    (!ideologiaPartido ||
      orientacaoPartido(s.partido) === ideologiaPartido) &&
    (!ideologiaPessoal ||
      orientacaoParlamentar('senado', s.id) === ideologiaPessoal)
  )

  const indicadores = [
    {
      titulo: 'Senadores em exercício',
      valor: senadores.length,
      icon: Users
    },
    {
      titulo: 'Partidos identificados',
      valor: partidos.filter(p => p !== 'Não informado').length,
      icon: Flag
    },
    {
      titulo: 'Unidades federativas representadas',
      valor: estados.length,
      icon: MapPin
    }
  ]

  function limpar() {
    setBusca('')
    setPartido('')
    setUf('')
    setIdeologiaPartido('')
    setIdeologiaPessoal('')
  }

  return (
    <>
      <Header title="Senadores"
        description="Conheça os representantes em exercício no Senado Federal." />

      <main className="page-content">
        {consulta.isPending &&
          <p role="status">Carregando senadores...</p>}

        {consulta.isError && (
          <div className="legislativo-estado" role="alert">
            <p>Não foi possível consultar o Senado Federal.</p>
            <button onClick={() => consulta.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {consulta.isSuccess && (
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
              <h2>Composição partidária do Senado</h2>

              <div className="partidos-barras">
                {composicao.map(p => (
                  <div key={p.sigla} className="partidos-barra">
                    <strong>{p.sigla}</strong>

                    <div className="partidos-trilho" aria-hidden="true">
                      <div style={{ width: `${p.percentual}%` }} />
                    </div>

                    <span>
                      {p.quantidade} ({p.percentual.toFixed(1).replace('.', ',')}%)
                    </span>
                  </div>
                ))}
              </div>

              {!composicao.length && <p>Nenhum registro encontrado.</p>}
            </section>

            <div className="legislativo-filtros senadores-filtros">
              <label>
                Pesquisar senador
                <input value={busca}
                  placeholder="Nome do parlamentar..."
                  onChange={e => setBusca(e.target.value)} />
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
                <select value={uf}
                  onChange={e => setUf(e.target.value)}>
                  <option value="">Todos os estados</option>
                  {estados.map(e => <option key={e}>{e}</option>)}
                </select>
              </label>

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

              <button type="button" onClick={limpar}>
                Limpar filtros
              </button>
            </div>

            <div className="legislativo-resumo" aria-live="polite">
              <span>
                {filtrados.length} de {senadores.length} senadores encontrados
              </span>
            </div>

            <div className="senadores-grid">
              {filtrados.map(s => (
                <article key={s.id} className="senadores-card">
                  <div className="senadores-foto">
                    {s.foto
                      ? <img src={s.foto} alt="" loading="lazy" />
                      : <User size={40} />}
                  </div>

                  <h2>{s.nome}</h2>

                  <div className="legislativo-tags">
                    <span>{s.partido}</span>
                    <span>{s.uf || 'UF não informada'}</span>
                  </div>

                  <small>{s.participacao}</small>

                  <OrientacaoParlamentar
                    casa="senado"
                    id={s.id}
                    partido={s.partido}
                  />

                  <Link to={`/senadores/${s.id}`}>
                    Ver detalhes <ChevronRight size={17} />
                  </Link>

                  <a href={`https://www25.senado.leg.br/web/senadores/senador/-/perfil/${s.id}`}
                    target="_blank" rel="noreferrer">
                    Perfil oficial <ArrowUpRight size={16} />
                  </a>
                </article>
              ))}
            </div>

            {!filtrados.length && (
              <p className="legislativo-estado">
                Nenhum senador encontrado para os filtros selecionados.
              </p>
            )}
          </>
        )}

        <footer className="legislativo-nota">
          <p>
            Os dados correspondem aos senadores em exercício retornados
            pela API oficial, incluindo suplentes que estejam exercendo mandato.
          </p>

          <p>
            Os percentuais consideram os parlamentares identificados na consulta.
            A composição pode mudar durante a legislatura.
          </p>

          <p>
            A orientação partidária utiliza a classificação do INESC de 2024.
            A posição individual considera declarações públicas documentadas.
            A ausência de classificação não indica ausência de orientação política.
          </p>

          <a href="https://www12.senado.leg.br/dados-abertos"
            target="_blank" rel="noreferrer">
            Fonte: Dados Abertos do Senado Federal
          </a>
        </footer>
      </main>
    </>
  )
}
