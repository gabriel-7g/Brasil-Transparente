
import { useState } from 'react'
import { Link } from 'react-router'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  CartesianGrid, ResponsiveContainer, ReferenceLine
} from 'recharts'
import Header from '../components/Header/Header'
import { useDeputados } from '../hooks/useDeputados'
import { useDespesas } from '../hooks/useDespesas'
import type { Deputado } from '../types/deputado'
import type { Despesa } from '../types/despesa'
import '../styles/Comparador.css'

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL'
})

const anoAtual = new Date().getFullYear()
const anos = Array.from({ length: anoAtual - 2007 }, (_, i) => anoAtual - i)

const legislaturas = Array.from({ length: 7 }, (_, i) => ({
  id: 57 - i,
  inicio: 2023 - i * 4,
  fim: 2027 - i * 4
}))

const meses = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril',
  'Maio', 'Junho', 'Julho', 'Agosto',
  'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const somar = (despesas: Despesa[]) =>
  despesas.reduce((total, d) => total + d.valorLiquido, 0)

function agruparDeputados(dados: Deputado[]) {
  const grupos = new Map<number, {
    deputado: Deputado
    vinculos: Set<string>
  }>()

  for (const d of dados) {
    const grupo = grupos.get(d.id) ?? {
      deputado: d,
      vinculos: new Set<string>()
    }

    if (grupo.deputado.nome === 'Nome não informado' && d.nome)
      grupo.deputado = d

    grupo.vinculos.add(`${d.siglaPartido} - ${d.siglaUf}`)
    grupos.set(d.id, grupo)
  }

  return [...grupos.values()].sort((a, b) =>
    a.deputado.nome.localeCompare(b.deputado.nome, 'pt-BR')
  )
}

function agruparCategorias(despesas: Despesa[]) {
  const categorias = new Map<string, number>()

  for (const d of despesas) {
    const nome = d.tipoDespesa || 'Não informada'
    categorias.set(nome, (categorias.get(nome) ?? 0) + d.valorLiquido)
  }

  return categorias
}

function valorMensal(despesas: Despesa[], mes: number) {
  const registros = despesas.filter(d => d.mes === mes)
  return registros.length ? somar(registros) : null
}

