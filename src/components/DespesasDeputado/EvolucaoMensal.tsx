import { BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ResponsiveContainer, Legend } from 'recharts'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const meses = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

type Despesa = {
  valorLiquido?: number
  mes?: number | string
  dataDocumento?: string
  [k: string]: any
}

export default function EvolucaoMensal({
  despesas = [],
  ano = new Date().getFullYear(),
  mes,
}: {
  despesas: Despesa[]
  ano?: number | string
  mes?: string
}) {
  const valores = despesas.map(d => Number(d.valorLiquido ?? 0))
  const gastos = valores.filter(v => v > 0).reduce((a, b) => a + b, 0)
  const estornos = valores.filter(v => v < 0).reduce((a, b) => a + b, 0)
  const liquido = gastos + estornos

  const porMes = meses.map((nome, i) => {
    const doMes = despesas.filter(d => {
      const m = d.mes ?? (d.dataDocumento ? new Date(d.dataDocumento).getMonth() + 1 : 0)
      return Number(m) === i + 1
    })
    const vals = doMes.map(d => Number(d.valorLiquido ?? 0))
    const pos = vals.filter(v => v > 0).reduce((a, b) => a + b, 0)
    const neg = Math.abs(vals.filter(v => v < 0).reduce((a, b) => a + b, 0))
    return { mes: nome, gastos: pos, estornos: neg }
  })

  const tudoNegativo = gastos === 0 && estornos > 0

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 20 }}>
        <div style={{ padding: 16, border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <span style={{ fontSize: 13, color: '#475569' }}>Total de gastos (pago)</span>
          <strong style={{ display: 'block', fontSize: 24, color: 'var(--color-primary-text)' }}>{brl.format(gastos)}</strong>
          {estornos > 0 && (
            <small style={{ color: '#c2410c' }}>
              Devolvido/estornado: -{brl.format(estornos)} | Saldo líquido: {brl.format(liquido)}
            </small>
          )}
        </div>

        <div style={{ padding: 16, border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <span style={{ fontSize: 13, color: '#475569' }}>Registros de despesas</span>
          <strong style={{ display: 'block', fontSize: 24 }}>{despesas.length}</strong>
        </div>

        <div style={{ padding: 16, border: '1px solid #e2e8f0', borderRadius: 12 }}>
          <span style={{ fontSize: 13, color: '#475569' }}>Período consultado</span>
          <strong style={{ display: 'block', fontSize: 24 }}>{mes && mes !== 'todos' ? `${mes}/${ano}` : ano}</strong>
        </div>
      </div>

      {tudoNegativo && (
        <div style={{ background: 'var(--color-warning-soft)', border: '1px solid var(--color-warning-border)', color: 'var(--color-warning-text)', padding: 12, borderRadius: 8, marginBottom: 16, fontSize: 14 }}>
          <strong>Atenção:</strong> todos os registros vieram com valor negativo ({brl.format(liquido)}). Isso indica estornos/devoluções ou sinal invertido nos dados da API.
        </div>
      )}

      <div style={{ background: 'var(--color-surface)', padding: 16, borderRadius: 12, border: '1px solid var(--color-border)' }}>
        <h3 style={{ margin: 0 }}>Evolução mensal das despesas</h3>
        <p style={{ margin: '4px 0 12px', fontSize: 13, color: 'var(--color-muted)' }}>
          <strong>Como ler:</strong> barra verde = gasto pago na cota; barra laranja = estorno/devolução (dinheiro que voltou).
        </p>

        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={porMes} margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="mes" />
            <YAxis tickFormatter={v => brl.format(Number(v)).replace(',00', '')} />
            <Tooltip
              formatter={(v, name) => [
                brl.format(Number(v)),
                name === 'gastos' ? 'Gasto pago' : 'Estorno / devolução',
              ]}
            />
            <Legend formatter={v => (v === 'gastos' ? 'Gasto pago (verde)' : 'Estorno / devolução (laranja)')} />
            <Bar dataKey="gastos" fill="#0d9488" radius={[4, 4, 0, 0]} />
            <Bar dataKey="estornos" fill="#f97316" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}