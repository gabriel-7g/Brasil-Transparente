import { useState } from 'react'
import { Link } from 'react-router'
import {
  Search, FileText, ChevronLeft, ChevronRight, ArrowUpRight
} from 'lucide-react'
import Header from '../components/Header/Header'
import FiltroVotacoes from '../components/FiltroVotacoes/FiltroVotacoes'
import { useProposicoes, useTemas } from '../hooks/useLegislativo'
import { useFiltroVotacoes } from '../hooks/useFiltroVotacoes'
import type { ModoVotacao } from '../hooks/useFiltroVotacoes'
import type { FiltrosProposicoes } from '../types/legislativo'
import '../styles/Legislativo.css'
import '../styles/Votacoes.css'

const tipos = [
  ['PL', 'Projeto de lei'],
  ['PLP', 'Projeto de lei complementar'],
  ['PEC', 'Proposta de emenda à Constituição'],
  ['MPV', 'Medida provisória'],
  ['PDL', 'Projeto de decreto legislativo']
]

export default function ProjetosPage() {
  const [filtros, setFiltros] = useState<FiltrosProposicoes>({
    siglaTipo: 'PL', pagina: 1
  })

  const [modoVotacao, setModoVotacao] =
    useState<ModoVotacao>('todos')

  const temas = useTemas()
  const consulta = useProposicoes(filtros)
  const resultado = consulta.data
  const pagina = filtros.pagina ?? 1

  const registros = !consulta.isPlaceholderData && !consulta.isError
    ? resultado?.dados ?? [] : []

  const verificacao = useFiltroVotacoes(
    registros.map(p => p.id), modoVotacao
  )

  const projetos = registros.filter(p => verificacao.inclui(p.id))

  const navegando = consulta.isFetching || verificacao.pendente

  const navegar = (pagina: number) =>
    setFiltros(anterior => ({ ...anterior, pagina }))

  return (
    <>
      <Header title="Projetos e tramitação"
        description="Pesquise e acompanhe proposições legislativas da Câmara dos Deputados." />

      <main className="page-content">
        <form className="legislativo-filtros" onSubmit={e => {
          e.preventDefault()

          const dados = new FormData(e.currentTarget)

          setFiltros({
            keywords: String(dados.get('busca') ?? '').trim() || undefined,
            siglaTipo: String(dados.get('tipo')),
            ano: Number(dados.get('ano')) || undefined,
            codTema: Number(dados.get('tema')) || undefined,
            pagina: 1
          })
        }}>
          <label>
            Palavra-chave
            <input name="busca" placeholder="Ex.: educação, saúde..." />
          </label>

          <label>
            Tipo de proposição
            <select name="tipo" defaultValue="PL">
              {tipos.map(([sigla, nome]) => (
                <option key={sigla} value={sigla}>{nome}</option>
              ))}
            </select>
          </label>

          <label>
            Ano
            <input name="ano" type="number" min={1934}
              max={new Date().getFullYear()} placeholder="Todos" />
          </label>

          <label>
            Tema
            <select name="tema" disabled={!temas.data?.length}>
              <option value="">Todos os temas</option>
              {temas.data?.map(tema => (
                <option key={tema.cod} value={tema.cod}>
                  {tema.nome || tema.descricao || tema.sigla || tema.cod}
                </option>
              ))}
            </select>
          </label>

          <button type="submit">
            <Search size={18} /> Pesquisar
          </button>
        </form>

        <FiltroVotacoes
          valor={modoVotacao}
          alterar={setModoVotacao}
          pendente={verificacao.pendente}
          atualizando={verificacao.atualizando}
          erro={verificacao.erro}
          falhas={verificacao.falhas}
          tentarNovamente={verificacao.refetch}
        />

        {temas.isError && (
          <div className="legislativo-estado" role="alert">
            Não foi possível carregar os temas.
            <button onClick={() => temas.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {(consulta.isPending || consulta.isPlaceholderData) && (
          <p role="status">Carregando projetos...</p>
        )}

        {consulta.isError && (
          <div className="legislativo-estado" role="alert">
            <p>Não foi possível carregar os projetos.</p>
            <button onClick={() => consulta.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {resultado && !consulta.isError && !consulta.isPlaceholderData && (
          <>
            <div className="legislativo-resumo" aria-live="polite">
              <span>
                {verificacao.pendente
                  ? 'Verificando projetos...'
                  : `${projetos.length} de ${registros.length} projetos nesta página`}
              </span>

              <span>Página {resultado.pagina}</span>
            </div>

            <div className="legislativo-grid"
              aria-busy={consulta.isFetching || verificacao.atualizando}>
              {projetos.map(projeto => (
                <article key={projeto.id} className="legislativo-card">
                  <div className="legislativo-card-topo">
                    <span>
                      <FileText size={16} /> {projeto.siglaTipo}
                    </span>
                    <small>{projeto.ano}</small>
                  </div>

                  <h2>
                    {projeto.siglaTipo} {projeto.numero}/{projeto.ano}
                  </h2>

                  <p>{projeto.ementa || 'Ementa não disponibilizada.'}</p>

                  {modoVotacao !== 'todos' && (
                    <div className="legislativo-tags">
                      <span>
                        {modoVotacao === 'individuais'
                          ? 'Votos individuais disponíveis'
                          : 'Votações registradas'}
                      </span>
                    </div>
                  )}

                  <div className="legislativo-card-links">
                    <Link to={`/projetos/${projeto.id}`}>
                      Ver detalhes <ChevronRight size={17} />
                    </Link>

                    <a href={`https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${projeto.id}`}
                      target="_blank" rel="noreferrer">
                      Consultar na Câmara <ArrowUpRight size={17} />
                    </a>
                  </div>
                </article>
              ))}
            </div>

            {!projetos.length && !verificacao.pendente &&
              !consulta.isFetching && (
                <div className="legislativo-estado">
                  <p>Nenhum projeto compatível confirmado nesta página.</p>

                  {resultado.temProxima && (
                    <button onClick={() => navegar(pagina + 1)}>
                      Verificar próxima página
                    </button>
                  )}
                </div>
            )}

            <div className="legislativo-paginacao">
              <button disabled={!resultado.temAnterior || navegando}
                onClick={() => navegar(pagina - 1)}>
                <ChevronLeft size={18} /> Anterior
              </button>

              <span>Página {resultado.pagina}</span>

              <button disabled={!resultado.temProxima || navegando}
                onClick={() => navegar(pagina + 1)}>
                Próxima <ChevronRight size={18} />
              </button>
            </div>
          </>
        )}

        <footer className="legislativo-nota">
          <p>
            O filtro de votações verifica os projetos da página atual.
            Navegue pelas páginas para consultar outros resultados.
          </p>
          <p>
            A ausência de registros não comprova ausência de votação.
            Uma votação relacionada também não significa necessariamente
            aprovação do texto final.
          </p>

          <a href="https://dadosabertos.camara.leg.br/"
            target="_blank" rel="noreferrer">
            Fonte: Dados Abertos da Câmara dos Deputados
          </a>
        </footer>
      </main>
    </>
  )
}