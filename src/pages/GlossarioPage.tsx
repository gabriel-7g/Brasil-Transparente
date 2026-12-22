import { Link } from 'react-router'
import { BookOpen, HelpCircle, Scale } from 'lucide-react'
import Header from '../components/Header/Header'
import '../styles/Legislativo.css'

interface Termo {
  termo: string
  descricao: string
}

const termos: Termo[] = [
  {
    termo: 'Proposição',
    descricao: 'Qualquer apresentação formal feita por um deputado ou senadora na Câmara dos Deputados ou no Senado Federal, como projetos de lei, emendas à Constituição e medidas provisórias.'
  },
  {
    termo: 'Plenário',
    descricao: 'Sessão formada pela totalidade dos deputados ou senadores, onde são debatidas e votadas as proposições antes de seguirem para a outra Casa ou para sanção.'
  },
  {
    termo: 'Comissão',
    descricao: 'Grupo de deputados ou senadores organizado por tema (como Saúde, Educação ou Fazenda) que analisa, emite pareceres e pode aprovar ou rejeitar proposições antes do Plenário.'
  },
  {
    termo: 'Tramitação',
    descricao: 'Caminho que uma proposição percorre desde a apresentação até a aprovação ou arquivamento, incluindo comissões, Plenário e sanção presidencial.'
  },
  {
    termo: 'Ementa',
    descricao: 'Resumo do conteúdo de uma proposição ou lei, usado para identificar o assunto tratado sem precisar ler o texto integral.'
  },
  {
    termo: 'Votação',
    descricao: 'Registro formal da decisão de deputados ou senadores sobre uma proposição, que pode ser aprovada, rejeitada ou adiada.'
  },
  {
    termo: 'Quórum',
    descricao: 'Número mínimo de parlamentares que precisa estar presente para que uma sessão ou votação seja válida, definido pelo Regimento Interno de cada Casa.'
  },
  {
    termo: 'Substitutivo',
    descricao: 'Texto alternativo apresentado para substituir integralmente o texto original de uma proposição, geralmente aprovado em comissão.'
  },
  {
    termo: 'Medida provisória (MPV)',
    descricao: 'Norma com força de lei editada pelo Presidente da República em casos de urgência e relevância, que precisa ser aprovada pelo Congresso para não perder a validade.'
  },
  {
    termo: 'Emenda constitucional (PEC)',
    descricao: 'Proposição que altera o texto da Constituição Federal. Precisa ser aprovada em dois turnos por três quintos dos deputados e senadores.'
  },
  {
    termo: 'Sanção',
    descricao: 'Ato pelo qual o Presidente da República converte um projeto de lei aprovado pelo Congresso em lei, publicando-o no Diário Oficial da União.'
  },
  {
    termo: 'Veto presidencial',
    descricao: 'Recurso do Presidente da República para rejeitar, total ou parcialmente, um projeto de lei aprovado pelo Congresso. O Congresso pode manter ou derrubar o veto.'
  }
]

export default function GlossarioPage() {
  return (
    <>
      <Header
        title="Glossário político"
        description="Termos usados nas páginas de leis, projetos e votações, explicados de forma simples."
      />

      <main className="page-content legislativo">
        <section className="legislativo-painel">
          <div className="legislativo-card-topo">
            <BookOpen size={20} />
            <h2>Glossário do legislativo</h2>
          </div>
          <p>
            Consulte o significado dos termos mais usados no acompanhamento
            legislativo brasileiro.
          </p>
          <div className="legislativo-grid">
            {termos.map(({ termo, descricao }) => (
              <article key={termo} className="legislativo-card">
                <div className="legislativo-card-topo">
                  <span><Scale size={16} /> {termo}</span>
                </div>
                <p>{descricao}</p>
              </article>
            ))}
          </div>
          {!termos.length && <p>Nenhum termo cadastrado.</p>}
        </section>

        <footer className="legislativo-nota">
          <p>
            Definições de caráter informativo, baseadas nos regimentos
            internos da Câmara dos Deputados e do Senado Federal.
          </p>
          <Link to="/">Voltar à página inicial <HelpCircle size={16} /></Link>
        </footer>
      </main>
    </>
  )
}