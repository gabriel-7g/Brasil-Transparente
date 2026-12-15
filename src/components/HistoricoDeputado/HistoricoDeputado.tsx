
import { History, Landmark, Users } from 'lucide-react'
import { useHistorico } from '../../hooks/useHistorico'
import type { HistoricoParlamentar } from '../../types/deputado'
import './HistoricoDeputado.css'

const obterData = (h: HistoricoParlamentar) =>
  h.dataHora || h.data || ''

const formatarData = (data: string) =>
  data ? data.slice(0, 10).split('-').reverse().join('/') : 'Data não informada'

function validarLegislatura(h: HistoricoParlamentar) {
  const data = obterData(h).slice(0, 10)
  const id = h.idLegislatura

  if (!data || !id || id < 51) return true

  const inicio = 1999 + (id - 51) * 4

  return data >= `${inicio}-02-01` && data < `${inicio + 4}-02-01`
}

export default function HistoricoDeputado({ id }: { id: string }) {
  const { data = [], isPending, isError, refetch } = useHistorico(id)

  const registros = data.filter(validarLegislatura)
  const chave = (h: HistoricoParlamentar) => JSON.stringify([
    obterData(h), h.idLegislatura, h.nome, h.siglaPartido,
    h.siglaUf, h.situacao, h.condicaoEleitoral, h.descricaoStatus
  ])

  const historico = [...new Map(registros.map(h => [chave(h), h])).values()]
    .sort((a, b) => obterData(b).localeCompare(obterData(a)))

  const partidos = [...new Set(historico.map(h => h.siglaPartido).filter(Boolean))]
  const legislaturas = [...new Set(historico.map(h => h.idLegislatura).filter(Boolean))]

  return (
    <section className="historico-parlamentar">
      <div className="historico-titulo">
        <History size={24} />
        <h2>Trajetória parlamentar</h2>
      </div>

      <p>Histórico de registros oficiais da Câmara dos Deputados.</p>

      {isPending && <p>Carregando histórico parlamentar...</p>}

      {isError && (
        <div role="alert">
          <p>Erro ao carregar histórico parlamentar.</p>
          <button onClick={() => refetch()}>Tentar novamente</button>
        </div>
      )}

      {!isPending && !isError && (
        <>
          <div className="historico-indicadores">
            <article>
              <Landmark size={24} />
              <span>Legislaturas registradas</span>
              <strong>{legislaturas.length}</strong>
            </article>

            <article>
              <Users size={24} />
              <span>Partidos registrados</span>
              <strong>{partidos.length}</strong>
            </article>
          </div>

          {!!partidos.length && (
            <div className="historico-partidos">
              <h3>Partidos registrados na carreira</h3>
              <div>
                {partidos.map(p => <span key={p}>{p}</span>)}
              </div>
            </div>
          )}

          <h3>Linha do tempo</h3>

          <ol className="historico-timeline">
            {historico.map(h => (
              <li key={chave(h)}>
                <time>{formatarData(obterData(h))}</time>

                <h4>
                  {h.idLegislatura
                    ? `${h.idLegislatura}ª Legislatura`
                    : 'Legislatura não informada'}
                </h4>

                <p>{h.nome || 'Nome parlamentar não informado'}</p>
                <p>Partido: {h.siglaPartido || 'Não informado'}</p>
                <p>Estado: {h.siglaUf || 'Não informado'}</p>
                <p>Situação: {h.situacao || 'Não informada'}</p>
                <p>Condição eleitoral: {h.condicaoEleitoral || 'Não informada'}</p>

                {h.descricaoStatus && <p>{h.descricaoStatus}</p>}
              </li>
            ))}
          </ol>

          {!historico.length && <p>Nenhum registro histórico encontrado.</p>}

          {registros.length !== data.length && (
            <p className="historico-nota">
              {data.length - registros.length} registros com datas incompatíveis
              com a legislatura foram desconsiderados.
            </p>
          )}

          <p className="historico-nota">
            Os registros históricos não comprovam necessariamente o exercício
            integral de um mandato.
          </p>
        </>
      )}
    </section>
  )
}
