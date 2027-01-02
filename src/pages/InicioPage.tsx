import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import {
  TrendingUp, Landmark,
  PiggyBank, Receipt, ArrowRight, RefreshCw,
  AlertTriangle, BookOpen
} from 'lucide-react'
import '../styles/Inicio.css'

const REPO = 'joaoferreiral/raio-x-brasil'
const BRANCHES = ['main', 'master']
const PASTAS = ['data', 'dados', 'public/data', 'src/data']

type Status = 'melhorou' | 'piorou' | 'igual'

type IndicadorProcessado = {
  id: string
  nome: string
  valorFormatado: string
  comparacao: string
  status: Status
  explicacao: string
  Icone: any
}

type Medida = {
  id: string
  ano: string
  titulo: string
  resumo: string
  quemSente: string
  situacao: string
  instrumento?: string
}

type GlossarioItem = {
  termo: string
  definicao: string
}

function extrairLista(json: any, chaves: string[]): any[] {
  if (Array.isArray(json)) return json
  for (const k of chaves) {
    if (Array.isArray(json?.[k])) return json[k]
  }
  return []
}

function formatarValor(valor: number, unidade = '', casas = 2) {
  const numero = Number(valor).toLocaleString('pt-BR', {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas
  })
  if (!unidade) return numero
  return unidade.startsWith('%') ? `${numero}${unidade}` : `${numero} ${unidade}`
}

function calcularStatus(atual: number, antes: number, melhorQuando?: string): Status {
  if (melhorQuando === 'neutro') return 'igual'
  const menorEhMelhor = melhorQuando === 'menor'
  if (atual === antes) return 'igual'
  if (menorEhMelhor) return atual < antes ? 'melhorou' : 'piorou'
  return atual > antes ? 'melhorou' : 'piorou'
}

function statusInfo(status: Status) {
  if (status === 'melhorou') return { texto: 'Melhorou', classe: 'status-melhorou' }
  if (status === 'piorou') return { texto: 'Piorou', classe: 'status-piorou' }
  return { texto: 'Igual', classe: 'status-igual' }
}

async function buscarJson(nomeArquivo: string) {
  for (const branch of BRANCHES) {
    for (const pasta of PASTAS) {
      const url = `https://raw.githubusercontent.com/${REPO}/${branch}/${pasta}/${nomeArquivo}?t=${Date.now()}`
      try {
        const res = await fetch(url)
        if (res.ok) return await res.json()
      } catch {
        // tenta próximo
      }
    }
  }
  throw new Error(`Não encontrei ${nomeArquivo}`)
}

const perguntas = [
  ['/despesas', 'Quanto os deputados gastam?', 'Veja os gastos pagos com dinheiro público.'],
  ['/parlamentares', 'Quem são os deputados?', 'Procure por nome, estado ou partido.'],
  ['/bolso', 'O que mexe no meu bolso?', 'Votações sobre impostos, energia e combustível.'],
  ['/leis', 'Quais são as leis novas?', 'Veja o que foi aprovado e publicado.']
]