type GraficoProps = {
  titulo: string
  dados: { rotulo: string; a: number | null; b: number | null }[]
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
                  <ReferenceLine x={0} stroke="#94a3b8" />
                </>
              ) : (
                <>
                  <XAxis dataKey="rotulo" />
                  <YAxis width={90} tickFormatter={formatar} />
                  <ReferenceLine y={0} stroke="#94a3b8" />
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
  const [legA, setLegA] = useState(0)
  const [legB, setLegB] = useState(0)
  const [idA, setIdA] = useState('')
  const [idB, setIdB] = useState('')
  const [anoA, setAnoA] = useState(anoAtual)
  const [anoB, setAnoB] = useState(0)
  const [mes, setMes] = useState(0)

  const segundoAno = anoB || anoA

  const listaA = useDeputados(legA || undefined)
  const listaB = useDeputados(legB || undefined)

  const deputadosA = agruparDeputados(listaA.data ?? [])
  const deputadosB = agruparDeputados(listaB.data ?? [])

  const deputadoA = deputadosA.find(d => String(d.deputado.id) === idA)
  const deputadoB = deputadosB.find(d => String(d.deputado.id) === idB)

  const consultaA = useDespesas(idA, anoA)
  const consultaB = useDespesas(idB, segundoAno)

  const dadosA = consultaA.data ?? []
  const dadosB = consultaB.data ?? []

  const despesasA = dadosA.filter(d => !mes || d.mes === mes)
  const despesasB = dadosB.filter(d => !mes || d.mes === mes)

  const totalA = somar(despesasA)
  const totalB = somar(despesasB)

  const categoriasA = agruparCategorias(despesasA)
  const categoriasB = agruparCategorias(despesasB)

  const categorias = [...new Set([
    ...categoriasA.keys(), ...categoriasB.keys()
  ])].map(rotulo => ({
    rotulo,
    a: despesasA.length ? categoriasA.get(rotulo) ?? 0 : null,
    b: despesasB.length ? categoriasB.get(rotulo) ?? 0 : null
  })).sort((a, b) =>
    ((b.a ?? 0) + (b.b ?? 0)) - ((a.a ?? 0) + (a.b ?? 0))
  )

  const mensal = meses.map((m, i) => ({
    rotulo: m.slice(0, 3),
    a: valorMensal(dadosA, i + 1),
    b: valorMensal(dadosB, i + 1)
  }))

  const seletores = [
    {
      titulo: 'Primeiro parlamentar',
      legislatura: legA,
      setLeg: setLegA,
      id: idA,
      setId: setIdA,
      outro: idB,
      deputados: deputadosA,
      consulta: listaA
    },
    {
      titulo: 'Segundo parlamentar',
      legislatura: legB,
      setLeg: setLegB,
      id: idB,
      setId: setIdB,
      outro: idA,
      deputados: deputadosB,
      consulta: listaB
    }
  ]

  return (
    <>
      <Header title="Comparador histórico"
        description="Compare parlamentares de diferentes legislaturas." />

      <main className="page-content">
        <div className="comparador-filtros">
          {seletores.map(s => (
            <label key={s.titulo}>
              Legislatura - {s.titulo}

              <select value={s.legislatura} onChange={e => {
                s.setLeg(Number(e.target.value))
                s.setId('')
              }}>
                <option value={0}>Atualmente em exercício</option>

                {legislaturas.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.id}ª Legislatura ({l.inicio} - {l.fim})
                  </option>
                ))}
              </select>
            </label>
          ))}

          {seletores.map(s => (
            <label key={s.titulo}>
              {s.titulo}

              <select value={s.id}
                disabled={s.consulta.isPending || s.consulta.isError}
                onChange={e => s.setId(e.target.value)}>
                <option value="">Selecione um parlamentar</option>

                {s.deputados.map(({ deputado: d }) => (
                  <option key={d.id} value={d.id}
                    disabled={String(d.id) === s.outro}>
                    {d.nome}
                  </option>
                ))}
              </select>

              {s.consulta.isPending && <span>Carregando parlamentares...</span>}
              {s.consulta.isError && <span>Erro ao carregar parlamentares.</span>}
            </label>
          ))}

          <label>
            Ano do primeiro parlamentar
            <select value={anoA} onChange={e => setAnoA(Number(e.target.value))}>
              {anos.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>

          <label>
            Ano do segundo parlamentar
            <select value={anoB} onChange={e => setAnoB(Number(e.target.value))}>
              <option value={0}>Mesmo ano do primeiro</option>
              {anos.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>

          <label>
            Mês consultado
            <select value={mes} onChange={e => setMes(Number(e.target.value))}>
              <option value={0}>Todos os meses</option>

              {meses.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
          </label>
        </div>

        {(!idA || !idB) && (
          <p>Selecione dois parlamentares para iniciar a comparação.</p>
        )}

        {idA && idB && (consultaA.isPending || consultaB.isPending) && (
          <p>Carregando despesas parlamentares...</p>
        )}

        {idA && idB && (consultaA.isError || consultaB.isError) && (
          <p role="alert">Não foi possível carregar todas as despesas.</p>
        )}

        {deputadoA && deputadoB && consultaA.isSuccess && consultaB.isSuccess && (
          <>
            <div className="comparador-cards">
              {[
                { grupo: deputadoA, total: totalA, registros: despesasA.length, ano: anoA },
                { grupo: deputadoB, total: totalB, registros: despesasB.length, ano: segundoAno }
              ].map(({ grupo, total, registros, ano }) => {
                const d = grupo.deputado

                return (
                  <article className="comparador-card" key={d.id}>
                    {d.urlFoto && <img src={d.urlFoto} alt={d.nome} />}

                    <h3>{d.nome}</h3>
                    <p>{[...grupo.vinculos].join(' | ')}</p>

                    <span>Total de despesas - {ano}</span>
                    <strong>{registros ? moeda.format(total) : 'Sem registros'}</strong>
                    <p>{registros} registros de despesas</p>

                    <Link to={`/parlamentares/${d.id}`}>
                      Ver perfil parlamentar
                    </Link>
                  </article>
                )
              })}
            </div>

            <section className="comparador-diferenca">
              <p>Diferença absoluta entre os valores</p>
              <strong>
                {despesasA.length && despesasB.length
                  ? moeda.format(Math.abs(totalA - totalB))
                  : 'Dados insuficientes'}
              </strong>
            </section>

            {!!(dadosA.length || dadosB.length) && (
              <Grafico
                titulo={`Comparação mensal - ${anoA} e ${segundoAno}`}
                dados={mensal}
                nomes={[
                  `${deputadoA.deputado.nome} (${anoA})`,
                  `${deputadoB.deputado.nome} (${segundoAno})`
                ]}
              />
            )}

            {!!categorias.length && (
              <Grafico
                titulo="Comparação por categoria no período selecionado"
                dados={categorias}
                nomes={[
                  `${deputadoA.deputado.nome} (${anoA})`,
                  `${deputadoB.deputado.nome} (${segundoAno})`
                ]}
                horizontal
              />
            )}

            <p className="comparador-nota">
              Os vínculos partidários correspondem à listagem selecionada.
              Os valores representam despesas líquidas da cota parlamentar,
              sem correção monetária pela inflação.
              O gráfico mensal apresenta os anos completos.
              A ausência de registros não significa necessariamente ausência de gastos.
            </p>
          </>
        )}
      </main>
    </>
  )
}
