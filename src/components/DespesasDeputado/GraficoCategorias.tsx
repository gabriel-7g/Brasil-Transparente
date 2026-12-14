import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer, ReferenceLine
} from 'recharts'
import type { Despesa } from '../../types/despesa'

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
})

export default function GraficoCategorias({ despesas }: { despesas: Despesa[] }) {
  const categorias = new Map<string, number>()

  despesas.forEach(d => {
    const categoria = d.tipoDespesa || 'Não informada'
    categorias.set(categoria, (categorias.get(categoria) ?? 0) + d.valorLiquido)
  })

  const dados = Array.from(categorias, ([categoria, valor]) => ({
    categoria, valor
  })).sort((a, b) => b.valor - a.valor)

  return (
    <div className="despesas-grafico">
      <h3>Despesas por categoria</h3>
      <p>Distribuição dos valores líquidos no período selecionado.</p>

      {dados.length ? (
        <ResponsiveContainer width="100%" height={Math.max(250, dados.length * 45)}>
          <BarChart data={dados} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number"
              domain={[
                min => Math.min(0, min),
                max => Math.max(0, max)
              ]}
              tickFormatter={v => `R$ ${Number(v).toLocaleString('pt-BR')}`} />
            <YAxis type="category" dataKey="categoria" width={200}
              interval={0}
              tickFormatter={v => v.length > 25 ? `${v.slice(0, 25)}...` : v} />
            <Tooltip formatter={v => moeda.format(Number(v))} />
            <ReferenceLine x={0} stroke="#94a3b8" />
            <Bar dataKey="valor" name="Despesas" fill="#059669" />
          </BarChart>
        </ResponsiveContainer>
      ) : <p>Nenhuma despesa encontrada no período.</p>}
    </div>
  )
}