export default function InicioPage() {
  const [indicadores, setIndicadores] = useState<IndicadorProcessado[]>([])
  const [medidas, setMedidas] = useState<Medida[]>([])
  const [glossario, setGlossario] = useState<GlossarioItem[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  useEffect(() => {
    let ativo = true
    async function carregar() {
      setCarregando(true)
      setErro('')
      try {
        const [indJson, medJson, gloJson] = await Promise.all([
          buscarJson('indicadores.json').catch(() => []),
          buscarJson('medidas.json').catch(() => []),
          buscarJson('glossario.json').catch(() => [])
        ])

        if (!ativo) return

        const listaInd = extrairLista(indJson, ['itens', 'indicadores', 'dados'])
        const processados: IndicadorProcessado[] = listaInd.map((ind: any) => {
          const atual = Number(ind.valor ?? ind.valorAtual ?? ind.atual ?? 0)
          const antes = Number(ind.valorAntes ?? ind.valorAnterior ?? ind.antes ?? atual)
          const unidade = ind.unidade || ind.sufixo || ''
          const casas = ind.casas ?? 2
          const nome = ind.nome || ind.titulo || ind.id || 'Indicador'
          const status = ind.status
            ? ind.status
            : calcularStatus(atual, antes, ind.melhorQuando)

          const id = String(ind.id || nome).toLowerCase()
          const Icone =
            id.includes('selic') || id.includes('juro') ? PiggyBank :
            id.includes('pib') || id.includes('cresc') ? TrendingUp :
            id.includes('divida') || id.includes('dívida') ? Landmark :
            id.includes('tribut') || id.includes('imposto') ? Receipt :
            TrendingUp

          const refAntes = ind.referenciaAntes || ind.dataAntes || 'dez/2022'
          return {
            id,
            nome,
            valorFormatado: formatarValor(atual, unidade, casas),
            comparacao: `Era ${formatarValor(antes, unidade, casas)} em ${refAntes}`,
            status,
            explicacao: ind.dica || ind.explicacao || '',
            Icone
          }
        })

        const listaMed = extrairLista(medJson, ['itens', 'medidas', 'dados'])
        const medidasProc: Medida[] = listaMed.map((m: any, i: number) => ({
          id: String(m.id || i),
          ano: String(m.data || m.ano || '').slice(0, 4),
          titulo: m.titulo || m.nome || 'Medida',
          resumo: m.resumo || m.descricao || '',
          quemSente: m.quemSente || m.quem_sente || 'Não informado',
          situacao: m.statusTexto || m.situacao || m.status || 'Não informada',
          instrumento: m.instrumento || ''
        }))

        const listaGlo = extrairLista(gloJson, ['itens', 'glossario', 'termos', 'dados'])
        const glossarioProc: GlossarioItem[] = listaGlo.map((g: any, i: number) => ({
          termo: g.termo || g.nome || g.titulo || `Termo ${i + 1}`,
          definicao: g.definicao || g.descricao || g.significado || ''
        }))

        setIndicadores(processados)
        setMedidas(medidasProc)
        setGlossario(glossarioProc)
      } catch {
        if (ativo) setErro('Não foi possível carregar os dados atualizados do Raio-X do Brasil.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => { ativo = false }
  }, [])

  return (
    <main className="inicio-page">
      <header className="facil-topo">
        <h1>Veja o que os políticos fazem em seu nome</h1>
        <p>Quanto gastam, como votam e o que muda na sua vida. Explicado sem palavras difíceis.</p>
      </header>

      <section aria-labelledby="facil-titulo">
        <h2 id="facil-titulo">O que você quer saber?</h2>
        <ul className="facil-perguntas">
          {perguntas.map(([para, pergunta, resposta]) => (
            <li key={para}>
              <Link to={para}>
                <strong>{pergunta}</strong>
                <span>{resposta}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="facil-quem">
        <h2>Quem faz o quê</h2>
        <dl>
          <dt>Deputado</dt><dd>Representa a população. Cria e vota leis.</dd>
          <dt>Senador</dt><dd>Representa o seu estado. Também cria e revisa leis.</dd>
          <dt>Projeto</dt><dd>Uma ideia de lei. Ainda não vale.</dd>
          <dt>Lei</dt><dd>Um projeto aprovado e publicado. Algumas só começam a valer depois.</dd>
        </dl>
      </section>

      {carregando && (
        <p className="inicio-carregando">
          <RefreshCw size={16} /> Buscando dados atualizados...
        </p>
      )}

      {erro && (
        <div className="inicio-aviso">
          <AlertTriangle size={18} /> {erro}
        </div>
      )}

      {!carregando && (
        <>
          <section className="inicio-resumo">
            <h2>Como o país está, comparado a dezembro de 2022</h2>
            <p>
              Fonte: projeto Raio-X do Brasil (GitHub).
              <span className="legenda-verde"> Verde quando melhorou</span>,
              <span className="legenda-vermelha"> vermelho quando piorou</span> e
              <span className="legenda-cinza"> cinza quando depende do ponto de vista</span>.
            </p>

            {indicadores.length === 0 && (
              <p>Os números não carregaram agora. Tente atualizar a página.</p>
            )}

            {indicadores.length > 0 && (
              <div className="inicio-grid">
                {indicadores.map(ind => {
                  const info = statusInfo(ind.status)
                  const Icone = ind.Icone
                  return (
                    <article key={ind.id} className={`inicio-card ${info.classe}`}>
                      <div className="inicio-card-topo">
                        <Icone size={22} />
                        <span className={`inicio-status ${info.classe}`}>{info.texto}</span>
                      </div>
                      <h3>{ind.nome}</h3>
                      <strong className="inicio-valor">{ind.valorFormatado}</strong>
                      <span className="inicio-comparacao">{ind.comparacao}</span>
                      {ind.explicacao && <p className="inicio-explicacao">{ind.explicacao}</p>}
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {medidas.length > 0 && (
            <section className="inicio-impostos">
              <h2>O que mudou nos impostos</h2>
              <p>Medidas que criaram, aumentaram ou reduziram tributos. Clique para entender quem sente no bolso.</p>
              <div className="inicio-impostos-lista">
                {medidas.map(m => (
                  <details key={m.id} className="inicio-imposto-card">
                    <summary>
                      <span className="inicio-imposto-ano">{m.ano || '—'}</span>
                      <strong>{m.titulo}</strong>
                    </summary>
                    <div className="inicio-imposto-corpo">
                      {m.resumo && <p>{m.resumo}</p>}
                      <p><strong>Quem sente:</strong> {m.quemSente}</p>
                      <p><strong>Situação:</strong> {m.situacao}</p>
                      {m.instrumento && <p><strong>Instrumento:</strong> {m.instrumento}</p>}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

          {glossario.length > 0 && (
            <section className="inicio-glossario">
              <h2>Palavras difíceis, explicadas</h2>
              <p>Termos e siglas explicados de forma simples.</p>
              <div className="inicio-glossario-lista">
                {glossario.map(item => (
                  <details key={item.termo} className="inicio-glossario-card">
                    <summary>
                      <BookOpen size={16} />
                      <strong>{item.termo}</strong>
                    </summary>
                    <div className="inicio-glossario-corpo">
                      <p>{item.definicao}</p>
                    </div>
                  </details>
                ))}
              </div>
            </section>
          )}

          <section className="inicio-bolso">
            <div className="inicio-bolso-texto">
              <h2>Decisões que mexem no seu bolso</h2>
              <p>
                Veja como deputados e senadores votaram em projetos que afetam
                impostos, combustíveis, energia, tarifas e o orçamento.
              </p>
            </div>
            <Link to="/bolso" className="inicio-botao-bolso">
              Ver votações que mexem no bolso <ArrowRight size={18} />
            </Link>
          </section>
        </>
      )}
    </main>
  )
}