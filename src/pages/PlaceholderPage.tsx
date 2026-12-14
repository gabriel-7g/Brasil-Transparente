import Header from '../components/Header/Header'

export default function PlaceholderPage({ title }: { title: string }) {
  return (
    <>
      <Header title={title} description="Dados públicos do Brasil." />

      <main className="page-content">
        <p>Página em desenvolvimento.</p>
      </main>
    </>
  )
}