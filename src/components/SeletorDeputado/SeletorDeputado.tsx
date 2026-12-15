import { useState } from 'react'
import { Search } from 'lucide-react'
import type { Deputado } from '../../types/deputado'

type Props = {
  titulo: string
  deputados: {
    deputado: Deputado
    vinculos: Set<string>
  }[]
  id: string
  outro: string
  onChange: (id: string) => void
  carregando: boolean
  erro: boolean
}

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function SeletorDeputado({
  titulo, deputados, id, outro, onChange, carregando, erro
}: Props) {
  const [busca, setBusca] = useState('')
  const termo = normalizar(busca.trim())

  const encontrados = deputados.filter(({ deputado, vinculos }) =>
    String(deputado.id) !== outro &&
    normalizar(`${deputado.nome} ${[...vinculos].join(' ')}`).includes(termo)
  )

  const selecionado = deputados.find(d => String(d.deputado.id) === id)

  const opcoes = selecionado &&
    !encontrados.some(d => String(d.deputado.id) === id)
    ? [selecionado, ...encontrados]
    : encontrados

  return (
    <div className="seletor-deputado">
      <label>
        Pesquisar {titulo.toLowerCase()}

        <div className="comparador-busca">
          <Search size={18} />
          <input
            type="search"
            placeholder="Nome, partido ou estado..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            disabled={carregando || erro}
          />
        </div>
      </label>

      <label>
        {titulo}

        <select value={id}
          disabled={carregando || erro}
          onChange={e => {
            onChange(e.target.value)
            setBusca('')
          }}>
          <option value="">Selecione um parlamentar</option>

          {opcoes.map(({ deputado: d, vinculos }) => (
            <option key={d.id} value={d.id}>
              {d.nome} ({[...vinculos].join(' / ')})
            </option>
          ))}
        </select>
      </label>

      <small>
        {carregando
          ? 'Carregando parlamentares...'
          : erro
            ? 'Erro ao carregar parlamentares.'
            : `${encontrados.length} parlamentares encontrados`}
      </small>
    </div>
  )
}
