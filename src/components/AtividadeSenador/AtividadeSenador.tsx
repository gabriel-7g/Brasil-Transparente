import { useState } from 'react'
import { FileText, Vote, ArrowUpRight, Search } from 'lucide-react'
import {
  useProposicoesSenador, useVotacoesSenador
} from '../../hooks/useAtividadeSenador'
import {
  normalizar, formatarData, classeVoto
} from '../../utils/votacoes'
import '../../styles/Legislativo.css'
import '../../styles/Votacoes.css'
import '../../styles/SenadorPerfil.css'

type Aba = 'proposicoes' | 'votacoes'

export default function AtividadeSenador({ id }: { id: string }) {
  const [aba, setAba] = useState<Aba | null>(null)
  const [ano, setAno] = useState(new Date().getFullYear())
  const [busca, setBusca] = useState('')
  const [limite, setLimite] = useState(10)

  const proposicoes = useProposicoesSenador(id, ano, aba === 'proposicoes')
  const votacoes = useVotacoesSenador(id, ano, aba === 'votacoes')

  const consulta = aba === 'proposicoes' ? proposicoes : votacoes
  const registros = consulta.data ?? []

  const filtrados = registros.filter(item =>
    normalizar(`${item.identificacao} ${item.descricao} ${item.voto ?? ''}`)
      .includes(normalizar(busca.trim()))
  )

  function selecionar(valor: Aba) {
    setAba(valor)
    setBusca('')
    setLimite(10)
  }

  return (
    <section className="legislativo-painel">
      <h2>Atividade legislativa</h2>

      <p>
        Consulte proposições de autoria ou coautoria e registros
        de votações disponibilizados pelo Senado Federal.
      </p>

      <div className="senador-abas">
        <button type="button" aria-pressed={aba === 'proposicoes'}
          onClick={() => selecionar('proposicoes')}>
          <FileText size={18} /> Proposições
        </button>

        <button type="button" aria-pressed={aba === 'votacoes'}
          onClick={() => selecionar('votacoes')}>
          <Vote size={18} /> Votações
        </button>
      </div>

      {aba && (
        <>
          <div className="legislativo-filtros senador-atividade-filtros">
            <label>
              Ano da consulta
              <select value={ano} onChange={e => {
                setAno(Number(e.target.value))
                setLimite(10)
              }}>
                {Array.from({ length: 20 }, (_, i) =>
                  new Date().getFullYear() - i
                ).map(valor => (
                  <option key={valor}>{valor}</option>
                ))}
              </select>
            </label>

            <label>
              <span><Search size={14} /> Pesquisar</span>
              <input value={busca}
                placeholder="Número, assunto ou voto..."
                onChange={e => {
                  setBusca(e.target.value)
                  setLimite(10)
                }} />
            </label>
          </div>

          {consulta.isPending ? (
            <p role="status">Carregando atividades...</p>
          ) : consulta.isError ? (
            <div className="legislativo-estado" role="alert">
              <p>Não foi possível carregar os registros.</p>
              <small>{consulta.error.message}</small>
              <button onClick={() => consulta.refetch()}>
                Tentar novamente
              </button>
            </div>
          ) : (
            <>
              <small aria-live="polite">
                {filtrados.length} de {registros.length} registros recebidos
              </small>

              <div className="votacoes-relacionadas">
                {filtrados.slice(0, limite).map((item, i) => (
                  <article key={`${item.id}-${i}`}>
                    <div className="votacoes-relacionadas-topo">
                      <strong>{item.identificacao}</strong>
                      <small>{formatarData(item.data)}</small>
                    </div>

                    <p>{item.descricao}</p>

                    {item.autoria && (
                      <small>Autoria informada: {item.autoria}</small>
                    )}

                    {item.voto && (
                      <div>
                        <span className={`votacoes-tag ${classeVoto(item.voto)}`}>
                          {item.voto}
                        </span>
                      </div>
                    )}

                    {item.url && (
                      <a href={item.url} target="_blank" rel="noreferrer">
                        Consultar dados oficiais <ArrowUpRight size={16} />
                      </a>
                    )}
                  </article>
                ))}
              </div>

              {!filtrados.length && (
                <p>Nenhum registro encontrado para esta consulta.</p>
              )}

              {limite < filtrados.length && (
                <button className="votacoes-mais"
                  onClick={() => setLimite(valor => valor + 10)}>
                  Exibir mais registros
                </button>
              )}
            </>
          )}
        </>
      )}

      <footer className="legislativo-nota">
        <p>
          As proposições podem incluir coautorias, requerimentos e outras
          matérias legislativas. A quantidade não indica sua relevância.
        </p>
        <p>
          A ausência de votos individuais não comprova ausência na sessão.
          Votações secretas não revelam a direção do voto.
        </p>
        <a href="https://www12.senado.leg.br/dados-abertos"
          target="_blank" rel="noreferrer">
          Fonte: Dados Abertos do Senado Federal
        </a>
      </footer>
    </section>
  )
}
