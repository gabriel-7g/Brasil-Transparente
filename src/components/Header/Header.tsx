import { Database } from 'lucide-react'
import './Header.css'

type HeaderProps = {
  title: string
  description: string
}

export default function Header({ title, description }: HeaderProps) {
  return (
    <header className="header">
      <div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>

      <a href="https://dadosabertos.camara.leg.br/"
         target="_blank" rel="noreferrer">
        <Database size={18} />
        Câmara dos Deputados
      </a>
    </header>
  )
}
