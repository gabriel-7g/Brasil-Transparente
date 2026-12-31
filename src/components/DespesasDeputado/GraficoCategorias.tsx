import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, Cell
} from 'recharts'
import './DespesasDeputado.css'

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

type Despesa = {
  tipoDespesa?: string
  valorLiquido: number
}

export default function GraficoCategorias({ despesas }: { despesas: Despesa[] }) {
  const categorias = new Map<string, number>()

  despesas.forEach(d => {
    const categoria = d.tipoDespesa || 'Não informada'
    categorias.set(categoria, (categorias.get(categoria) ?? 0) + d.valorLiquido)
  })

  const dados = Array.from(categorias, ([categoria, valor]) => ({
    categoria,
    valor: Math.abs(valor),
    negativo: valor < 0
  })).sort((a, b) => b.valor - a.valor)

  return (
    <div className="grafico-categorias">
      <h3>Despesas por categoria</h3>
      <p>Distribuição dos valores líquidos no período selecionado.</p>

      {dados.length ? (
        <>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={dados} layout="vertical" margin={{ left: 150 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type="number"
                tickFormatter={v => moeda.format(Number(v))}
              />
              <YAxis
                type="category"
                dataKey="categoria"
                width={150}
                tickFormatter={v => (v.length > 25 ? `${v.slice(0, 25)}...` : v)}
              />
              <Tooltip formatter={v => moeda.format(Number(v))} />
              <Bar dataKey="valor" fill="var(--color-chart-1)">
                {dados.map((entry, index) => (
                  <Cell
                    key={index}
                    fill={entry.negativo ? 'var(--color-accent)' : 'var(--color-chart-1)'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          <p className="grafico-categorias-nota">
            Barras laranja representam estornos ou devoluções (valor líquido negativo).
          </p>
        </>
      ) : (
        <p>Nenhuma despesa encontrada no período.</p>
      )}
    </div>
  )
}