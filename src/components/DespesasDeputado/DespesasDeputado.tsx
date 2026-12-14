
import { useState } from 'react'
import { Wallet, Receipt, CalendarDays, FileText } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  CartesianGrid, ResponsiveContainer
} from 'recharts'
import { useDespesas } from '../../hooks/useDespesas'
import GraficoCategorias from './GraficoCategorias'
import './DespesasDeputado.css'

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL'
})

const anoAtual = new Date().getFullYear()
const anos = Array.from({ length: anoAtual - 2008 + 1 }, (_, i) => anoAtual - i)

const meses = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril',
  'Maio', 'Junho', 'Julho', 'Agosto',
  'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]

const formatarData = (data: string | null) =>
  data ? data.slice(0, 10).split('-').reverse().join('/') : 'Não informada'

export default function DespesasDeputado({ id }: { id: string }) {
  const [ano, setAno] = useState(anoAtual)
  const [mes, setMes] = useState(0)
  const { data = [], isPending, isError, refetch } = useDespesas(id, ano)

  const despesas = data.filter(d => !mes || d.mes === mes)
  const total = despesas.reduce((soma, d) => soma + d.valorLiquido, 0)

  const gastosMensais = meses.map((m, i) => ({
    mes: m.slice(0, 3),
    valor: data.reduce((soma, d) =>
      soma + (d.mes === i + 1 ? d.valorLiquido : 0), 0)
  }))

  const indicadores = [
    { titulo: 'Total de despesas', valor: moeda.format(total), icon: Wallet },
    { titulo: 'Registros de despesas', valor: despesas.length, icon: Receipt },
    { titulo: 'Período consultado', valor: mes ? `${meses[mes - 1]}/${ano}` : ano, icon: CalendarDays }
  ]

  return (
    <section className="despesas-section">
      <h2>Despesas parlamentares</h2>
      <p>Despesas registradas na cota parlamentar.</p>

      <div className="despesas-filters">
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

      {isPending && <p>Carregando despesas...</p>}

      {isError && (
        <div role="alert">
          <p>Erro ao carregar despesas.</p>
          <button onClick={() => refetch()}>Tentar novamente</button>
        </div>
      )}

      {!isPending && !isError && (
        <>
          <div className="despesas-grid">
            {indicadores.map(({ titulo, valor, icon: Icon }) => (
              <article className="despesa-card" key={titulo}>
                <Icon size={24} />
                <span>{titulo}</span>
                <strong>{valor}</strong>
              </article>
            ))}
          </div>

          <div className="despesas-grafico">
            <h3>Evolução mensal das despesas</h3>
            <p>Valores líquidos registrados em {ano}, independentemente do mês selecionado.</p>

            {data.length ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={gastosMensais}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="mes" />
                  <YAxis width={85}
                    tickFormatter={v => `R$ ${Number(v).toLocaleString('pt-BR')}`} />
                  <Tooltip
                    formatter={v => moeda.format(Number(v))}
                    cursor={{ fill: '#f1f5f9' }}
                  />
                  <Bar dataKey="valor" name="Despesas"
                    fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <p>Nenhuma despesa encontrada neste ano.</p>}
          </div>

          <GraficoCategorias despesas={despesas} />

          <div className="despesas-historico">
            <h3>Histórico de despesas</h3>
            <p>{despesas.length} registros encontrados</p>

            {despesas.length ? (
              <div className="despesas-table-wrapper">
                <table className="despesas-table">
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Categoria</th>
                      <th>Fornecedor</th>
                      <th>Valor líquido</th>
                      <th>Documento</th>
                    </tr>
                  </thead>

                  <tbody>
                    {despesas.map((d, i) => (
                      <tr key={`${d.codDocumento}-${i}`}>
                        <td>{formatarData(d.dataDocumento)}</td>
                        <td>{d.tipoDespesa}</td>
                        <td>{d.nomeFornecedor || 'Não informado'}</td>
                        <td>{moeda.format(d.valorLiquido)}</td>
                        <td>
                          {d.urlDocumento && /^https?:\/\//i.test(d.urlDocumento) ? (
                            <a href={d.urlDocumento} target="_blank" rel="noreferrer">
                              <FileText size={16} /> Visualizar
                            </a>
                          ) : 'Indisponível'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p>Nenhuma despesa encontrada no período.</p>}
          </div>
        </>
      )}
    </section>
  )
}
