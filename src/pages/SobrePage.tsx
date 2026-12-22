import { Link } from 'react-router'
import { Info, Globe, ShieldCheck, Link as LinkIcon } from 'lucide-react'
import Header from '../components/Header/Header'
import '../styles/Inicio.css'

export default function SobrePage() {
  return (
    <>
      <Header
        title="Sobre o projeto"
        description="Brasil Transparente — informação pública independente e sem vínculo partidário."
      />

      <main className="page-content inicio">
        <section className="inicio-secao">
          <div className="inicio-titulo">
            <h2>O que é o Brasil Transparente</h2>
          </div>
          <p>
            O Brasil Transparente é uma plataforma independente de transparência
            pública, desenvolvida para facilitar o acesso, a visualização e a
            análise de informações sobre o legislativo brasileiro — deputados
            federais, senadores, leis publicadas, projetos em tramitação e
            votações parlamentares.
          </p>
          <p>
            O objetivo é incentivar a transparência, a fiscalização dos recursos
            públicos e o exercício consciente da cidadania, sem qualquer vínculo
            ou posicionamento político-partidário.
          </p>
        </section>

        <section className="inicio-secao">
          <div className="inicio-titulo">
            <h2>De onde vêm os dados</h2>
          </div>
          <div className="legislativo-grid">
            <article className="legislativo-card">
              <div className="legislativo-card-topo">
                <ShieldCheck size={16} aria-hidden="true" />
                <span>Câmara dos Deputados</span>
              </div>
              <p>Dados Abertos: parlamentares, proposições, votações e temas legislativos.</p>
            </article>
            <article className="legislativo-card">
              <div className="legislativo-card-topo">
                <Globe size={16} aria-hidden="true" />
                <span>Senado Federal</span>
              </div>
              <p>Dados abertos: senadores em exercício, mandatos, filiações e atividade legislativa.</p>
            </article>
            <article className="legislativo-card">
              <div className="legislativo-card-topo">
                <LinkIcon size={16} aria-hidden="true" />
                <span>Legislação federal</span>
              </div>
              <p>Base local de normas federais publicadas, com origem em proposições da Câmara.</p>
            </article>
          </div>
          <p className="inicio-nota">
            A Câmara e o Senado disponibilizam seus dados abertos gratuitamente.
            O Brasil Transparente apenas organiza e exibe essas informações;
            os registros oficiais permanecem nos portais de cada Casa.
          </p>
        </section>

        <section className="inicio-secao">
          <div className="inicio-titulo">
            <h2>Como usar</h2>
          </div>
          <ul style={{ paddingLeft: 20, color: 'var(--color-muted)', lineHeight: 1.8 }}>
            <li>
              <strong>Parlamentares:</strong> consulte deputados federais por
              nome, partido, estado e legislatura, com histórico e despesas da cota parlamentar.
            </li>
            <li>
              <strong>Senadores:</strong> acompanhe os senadores em exercício,
              com mandatos e filiações partidárias.
            </li>
            <li>
              <strong>Leis e projetos:</strong> navegue por normas publicadas e
              proposições em tramitação, com autoria, temas e histórico.
            </li>
            <li>
              <strong>Votações:</strong> veja as votações do Plenário e das
              comissões da Câmara, com o resultado e o objeto votado.
            </li>
            <li>
              <strong>Despesas:</strong> acompanhe o ranking de despesas da
              cota parlamentar por ano e mês.
            </li>
          </ul>
        </section>

        <footer className="legislativo-nota">
          <div className="inicio-titulo">
            <Info size={20} aria-hidden="true" />
            <h2>Aviso importante</h2>
          </div>
          <p>
            Este projeto é independente e não tem vínculo com qualquer partido,
            governo ou instituição política. As informações exibidas têm caráter
            educativo e informativo e não substituem a consulta às fontes
            oficiais.
          </p>
          <Link to="/">Voltar à página inicial <Globe size={16} /></Link>
        </footer>
      </main>
    </>
  )
}