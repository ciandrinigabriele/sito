import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { availableCourseOffer, courseOffer, coursePrice, coursePurchaseLink, courseShop } from './course-offers'
import { readCourseAccess } from './client-course-access'
import { supabase } from './supabase'

export function ClientPurchase({ Layout, Field, getSession, api }) {
  const params = new URLSearchParams(window.location.search)
  const selected = params.get('offerta')
  const requested = courseOffer(selected) ? selected : 'ria'
  const payment = params.get('pagamento')
  const signInOnly = params.has('accesso') && !selected
  const [session, setSession] = useState(undefined)
  const [access, setAccess] = useState(null)
  const [email, setEmail] = useState('')
  const [linkSent, setLinkSent] = useState(false)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [check, setCheck] = useState(0)
  const currentOrder = useRef(null)

  useEffect(() => {
    let active = true
    getSession().then((next) => {
      if (!active) return
      if (next && signInOnly) window.location.replace('/area-clienti/')
      else setSession(next)
    }).catch(() => {
      if (!active) return
      setSession(null)
      setMessage('Non riesco a collegarmi al servizio di accesso. Riprova tra poco.')
    })
    return () => { active = false }
  }, [getSession, signInOnly])

  useEffect(() => {
    if (!session) return
    let active = true
    let timer
    let attempts = 0
    const refresh = async () => {
      try {
        const next = await readCourseAccess()
        if (!active) return
        setAccess(next)
        const ready = requested === 'bussola' ? next.bussola : next.ria
        if (payment === 'riuscito' && !ready && !next.blocked) {
          if (++attempts < 9) timer = setTimeout(refresh, 2000)
          else setMessage('Il pagamento è ancora in verifica. Puoi controllare di nuovo tra poco.')
        }
      } catch {
        if (active) setMessage('La verifica dell’account si è interrotta. Riprova.')
      }
    }
    refresh()
    return () => { active = false; clearTimeout(timer) }
  }, [session, requested, payment, check])

  async function sendLink(event) {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const returnUrl = new URL(signInOnly ? `${courseShop}?accesso=1` : coursePurchaseLink(requested), window.location.origin)
      if (payment === 'riuscito') returnUrl.searchParams.set('pagamento', payment)
      const { error } = await supabase.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: returnUrl.href, shouldCreateUser: !signInOnly } })
      if (error && !signInOnly) throw error
      setLinkSent(true)
    } catch {
      setMessage('Non è stato possibile inviare il collegamento. Controlla l’indirizzo e riprova.')
    } finally { setBusy(false) }
  }

  async function startCheckout(code) {
    setBusy(true)
    setMessage('')
    try {
      if (currentOrder.current?.code !== code) currentOrder.current = { code, key: crypto.randomUUID() }
      const { url } = await api('/api/stripe-checkout', {
        method: 'POST',
        body: JSON.stringify({ offerCode: code, idempotencyKey: currentOrder.current.key }),
      })
      const checkout = new URL(url)
      const localDemo = import.meta.env.DEV && import.meta.env.VITE_CLIENT_CHECKOUT_DEMO === 'true'
        && checkout.origin === window.location.origin && checkout.pathname.startsWith('/__prova-stripe/')
      if (checkout.origin !== 'https://checkout.stripe.com' && !localDemo) throw new Error('Il collegamento di pagamento non è valido.')
      window.location.assign(checkout.href)
    } catch (error) {
      setMessage(error.message === 'IDEMPOTENCY_CONFLICT' ? 'Un ordine è già in preparazione. Attendi qualche secondo e riprova.' : error.message === 'CHECKOUT_FAILED' || error.message === 'SERVICE_NOT_CONFIGURED' ? 'Non è stato possibile aprire Stripe. Riprova tra poco.' : error.message)
      setBusy(false)
    }
  }

  if (session === undefined) return <Layout eyebrow="Area Clienti" title="Sto verificando il tuo accesso" />
  if (!session) return (
    <Layout eyebrow="Area Clienti" title={signInOnly ? 'Accedi via e-mail' : courseOffer(requested).name}
      text={linkSent ? 'Apri il collegamento ricevuto via e-mail in questo browser.' : 'Usa il tuo indirizzo e-mail per ritrovare acquisti e risposte nello stesso account.'}>
      {!linkSent && <form onSubmit={sendLink}>
        <Field label="E-mail"><input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} /></Field>
        <button className="caPrimary" disabled={busy}>{busy ? 'Invio…' : 'Ricevi il collegamento di accesso'} <ArrowRight size={18} /></button>
      </form>}
      {message && <p className="caMessage" role="alert">{message}</p>}
      <a className="caTextLink" href={signInOnly ? '/area-clienti/accesso/' : `/area-clienti/accesso/?offerta=${encodeURIComponent(requested)}`}>Accedi con la password</a>
    </Layout>
  )

  const retry = () => { setMessage(''); setCheck((value) => value + 1) }
  if (!access) return <Layout eyebrow="Area Clienti" title="Controllo i tuoi acquisti" text={message}>{message && <button className="caPrimary" onClick={retry}>Riprova</button>}</Layout>
  if (access.blocked) return <Layout eyebrow="Area Clienti" title="Questo account non è attivo" text="Contatta Gabriele per assistenza." />
  const code = availableCourseOffer(requested, access)
  if (!code) {
    const opened = courseOffer(requested === 'bussola' ? 'bussola' : 'ria')
    return <Layout eyebrow="Area Clienti" title={payment === 'riuscito' ? 'Il tuo accesso è pronto' : 'Hai già accesso'}
      text={opened.name}><a className="caPrimary" href={opened.destination}>{requested === 'bussola' ? 'Apri la Bussola' : 'Entra nel percorso'} <ArrowRight size={18} /></a></Layout>
  }
  if (payment === 'riuscito') return <Layout eyebrow="Pagamento" title="Sto aspettando la conferma di Stripe"
    text={message || 'Appena il pagamento è confermato, trovi il tuo acquisto qui e nell’Area Clienti.'}>
    {message && <button className="caPrimary" onClick={retry}>Controlla di nuovo</button>}
  </Layout>

  return <Layout eyebrow="Pagamento unico" title={courseOffer(code).name}
    text={code === 'ria-upgrade' ? 'Il costo della Bussola che hai già acquistato viene scalato per intero.' : code === 'ria' ? 'Il percorso include la Bussola dei Valori.' : 'Compila la Bussola nella tua Area Clienti.'}>
    <p><strong>{coursePrice(code)}</strong> · {session.user.email}</p>
    {payment === 'annullato' && <p>Il pagamento è stato interrotto. Puoi riprendere da qui.</p>}
    {message && <p className="caMessage" role="alert">{message}</p>}
    <button className="caPrimary" onClick={() => startCheckout(code)} disabled={busy}>{busy ? 'Apro Stripe…' : `Paga ${coursePrice(code)} con Stripe`} <ArrowRight size={18} /></button>
    {code !== 'bussola' && !access.bussola && <a className="caTextLink" href={coursePurchaseLink('bussola')}>Inizia dalla Bussola · {coursePrice('bussola')}</a>}
    {code === 'bussola' && <a className="caTextLink" href={coursePurchaseLink('ria')}>Vedi il percorso completo · {coursePrice('ria')}</a>}
    <button className="caTextLink" type="button" onClick={async () => { await supabase.auth.signOut(); window.location.reload() }}>Usa un altro account</button>
  </Layout>
}
