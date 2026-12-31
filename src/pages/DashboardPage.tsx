import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Wallet, Users, FileText, ArrowRight } from 'lucide-react'
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts'
import Header from '../components/Header/Header'
import { useAnosRanking, useRanking } from '../hooks/useRanking'
import { resumirRanking } from '../utils/resumoRanking'
import '../styles/Dashboard.css'

const moeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency', currency: 'BRL'
})

const compacto = new Intl.NumberFormat('pt-BR', {
  notation: 'compact', maximumFractionDigits: 1
})

function GraficoRanking({ titulo, dados }: {
  titulo: string
  dados: { nome: string; valor: number }[]
}) {
  return (
    <section className="dashboard-painel">
      <h2>{titulo}</h2>

      {!dados.length ? <p>Nenhum registro disponível.</p> : (
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={dados} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" tickFormatter={v => compacto.format(v)}
              domain={['auto', 'auto']} />
            <YAxis type="category" dataKey="nome" width={90} />
            <Tooltip formatter={v => moeda.format(Number(v))} />
            <Bar dataKey="valor" name="Despesas" fill="var(--color-chart-1)" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </section>
  )
}

export default function DashboardPage() {
  const [ano, setAno] = useState(0)
  const consultaAnos = useAnosRanking()
  const anos = consultaAnos.data ?? []
  const selecionado = anos.includes(ano) ? ano : anos[0] ?? 0
  const consulta = useRanking(selecionado)
  const base = consulta.data

  const resumo = useMemo(
    () => base ? resumirRanking(base) : null, [base]
  )

  const indicadores = resumo ? [
    { titulo: 'Total de despesas', valor: moeda.format(resumo.total), icon: Wallet },
    { titulo: 'Parlamentares com registros', valor: resumo.parlamentares.toLocaleString('pt-BR'), icon: Users },
    { titulo: 'Registros de despesas', valor: resumo.quantidade.toLocaleString('pt-BR'), icon: FileText }
  ] : []

  return (
    <>
      <Header
        title="Painel de despesas"
        description="Acompanhe os valores da cota parlamentar por ano, estado e partido."
      />

      <main className="page-content">
        <div className="dashboard-toolbar">
          <select aria-label="Ano" value={selecionado}
            disabled={!anos.length}
            onChange={e => setAno(Number(e.target.value))}>
            {!anos.length && <option value={0}>Sem anos disponíveis</option>}
            {anos.map(a => <option key={a} value={a}>{a}</option>)}
          </select>

          <Link to="/despesas">
            Ver ranking completo <ArrowRight size={18} />
          </Link>
        </div>

        {(consultaAnos.isPending ||
          (selecionado > 0 && consulta.isPending)) &&
          <p>Carregando despesas parlamentares...</p>}

        {consultaAnos.isError && (
          <div role="alert" className="dashboard-erro">
            <p>Não foi possível carregar os anos disponíveis.</p>
            <button onClick={() => consultaAnos.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {consulta.isError && (
          <div role="alert" className="dashboard-erro">
            <p>Não foi possível carregar as despesas.</p>
            <button onClick={() => consulta.refetch()}>
              Tentar novamente
            </button>
          </div>
        )}

        {consultaAnos.isSuccess && !anos.length &&
          <p>Nenhum ano foi processado até o momento.</p>}

        {base && resumo && (
          <>
            <div className="dashboard-indicadores">
              {indicadores.map(({ titulo, valor, icon: Icon }) => (
                <article key={titulo}>
                  <Icon size={24} />
                  <span>{titulo}</span>
                  <strong>{valor}</strong>
                </article>
              ))}
            </div>

            <section className="dashboard-painel">
              <h2>Evolução mensal das despesas - {selecionado}</h2>

              {!resumo.quantidade ? <p>Nenhum registro disponível.</p> : (
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={resumo.mensal}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis tickFormatter={v => compacto.format(v)} />
                    <Tooltip formatter={v => moeda.format(Number(v))} />
                    <Line type="linear" dataKey="valor" name="Despesas"
                      stroke="var(--color-chart-1)" strokeWidth={3}
                      dot={{ r: 3 }} connectNulls={false} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </section>

            <div className="dashboard-graficos">
              <GraficoRanking titulo="10 estados com maiores despesas"
                dados={resumo.estados} />

              <GraficoRanking titulo="10 partidos com maiores despesas"
                dados={resumo.partidos} />
            </div>

            <div className="dashboard-atalhos">
              <Link to="/parlamentares">Consultar parlamentares <ArrowRight size={18} /></Link>
              <Link to="/comparador">Comparar parlamentares <ArrowRight size={18} /></Link>
              <Link to="/despesas">Ranking de despesas <ArrowRight size={18} /></Link>
            </div>

            <div className="dashboard-nota">
              <p>Base processada em {new Date(base.atualizadoEm).toLocaleString('pt-BR')}.</p>
              <p>
                {base.processados.toLocaleString('pt-BR')} registros processados;
                {' '}{base.semIdentificador.toLocaleString('pt-BR')} sem identificação válida;
                {' '}{base.invalidos.toLocaleString('pt-BR')} inválidos.
              </p>
              <p>
                Os valores correspondem às despesas líquidas da cota parlamentar
                com identificação válida, sem ajuste pela inflação.
                Não representam todos os gastos públicos.
              </p>
              <p>
                As filiações partidárias correspondem aos registros da base anual,
                não necessariamente à data de cada despesa.
              </p>
              <a href="https://dadosabertos.camara.leg.br/"
                target="_blank" rel="noreferrer">
                Fonte: Dados Abertos da Câmara dos Deputados
              </a>
            </div>
          </>
        )}
      </main>
    </>
  )
}