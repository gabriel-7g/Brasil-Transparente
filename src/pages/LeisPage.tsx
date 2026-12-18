import { useState } from 'react'
import { Link } from 'react-router'
import { Scale, ChevronRight, ArrowUpRight } from 'lucide-react'
import Header from '../components/Header/Header'
import FiltroVotacoes from '../components/FiltroVotacoes/FiltroVotacoes'
import { listarTemas, listarAnos, formatarData, identificarLei } from '../data/leis'
import { useLeisPublicadas } from '../hooks/useLeis'
import { useFiltroVotacoes } from '../hooks/useFiltroVotacoes'
import type { ModoVotacao } from '../hooks/useFiltroVotacoes'
import '../styles/Legislativo.css'
import '../styles/Votacoes.css'

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function LeisPage() {
  const { leis, geradoEm, carregando, erro, refetch } = useLeisPublicadas()
  const temas = listarTemas(leis)
  const anos = listarAnos(leis)

  const [busca, setBusca] = useState('')
  const [tema, setTema] = useState('')
  const [tipo, setTipo] = useState('')
  const [ano, setAno] = useState('')

  const [modoVotacao, setModoVotacao] =
    useState<ModoVotacao>('todos')

  const termo = normalizar(busca.trim())

  const registros = leis.filter(lei =>
    (!tema || lei.tema === tema) &&
    (!tipo || lei.tipo === tipo) &&
    (!ano || String(lei.ano) === ano) &&
    normalizar([
      lei.numero, identificarLei(lei), lei.titulo,
      lei.resumo, lei.tema, lei.projeto.nome
    ].join(' ')).includes(termo)
  ).sort((a, b) => b.dataPublicacao.localeCompare(a.dataPublicacao))

  const verificacao = useFiltroVotacoes(
    leis.map(lei => lei.projeto.id), modoVotacao
  )

  const resultado = registros.filter(lei =>
    verificacao.inclui(lei.projeto.id)
  )

  function limpar() {
    setBusca('')
    setTema('')
    setTipo('')
    setAno('')
    setModoVotacao('todos')
  }

  return (
    <>
      <Header title="Leis publicadas"
        description="Conheça as normas federais e consulte suas informações oficiais." />

      <main className="page-content">
        <div className="legislativo-filtros">
          <label>
            Pesquisar lei
            <input value={busca} placeholder="Número ou assunto..."
              onChange={e => setBusca(e.target.value)} />
          </label>

          <label>
            Tipo
            <select value={tipo} onChange={e => setTipo(e.target.value)}>
              <option value="">Todos os tipos</option>
              <option>Lei ordinária</option>
              <option>Lei complementar</option>
            </select>
          </label>

          <label>
            Ano
            <select value={ano} onChange={e => setAno(e.target.value)}>
              <option value="">Todos</option>
              {anos.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>

          <label>
            Tema
            <select value={tema} onChange={e => setTema(e.target.value)}>
              <option value="">Todos os temas</option>
              {temas.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>

          <button onClick={limpar}>Limpar filtros</button>
        </div>

        {erro && (
          <p className="legislativo-estado" role="alert">
            Não foi possível carregar a base atualizada. Exibindo a seleção local.{' '}
            <button onClick={() => refetch()}>Tentar novamente</button>
          </p>
        )}

        {carregando && (
          <p className="legislativo-estado" aria-live="polite">
            Carregando leis publicadas...
          </p>
        )}

        <FiltroVotacoes
          valor={modoVotacao}
          alterar={setModoVotacao}
          pendente={verificacao.pendente}
          atualizando={verificacao.atualizando}
          erro={verificacao.erro}
          falhas={verificacao.falhas}
          tentarNovamente={verificacao.refetch}
        />

        <div className="legislativo-resumo" aria-live="polite">
          <span>
            {verificacao.pendente
              ? 'Verificando votações...'
              : `${resultado.length} normas encontradas`}
          </span>

          <span>
            Publicações mais recentes primeiro
            {geradoEm && ` · base atualizada em ${new Date(geradoEm).toLocaleDateString('pt-BR')}`}
          </span>
        </div>

        <div className="legislativo-grid"
          aria-busy={verificacao.atualizando}>
          {resultado.map(lei => (
            <article key={lei.id} className="legislativo-card">
              <div className="legislativo-card-topo">
                <span><Scale size={16} /> Publicada</span>
                <small>{formatarData(lei.dataPublicacao)}</small>
              </div>

              <small>{identificarLei(lei)}</small>
              <h2>{lei.titulo}</h2>
              <p>{lei.resumo}</p>

              <div className="legislativo-tags">
                <span>{lei.tema}</span>

                {modoVotacao !== 'todos' && (
                  <span>
                    {modoVotacao === 'individuais'
                      ? 'Votos individuais disponíveis'
                      : 'Votações registradas'}
                  </span>
                )}
              </div>

              <div className="legislativo-card-links">
                <Link to={`/leis/${lei.id}`}>
                  Ver detalhes <ChevronRight size={17} />
                </Link>

                <a href={lei.textoOficial ?? lei.fonte}
                  target="_blank" rel="noreferrer">
                  {lei.textoOficial ? 'Texto oficial' : 'Ficha oficial'}{' '}
                  <ArrowUpRight size={17} />
                </a>
              </div>
            </article>
          ))}
        </div>

        {!resultado.length && !verificacao.pendente && (
          <p className="legislativo-estado">
            Nenhuma lei compatível confirmada para os filtros selecionados.
          </p>
        )}

        <footer className="legislativo-nota">
          <p>
            Esta seção reúne normas federais originadas de proposições da Câmara dos Deputados,
            atualizadas automaticamente, e não a totalidade da legislação brasileira.
          </p>

          <p>
            A disponibilidade de votações é verificada a partir
            da proposição legislativa de origem na Câmara dos Deputados.
          </p>

          <p>
            A publicação de uma norma não implica vigência imediata.
          </p>

          <a href="https://www.camara.leg.br/legislacao/"
            target="_blank" rel="noreferrer">
            Fonte: Legislação da Câmara dos Deputados
          </a>
        </footer>
      </main>
    </>
  )
}