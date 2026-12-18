import { Link, useParams } from 'react-router'
import { ArrowLeft, ArrowUpRight, FileText } from 'lucide-react'
import Header from '../components/Header/Header'
import VotacoesRelacionadas from '../components/VotacoesRelacionadas/VotacoesRelacionadas'
import { formatarData, identificarLei } from '../data/leis'
import { useLeisPublicadas } from '../hooks/useLeis'
import '../styles/Legislativo.css'

export default function LeiDetalhesPage() {
  const { id } = useParams()
  const { leis, carregando } = useLeisPublicadas()
  const lei = leis.find(item => item.id === id)

  const informacoes = lei ? [
    ['Tipo de norma', lei.tipo],
    ['Número', lei.numero.toLocaleString('pt-BR')],
    ['Ano', lei.ano],
    ['Data da norma', formatarData(lei.dataNorma)],
    ['Publicação no DOU', formatarData(lei.dataPublicacao)],
    ['Tema', lei.tema]
  ] : []

  return (
    <>
      <Header
        title={lei ? identificarLei(lei) : 'Lei não encontrada'}
        description={lei?.titulo || 'Consulte as normas disponíveis.'}
      />

      <main className="page-content">
        <Link className="legislativo-voltar" to="/leis">
          <ArrowLeft size={18} /> Voltar às leis
        </Link>

        {!lei ? (
          <p role="alert">
            {carregando ? 'Carregando norma...' : 'Norma não encontrada.'}
          </p>
        ) : (
          <>
            <section className="legislativo-painel">
              <h2>{lei.titulo}</h2>

              <div className="legislativo-tags">
                <span>Publicada</span>
                <span>{lei.tema}</span>
              </div>

              <div className="legislativo-informacoes">
                {informacoes.map(([titulo, valor]) => (
                  <article key={titulo}>
                    <small>{titulo}</small>
                    <strong>{valor}</strong>
                  </article>
                ))}
              </div>

              <h3>O que determina esta lei?</h3>
              <p>{lei.resumo}</p>

              <h3>Vigência prevista no texto original</h3>
              <p>
                {lei.vigencia ||
                  'Consulte as disposições de vigência no texto oficial.'}
              </p>

              <div className="legislativo-acoes">
                {lei.textoOficial && (
                  <a href={lei.textoOficial}
                    target="_blank" rel="noreferrer">
                    <FileText size={18} /> Texto integral original
                  </a>
                )}

                <a href={lei.fonte}
                  target="_blank" rel="noreferrer">
                  Ficha oficial <ArrowUpRight size={18} />
                </a>
              </div>
            </section>

            <section className="legislativo-painel">
              <h2>Projeto legislativo de origem</h2>

              <p>
                Consulte a proposição que originou esta norma,
                incluindo autoria e histórico de tramitação.
              </p>

              <div className="legislativo-acoes">
                <Link to={`/projetos/${lei.projeto.id}`}>
                  <FileText size={18} /> {lei.projeto.nome}
                </Link>
              </div>
            </section>

            <VotacoesRelacionadas
              key={lei.projeto.id}
              id={lei.projeto.id}
            />

            <footer className="legislativo-nota">
              <p>
                O resumo possui finalidade informativa e não substitui
                o texto legal. Alterações posteriores devem ser
                verificadas nas fontes oficiais.
              </p>

              <p>
                As votações exibidas correspondem à proposição de
                origem na Câmara dos Deputados e não abrangem
                necessariamente todas as deliberações do Congresso.
              </p>

              <a href={lei.fonte}
                target="_blank" rel="noreferrer">
                Fonte: Câmara dos Deputados
              </a>
            </footer>
          </>
        )}
      </main>
    </>
  )
}