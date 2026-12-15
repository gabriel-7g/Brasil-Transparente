import { useState } from 'react'
import { Link } from 'react-router'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  CartesianGrid, ResponsiveContainer
} from 'recharts'
import Header from '../components/Header/Header'
import { useDeputados } from '../hooks/useDeputados'
import { useDespesas } from '../hooks/useDespesas'
import type { Despesa } from '../types/despesa'
import '../styles/Comparador.css'

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL'
})

const anoAtual = new Date().getFullYear()
const anos = Array.from({ length: anoAtual - 2007 }, (_, i) => anoAtual - i)

const meses = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril',
  'Maio', 'Junho', 'Julho', 'Agosto',
  'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const somar = (despesas: Despesa[]) =>
  despesas.reduce((total, d) => total + d.valorLiquido, 0)

function agrupar(despesas: Despesa[]) {
  const categorias = new Map<string, number>()

  despesas.forEach(d => {
    const nome = d.tipoDespesa || 'Não informada'
    categorias.set(nome, (categorias.get(nome) ?? 0) + d.valorLiquido)
  })

  return categorias
}

type GraficoProps = {
  titulo: string
  dados: { rotulo: string; a: number; b: number }[]
  nomes: [string, string]
  horizontal?: boolean
}

function Grafico({ titulo, dados, nomes, horizontal = false }: GraficoProps) {
  const formatar = (v: number) => `R$ ${Number(v).toLocaleString('pt-BR')}`

  return (
    <section className="comparador-painel">
      <h3>{titulo}</h3>

      <div className="comparador-scroll">
        <div className="comparador-area">
          <ResponsiveContainer width="100%"
            height={horizontal ? Math.max(300, dados.length * 55) : 320}>
            <BarChart data={dados} layout={horizontal ? 'vertical' : 'horizontal'}>
              <CartesianGrid strokeDasharray="3 3" />

              {horizontal ? (
                <>
                  <XAxis type="number" tickFormatter={formatar} />
                  <YAxis type="category" dataKey="rotulo" width={190}
                    interval={0}
                    tickFormatter={v => v.length > 25 ? `${v.slice(0, 25)}...` : v} />
                </>
              ) : (
                <>
                  <XAxis dataKey="rotulo" />
                  <YAxis width={90} tickFormatter={formatar} />
                </>
              )}

              <Tooltip formatter={v => moeda.format(Number(v))} />
              <Legend />
              <Bar dataKey="a" name={nomes[0]} fill="#059669" />
              <Bar dataKey="b" name={nomes[1]} fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  )
}

export default function ComparadorPage() {
  const { data = [], isPending, isError } = useDeputados()
  const [idA, setIdA] = useState('')
  const [idB, setIdB] = useState('')
  const [ano, setAno] = useState(anoAtual)
  const [mes, setMes] = useState(0)

  const consultaA = useDespesas(idA, ano)
  const consultaB = useDespesas(idB, ano)

  const deputados = [...data].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  const deputadoA = data.find(d => String(d.id) === idA)
  const deputadoB = data.find(d => String(d.id) === idB)

  const dadosA = consultaA.data ?? []
  const dadosB = consultaB.data ?? []

  const despesasA = dadosA.filter(d => !mes || d.mes === mes)
  const despesasB = dadosB.filter(d => !mes || d.mes === mes)

  const totalA = somar(despesasA)
  const totalB = somar(despesasB)

  const categoriasA = agrupar(despesasA)
  const categoriasB = agrupar(despesasB)

  const categorias = [...new Set([
    ...categoriasA.keys(), ...categoriasB.keys()
  ])].map(rotulo => ({
    rotulo,
    a: categoriasA.get(rotulo) ?? 0,
    b: categoriasB.get(rotulo) ?? 0
  })).sort((a, b) => (b.a + b.b) - (a.a + a.b))

  const mensal = meses.map((m, i) => ({
    rotulo: m.slice(0, 3),
    a: somar(dadosA.filter(d => d.mes === i + 1)),
    b: somar(dadosB.filter(d => d.mes === i + 1))
  }))

  const pronto = deputadoA && deputadoB &&
    consultaA.isSuccess && consultaB.isSuccess

  return (
    <>
      <Header title="Comparador"
        description="Compare as despesas de dois deputados federais." />

      <main className="page-content">
        <div className="comparador-filtros">
          {[
            { titulo: 'Primeiro deputado', id: idA, setId: setIdA, outro: idB },
            { titulo: 'Segundo deputado', id: idB, setId: setIdB, outro: idA }
          ].map(({ titulo, id, setId, outro }) => (
            <label key={titulo}>
              {titulo}
              <select value={id} onChange={e => setId(e.target.value)}>
                <option value="">Selecione um deputado</option>
                {deputados.map(d => (
                  <option key={d.id} value={d.id}
                    disabled={String(d.id) === outro}>
                    {d.nome} - {d.siglaPartido}/{d.siglaUf}
                  </option>
                ))}
              </select>
            </label>
          ))}

          <label>
            Ano
            <select value={ano} onChange={e => setAno(Number(e.target.value))}>
              {anos.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>

          <label>
            Mês
            <select value={mes} onChange={e => setMes(Number(e.target.value))}>
              <option value={0}>Todos os meses</option>
              {meses.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
          </label>
        </div>

        {isPending && <p>Carregando parlamentares...</p>}
        {isError && <p>Erro ao carregar parlamentares.</p>}

        {!isPending && !isError && (!idA || !idB) && (
          <p>Selecione dois deputados para iniciar a comparação.</p>
        )}

        {idA && idB && (consultaA.isPending || consultaB.isPending) && (
          <p>Carregando despesas parlamentares...</p>
        )}

        {idA && idB && (consultaA.isError || consultaB.isError) && (
          <p role="alert">Não foi possível carregar todas as despesas.</p>
        )}

        {pronto && (
          <>
            <div className="comparador-cards">
              {[
                { deputado: deputadoA, total: totalA, registros: despesasA.length },
                { deputado: deputadoB, total: totalB, registros: despesasB.length }
              ].map(({ deputado, total, registros }) => (
                <article className="comparador-card" key={deputado.id}>
                  <img src={deputado.urlFoto} alt={deputado.nome} />
                  <h3>{deputado.nome}</h3>
                  <p>{deputado.siglaPartido} - {deputado.siglaUf}</p>
                  <span>Total de despesas</span>
                  <strong>{moeda.format(total)}</strong>
                  <p>{registros} registros de despesas</p>
                  {!registros && <p>Sem registros no período.</p>}
                  <Link to={`/parlamentares/${deputado.id}`}>
                    Ver perfil parlamentar
                  </Link>
                </article>
              ))}
            </div>

            <section className="comparador-diferenca">
              <p>Diferença absoluta entre os valores</p>
              <strong>{moeda.format(Math.abs(totalA - totalB))}</strong>
            </section>

            {!!(dadosA.length || dadosB.length) && (
              <Grafico
                titulo={`Comparação mensal - ${ano} (ano completo)`}
                dados={mensal}
                nomes={[deputadoA.nome, deputadoB.nome]}
              />
            )}

            {!!categorias.length && (
              <Grafico
                titulo="Comparação por categoria no período selecionado"
                dados={categorias}
                nomes={[deputadoA.nome, deputadoB.nome]}
                horizontal
              />
            )}

            <p className="comparador-nota">
              Valores líquidos registrados na cota parlamentar.
              A ausência de registros não significa necessariamente ausência de gastos.
            </p>
          </>
        )}
      </main>
    </>
  )
}
