import {
  orientacoes, coresOrientacao, orientacaoPartido,
  declaracaoParlamentar, fontePartidos
} from '../../data/orientacaoPolitica'
import type { Orientacao, Casa } from '../../data/orientacaoPolitica'

export function FiltroOrientacao({ titulo, valor, alterar }: {
  titulo: string
  valor: string
  alterar: (valor: string) => void
}) {
  return (
    <label>
      {titulo}
      <select value={valor} onChange={e => alterar(e.target.value)}>
        <option value="">Todos</option>
        {orientacoes.map(item => <option key={item}>{item}</option>)}
      </select>
    </label>
  )
}

export function EtiquetaOrientacao({ valor }: { valor: Orientacao }) {
  const cores = coresOrientacao[valor]

  return (
    <span style={{
      display: 'inline-block',
      background: cores.fundo,
      color: cores.texto,
      padding: '5px 9px',
      borderRadius: 6,
      fontSize: 12,
      fontWeight: 600
    }}>
      {valor}
    </span>
  )
}

export function OrientacaoPartido({ sigla }: { sigla?: string | null }) {
  return (
    <div>
      <EtiquetaOrientacao valor={orientacaoPartido(sigla)} />
      <small>
        {' '}<a href={fontePartidos} target="_blank" rel="noreferrer">
          INESC 2024
        </a>
      </small>
    </div>
  )
}

export function OrientacaoParlamentar({ casa, id, partido }: {
  casa: Casa
  id: string | number
  partido?: string | null
}) {
  const declaracao = declaracaoParlamentar(casa, id)

  return (
    <div style={{ display: 'grid', gap: 8, fontSize: 12 }}>
      <div>
        Partido: <EtiquetaOrientacao valor={orientacaoPartido(partido)} />
      </div>

      <div>
        Pessoal: <EtiquetaOrientacao
          valor={declaracao?.orientacao ?? 'Não classificado'} />
      </div>

      {declaracao && (
        <a href={declaracao.fonte} target="_blank" rel="noreferrer">
          Declaração de {declaracao.data}
        </a>
      )}

      <small>
        <a href={fontePartidos} target="_blank" rel="noreferrer">
          Metodologia partidária
        </a>
      </small>
    </div>
  )
}
