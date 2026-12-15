
import { Link, useParams } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import Header from '../components/Header/Header'
import DespesasDeputado from '../components/DespesasDeputado/DespesasDeputado'
import HistoricoDeputado from '../components/HistoricoDeputado/HistoricoDeputado'
import { useDeputado } from '../hooks/useDeputado'
import '../styles/DeputadoPerfil.css'

export default function DeputadoPerfil() {
  const { id = '' } = useParams()
  const { data, isPending, isError } = useDeputado(id)
  const deputado = data?.ultimoStatus

  const informacoes = [
    ['Nome civil', data?.nomeCivil],
    ['Nascimento', data?.dataNascimento?.split('-').reverse().join('/')],
    ['Naturalidade', [data?.municipioNascimento, data?.ufNascimento].filter(Boolean).join(' - ')],
    ['Escolaridade', data?.escolaridade],
    ['Última situação registrada', deputado?.situacao],
    ['E-mail', deputado?.gabinete?.email || deputado?.email],
    ['Telefone', deputado?.gabinete?.telefone]
  ]

  return (
    <>
      <Header title="Perfil parlamentar"
        description="Informações oficiais do deputado federal." />

      <main className="page-content">
        <Link to="/parlamentares" className="perfil-voltar">
          <ArrowLeft size={18} /> Voltar aos parlamentares
        </Link>

        {isPending && <p>Carregando perfil...</p>}
        {isError && <p>Erro ao carregar o perfil.</p>}

        {data && deputado && (
          <>
            <section className="perfil-card">
              <div className="perfil-identidade">
                {deputado.urlFoto && (
                  <img src={deputado.urlFoto}
                    alt={deputado.nome || data.nomeCivil || 'Parlamentar'} />
                )}

                <div>
                  <h2>{deputado.nome || data.nomeCivil || 'Nome não informado'}</h2>
                  <p>
                    {deputado.siglaPartido || 'Partido não informado'} -
                    {' '}{deputado.siglaUf || 'UF não informada'}
                  </p>
                </div>
              </div>

              <dl className="perfil-dados">
                {informacoes.map(([titulo, valor]) => (
                  <div key={titulo}>
                    <dt>{titulo}</dt>
                    <dd>{valor || 'Não informado'}</dd>
                  </div>
                ))}
              </dl>

              <a className="perfil-fonte"
                href={`https://www.camara.leg.br/deputados/${id}`}
                target="_blank" rel="noreferrer">
                Consultar perfil oficial na Câmara
              </a>
            </section>

            <HistoricoDeputado id={id} />
            <DespesasDeputado id={id} />
          </>
        )}
      </main>
    </>
  )
}
