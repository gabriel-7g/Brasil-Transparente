import { Vote } from 'lucide-react'
import type { ModoVotacao } from '../../hooks/useFiltroVotacoes'

interface Props {
  valor: ModoVotacao
  alterar: (valor: ModoVotacao) => void
  pendente: boolean
  atualizando: boolean
  erro: boolean
  falhas: number
  tentarNovamente: () => unknown
}

export default function FiltroVotacoes({
  valor, alterar, pendente, atualizando,
  erro, falhas, tentarNovamente
}: Props) {
  return (
    <section className="legislativo-painel">
      <h2 className="votacoes-titulo">
        <Vote size={20} /> Disponibilidade de votações
      </h2>

      <div className="legislativo-filtros"
        style={{ gridTemplateColumns: 'minmax(0, 1fr)', margin: 0 }}>
        <label>
          Mostrar
          <select value={valor}
            onChange={e => alterar(e.target.value as ModoVotacao)}>
            <option value="todos">Todos os registros</option>
            <option value="votacoes">Somente com votações registradas</option>
            <option value="individuais">
              Somente com votos individuais disponíveis
            </option>
          </select>
        </label>
      </div>

      {(pendente || atualizando) && (
        <p role="status">Verificando registros oficiais de votação...</p>
      )}

      {(erro || falhas > 0) && (
        <div className="legislativo-estado" role="alert">
          <p>
            {falhas > 0
              ? `Não foi possível verificar ${falhas} matérias.`
              : 'Não foi possível concluir a verificação.'}
          </p>
          <button onClick={() => tentarNovamente()}>
            Tentar novamente
          </button>
        </div>
      )}

      <small>
        São consideradas as votações relacionadas disponibilizadas
        pela Câmara dos Deputados, incluindo deliberações acessórias.
      </small>
    </section>
  )
}