import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import {
  ArrowLeft, Landmark, Mail, Phone, MapPin, Calendar,
  Users, ExternalLink, RefreshCw, AlertTriangle,
  Building2, UserCheck, Clock, FileText
} from 'lucide-react'
import '../styles/SenadorPerfil.css'

const API_SENADO = '/senado-api'

type Suplente = {
  nome: string
  cargo: string
}

type Mandato = {
  participacao: string
  uf: string
  dataInicio: string
  dataFim: string
  periodoPrevisto: string
  legislaturas: string
  periodosExercicio: string[]
  suplentes: Suplente[]
}

type PerfilSenador = {
  id: string
  nome: string
  nomeCompleto: string
  partido: string
  uf: string
  foto: string
  email: string
  telefone: string
  endereco: string
  nascimento: string
  naturalidade: string
  casaLegislativa: string
  paginaOficial: string
  mandatos: Mandato[]
}

function normalizar(txt: string) {
  return (txt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function iniciais(nome: string) {
  const partes = (nome || '').trim().split(/\s+/).filter(Boolean)
  if (!partes.length) return '?'
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase()
  return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase()
}

function comoArray<T>(valor: T | T[] | undefined | null): T[] {
  if (!valor) return []
  return Array.isArray(valor) ? valor : [valor]
}

function formatarPeriodo(inicio?: string, fim?: string) {
  const i = inicio ? inicio.split('-').reverse().join('/') : ''
  const f = fim ? fim.split('-').reverse().join('/') : ''
  if (i && f) return `${i} a ${f}`
  if (i) return `${i} — Sem término informado`
  if (f) return `Até ${f}`
  return 'Não informado'
}

function extrairMandatos(p: any): Mandato[] {
  const lista = comoArray(p?.Mandatos?.Mandato)
  return lista.map((m: any) => {
    const part = m?.DescricaoParticipacao || 'Mandato'
    const uf = m?.UfParlamentar || p?.IdentificacaoParlamentar?.UfParlamentar || ''
    const dataInicio = m?.DataInicio || ''
    const dataFim = m?.DataFim || ''

    const legislaturas: string[] = []
    const n1 = m?.PrimeiraLegislaturaDoMandato?.NumeroLegislatura
    const n2 = m?.SegundaLegislaturaDoMandato?.NumeroLegislatura
    if (n1) legislaturas.push(String(n1))
    if (n2) legislaturas.push(String(n2))

    const periodoPrevisto =
      m?.PrimeiraLegislaturaDoMandato && m?.SegundaLegislaturaDoMandato
        ? `${formatarPeriodo(
            m.PrimeiraLegislaturaDoMandato.DataInicio,
            m.SegundaLegislaturaDoMandato.DataFim
          )}`
        : formatarPeriodo(dataInicio, dataFim)

    const periodos = comoArray(m?.PeriodosExercicio?.PeriodoExercicio).map((pe: any) =>
      formatarPeriodo(pe?.DataInicio, pe?.DataFim)
    )

    const suplentes = comoArray(m?.Suplentes?.Suplente).map((s: any) => {
      const ident = s?.IdentificacaoParlamentar || s
      return {
        nome: ident?.NomeParlamentar || ident?.NomeCompletoParlamentar || 'Sem nome',
        cargo: s?.DescricaoParticipacao || 'Suplente'
      }
    })

    return {
      participacao: part,
      uf,
      dataInicio,
      dataFim,
      periodoPrevisto,
      legislaturas: legislaturas.length ? legislaturas.join(' e ') : 'Não informada',
      periodosExercicio: periodos.length ? periodos : [formatarPeriodo(dataInicio, dataFim)],
      suplentes
    }
  })
}

async function buscarPerfil(id: string): Promise<PerfilSenador> {
  const res = await fetch(`${API_SENADO}/senador/${id}.json`, {
    headers: { Accept: 'application/json' }
  })
  if (!res.ok) throw new Error('Falha ao consultar Senado Federal')

  const json = await res.json()
  const p = json?.DetalheParlamentar?.Parlamentar
  if (!p) throw new Error('Senador não encontrado')

  const ident = p?.IdentificacaoParlamentar || {}
  const dados = p?.DadosBasicosParlamentar || {}

  const naturalidade = [dados?.Naturalidade, dados?.UfNaturalidade]
    .filter(Boolean)
    .join(' - ')

  return {
    id: String(ident?.CodigoParlamentar || id),
    nome: ident?.NomeParlamentar || 'Sem nome',
    nomeCompleto: ident?.NomeCompletoParlamentar || ident?.NomeParlamentar || 'Não informado',
    partido: ident?.SiglaPartidoParlamentar || 'S/Partido',
    uf: ident?.UfParlamentar || '-',
    foto: ident?.UrlFotoParlamentar || '',
    email: ident?.EmailParlamentar || dados?.CorreioEletronico || '',
    telefone: dados?.TelefoneParlamentar || '',
    endereco: dados?.EnderecoParlamentar || '',
    nascimento: dados?.DataNascimento || '',
    naturalidade: naturalidade || 'Não informada',
    casaLegislativa: 'Senado Federal',
    paginaOficial: ident?.UrlPaginaParlamentar || '',
    mandatos: extrairMandatos(p)
  }
}

export default function SenadorPerfil() {
  const { id } = useParams<{ id: string }>()
  const [senador, setSenador] = useState<PerfilSenador | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [fotoErro, setFotoErro] = useState(false)

  const carregar = async () => {
    if (!id) return
    setCarregando(true)
    setErro('')
    setFotoErro(false)
    try {
      const dados = await buscarPerfil(id)
      setSenador(dados)
    } catch {
      setErro('Não foi possível carregar o perfil deste senador agora.')
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregar()
  }, [id])

  if (carregando) {
    return (
      <main className="sen-perfil-page">
        <p className="sp-loading">
          <RefreshCw size={16} /> Carregando perfil do senador...
        </p>
      </main>
    )
  }

  if (erro || !senador) {
    return (
      <main className="sen-perfil-page">
        <div className="sp-erro" role="alert">
          <AlertTriangle size={18} />
          <span>{erro || 'Senador não encontrado.'}</span>
          <button type="button" onClick={carregar}>Tentar novamente</button>
        </div>
        <Link to="/senadores" className="sp-voltar">
          <ArrowLeft size={16} /> Voltar aos senadores
        </Link>
      </main>
    )
  }

  const mandatoAtual = senador.mandatos[0]
  const semFoto = !senador.foto || fotoErro

  return (
    <main className="sen-perfil-page">
      <div className="sp-topbar">
        <Link to="/senadores" className="sp-voltar">
          <ArrowLeft size={16} /> Voltar aos senadores
        </Link>

        {senador.paginaOficial && (
          <a
            href={senador.paginaOficial}
            target="_blank"
            rel="noreferrer"
            className="sp-fonte-btn"
          >
            <Landmark size={15} /> Perfil oficial no Senado
          </a>
        )}
      </div>

      <section className="sp-hero">
        <div className="sp-foto-wrap">
          {semFoto ? (
            <div className="sp-foto-fallback">{iniciais(senador.nome)}</div>
          ) : (
            <img
              src={senador.foto}
              alt={senador.nome}
              onError={() => setFotoErro(true)}
            />
          )}
        </div>

        <div className="sp-hero-info">
          <span className="sp-eyebrow">Senador da República</span>
          <h1>{senador.nome}</h1>
          <p className="sp-nome-completo">{senador.nomeCompleto}</p>

          <div className="sp-chips">
            <span className="sp-chip sp-chip-partido">{senador.partido}</span>
            <span className="sp-chip sp-chip-uf">{senador.uf}</span>
            {mandatoAtual && (
              <span className="sp-chip sp-chip-status">
                <UserCheck size={13} /> {mandatoAtual.participacao}
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="sp-grid-info">
        <article className="sp-info-card">
          <div className="sp-info-icone"><Calendar size={18} /></div>
          <span>Nascimento</span>
          <strong>{senador.nascimento || 'Não informado'}</strong>
        </article>

        <article className="sp-info-card">
          <div className="sp-info-icone"><MapPin size={18} /></div>
          <span>Naturalidade</span>
          <strong>{senador.naturalidade}</strong>
        </article>

        <article className="sp-info-card">
          <div className="sp-info-icone"><Building2 size={18} /></div>
          <span>Casa legislativa</span>
          <strong>{senador.casaLegislativa}</strong>
        </article>
      </section>

      <section className="sp-section">
        <div className="sp-section-topo">
          <h2><Mail size={18} /> Contato institucional</h2>
        </div>

        <div className="sp-contato-grid">
          <div className="sp-contato-item">
            <span className="sp-contato-label"><Mail size={15} /> E-mail</span>
            <strong>
              {senador.email ? (
                <a href={`mailto:${senador.email}`}>{senador.email}</a>
              ) : 'Não informado'}
            </strong>
          </div>

          <div className="sp-contato-item">
            <span className="sp-contato-label"><Phone size={15} /> Telefone</span>
            <strong>{senador.telefone || 'Não informado'}</strong>
          </div>

          <div className="sp-contato-item sp-contato-largo">
            <span className="sp-contato-label"><MapPin size={15} /> Endereço</span>
            <strong>{senador.endereco || 'Não informado'}</strong>
          </div>
        </div>
      </section>

      <section className="sp-section">
        <div className="sp-section-topo">
          <h2><FileText size={18} /> Histórico de mandatos</h2>
          <span className="sp-section-sub">
            {senador.mandatos.length} mandato(s) registrado(s)
          </span>
        </div>

        {senador.mandatos.length === 0 ? (
          <div className="sp-vazio">
            <AlertTriangle size={18} />
            <p>Nenhum mandato registrado para este senador.</p>
          </div>
        ) : (
          <div className="sp-mandatos-lista">
            {senador.mandatos.map((m, idx) => (
              <article key={idx} className="sp-mandato-card">
                <header className="sp-mandato-header">
                  <div className="sp-mandato-titulo">
                    <span className="sp-mandato-cargo">
                      <Landmark size={16} /> {m.participacao}
                    </span>
                    <span className="sp-mandato-uf">{m.uf}</span>
                  </div>
                </header>

                <div className="sp-mandato-grid">
                  <div>
                    <span className="sp-dado-label">Período previsto</span>
                    <strong>{m.periodoPrevisto}</strong>
                  </div>
                  <div>
                    <span className="sp-dado-label">Legislaturas</span>
                    <strong>{m.legislaturas}</strong>
                  </div>
                  <div>
                    <span className="sp-dado-label">
                      <Clock size={13} /> Período de exercício
                    </span>
                    <strong>{m.periodosExercicio.join(' • ')}</strong>
                  </div>
                </div>

                {m.suplentes.length > 0 && (
                  <div className="sp-suplentes">
                    <span className="sp-suplentes-titulo">
                      <Users size={15} /> Suplentes registrados
                    </span>
                    <div className="sp-suplentes-grid">
                      {m.suplentes.map((s, i) => (
                        <div key={i} className="sp-suplente-item">
                          <strong>{s.nome}</strong>
                          <span>{s.cargo}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <p className="sp-rodape-fonte">
        <Landmark size={14} /> Fonte: Dados Abertos do Senado Federal
      </p>
    </main>
  )
}