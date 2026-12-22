import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, ClipboardList, Clock3, Compass, Copy, Download, ExternalLink, Eye, EyeOff, FileText, FolderOpen, Headphones, Home, Link, LockKeyhole, LogOut, Mail, Save, ShieldCheck, Sparkles, Upload, UserRound, X } from 'lucide-react'
import { supabase } from './supabase'
import { AgisciCourse, ImagineCourse } from './ImagineCourse'
import { RespiraIntro } from './RespiraIntro'
import { RespiraPast } from './RespiraPast'
import { RespiraPerformance } from './RespiraPerformance'
import { RespiraState } from './RespiraState'
import { RespiraThoughts } from './RespiraThoughts'
import { RespiraPractice } from './RespiraPractice'
import { imagineObjective } from './imagine-course-data'
import { useCourseResume } from './course-resume'
import { courseMap, coursePage, coursePagePath, migrateCourseJourney, previousPage, nextPage } from './course-map'
import { CourseDashboard, CourseAdminAnswers } from './CourseDashboard'
import { CourseMediaContext } from './CourseMedia'
import './ria-v2.css'
import { PersonalValues, readSavedCompass, summarizeCompass } from './PersonalValues'
import { ClientPurchase } from './ClientPurchase'
import { ClientPurchasePending } from './ClientPurchasePending'
import { clientCheckoutEnabled, readAccountCompass, readCourseAccess } from './client-course-access'
import { courseOffer, coursePrice, coursePurchaseLink, courseShop } from './course-offers'
import './client-area.css'

export const CLIENT_ROOT = '/area-clienti/'
const path = () => window.location.pathname.replace(/\/+$/, '') + '/'
const ensureSession = async () => {
  const current = await supabase.auth.getSession()
  if (current.data.session) return current.data.session
  const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const accessToken = params.get('access_token'); const refreshToken = params.get('refresh_token')
  if (!accessToken || !refreshToken) return null
  const restored = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
  if (restored.error) return null
  window.history.replaceState({}, '', `${window.location.pathname}${window.location.search}`)
  return restored.data.session
}
const api = async (url, options = {}) => {
  const { data } = await supabase.auth.getSession()
  const response = await fetch(url, { ...options, headers: { 'Content-Type': 'application/json', ...(data.session?.access_token ? { Authorization: `Bearer ${data.session.access_token}` } : {}), ...options.headers } })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw Object.assign(new Error(body.error || 'Operazione non riuscita.'), { status: response.status })
  return body
}

function Meta() {
  useEffect(() => {
    document.title = 'RESPIRA · IMMAGINA · AGISCI | Area clienti'
    let robots = document.querySelector('meta[name="robots"]')
    if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots) }
    robots.content = 'noindex, nofollow, noarchive'
  }, [])
  return null
}

function Brand() { return <a className="caBrand" href={CLIENT_ROOT}><span>R</span><strong>RESPIRA · IMMAGINA · AGISCI</strong></a> }
function Field({ label, error, children }) { return <label className="caField"><span>{label}</span>{children}{error ? <small role="alert">{error}</small> : null}</label> }
function PasswordInput({ value, onChange, autoComplete = 'current-password' }) {
  const [visible, setVisible] = useState(false)
  return <span className="caPassword"><input type={visible ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} minLength="10" required /><button type="button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Nascondi password' : 'Mostra password'}>{visible ? <EyeOff /> : <Eye />}</button></span>
}

function AuthLayout({ eyebrow, title, text, children }) {
  return <div className="clientArea caAuth"><Meta /><main><Brand /><section className="caAuthCard"><p className="caEyebrow"><LockKeyhole /> {eyebrow}</p><h1>{title}</h1><p>{text}</p>{children}</section><p className="caLegal">I dati sono protetti e accessibili soltanto tramite account autorizzato. <a href="/privacy-policy/">Privacy</a></p></main></div>
}

function Login() {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    setBusy(true)
    setMessage('')
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (!error) {
        const offer = new URLSearchParams(window.location.search).get('offerta')
        return window.location.assign(clientCheckoutEnabled && courseOffer(offer) ? coursePurchaseLink(offer) : CLIENT_ROOT)
      }
      if (error.code === 'email_not_confirmed') setMessage('Conferma prima il tuo indirizzo e-mail.')
      else if (error.code === 'invalid_credentials') setMessage('Controlla e-mail e password oppure usa il recupero password.')
      else if (error.status === 429) setMessage('Hai fatto troppi tentativi. Attendi qualche minuto prima di riprovare.')
      else setMessage('Il servizio di accesso non ha completato la richiesta. Riprova tra poco.')
    } catch {
      setMessage('Non riesco a collegarmi al servizio di accesso. Controlla la connessione e riprova.')
    } finally {
      setBusy(false)
    }
  }
  return <AuthLayout eyebrow="Spazio personale" title="Bentornato nel tuo percorso" text="Accedi con le credenziali del tuo account."><form onSubmit={submit}><Field label="E-mail"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></Field><Field label="Password"><PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} /></Field>{message && <p className="caMessage" role="alert">{message}</p>}<button className="caPrimary" disabled={busy}>{busy ? 'Accesso…' : 'Accedi'} <ArrowRight /></button></form><a className="caTextLink" href={`${CLIENT_ROOT}password-dimenticata/`}>Hai dimenticato la password?</a>{clientCheckoutEnabled && <><a className="caTextLink" href={`${courseShop}?accesso=1`}>Accedi via e-mail</a><a className="caTextLink" href={coursePurchaseLink('ria')}>Scopri il percorso · {coursePrice('ria')}</a></>}</AuthLayout>
}

function InviteSignup() {
  const token = new URLSearchParams(window.location.search).get('invito') || ''
  const [status, setStatus] = useState('checking'); const [email, setEmail] = useState(''); const [name, setName] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState('')
  useEffect(() => { if (!token) return setStatus('invalid'); api(`/api/client-invites?action=validate&token=${encodeURIComponent(token)}`).then((result) => { setEmail(result.email || ''); setStatus('valid') }).catch(() => setStatus('invalid')) }, [token])
  const submit = async (event) => { event.preventDefault(); setStatus('busy'); setMessage(''); try { await api(`/api/client-invites?action=validate&token=${encodeURIComponent(token)}&email=${encodeURIComponent(email)}`); const redirectTo = `${window.location.origin}${CLIENT_ROOT}conferma/?invito=${encodeURIComponent(token)}`; const { data, error } = await supabase.auth.signUp({ email: email.trim().toLowerCase(), password, options: { emailRedirectTo: redirectTo, data: { full_name: name.trim() } } }); if (error) throw error; localStorage.setItem('ria-pending-invite', token); if (data.session) { await api('/api/client-invites?action=claim', { method: 'POST', body: JSON.stringify({ token, name }) }); localStorage.removeItem('ria-pending-invite'); window.location.assign(CLIENT_ROOT); return } setStatus('sent') } catch (error) { setMessage(error.message || 'Non è stato possibile creare l’account.'); setStatus('valid') } }
  if (status === 'checking') return <AuthLayout eyebrow="Verifica invito" title="Controllo in corso" text="Stiamo verificando che il collegamento sia valido." />
  if (status === 'invalid') return <AuthLayout eyebrow="Invito non disponibile" title="Questo invito non è valido o è scaduto" text="Chiedi a Gabriele un nuovo collegamento personale. Nessun account è stato creato."><a className="caPrimary" href="mailto:ciandrini.gabriele@gmail.com">Contatta Gabriele</a></AuthLayout>
  if (status === 'sent') return <AuthLayout eyebrow="Controlla la posta" title="Conferma il tuo indirizzo e-mail" text="Abbiamo inviato un collegamento di conferma. Dopo il clic potrai entrare nel tuo spazio personale." />
  return <AuthLayout eyebrow="Invito personale" title="Crea il tuo accesso" text="Scegli una password personale. Il collegamento è riservato a te e sarà utilizzabile una sola volta."><form onSubmit={submit}><Field label="Nome e cognome"><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" minLength="2" required /></Field><Field label="E-mail"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" readOnly={Boolean(email)} required /></Field><Field label="Password (almeno 10 caratteri)"><PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></Field>{message && <p className="caMessage" role="alert">{message}</p>}<button className="caPrimary" disabled={status === 'busy'}>{status === 'busy' ? 'Creazione…' : 'Crea il mio account'} <ArrowRight /></button></form></AuthLayout>
}

function PasswordReset({ update = false }) {
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [done, setDone] = useState(false); const [ready, setReady] = useState(!update)
  useEffect(() => {
    if (!update) return
    let active = true
    const restoreRecoverySession = async () => {
      const session = await ensureSession()
      if (!session) { if (active) setMessage('Il collegamento non è valido o è scaduto. Richiedine uno nuovo.'); return }
      if (active) setReady(true)
    }
    restoreRecoverySession()
    return () => { active = false }
  }, [update])
  const submit = async (event) => { event.preventDefault(); setMessage(''); if (update) { if (!ready) return setMessage('Attendi il completamento della verifica del collegamento.'); const { error } = await supabase.auth.updateUser({ password }); if (error) return setMessage(error.message === 'New password should be different from the old password.' ? 'Scegli una password diversa da quella precedente.' : 'Non è stato possibile aggiornare la password. Riprova.'); setDone(true); return } const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}${CLIENT_ROOT}nuova-password/` }); if (error?.status === 429) return setMessage('Troppe richieste di recupero. Attendi qualche minuto prima di riprovare.'); if (error) return setMessage('Il servizio non è riuscito a inviare il collegamento. Se il problema continua, contatta Gabriele.'); setDone(true) }
  return <AuthLayout eyebrow="Sicurezza account" title={update ? 'Scegli una nuova password' : 'Recupera la password'} text={done ? (update ? 'Password aggiornata. Ora puoi tornare al tuo percorso.' : 'Se l’indirizzo è associato a un account, riceverai un collegamento sicuro.') : (update ? (ready ? 'Usa almeno 10 caratteri e una combinazione difficile da indovinare.' : 'Verifica del collegamento sicuro in corso…') : 'Ti invieremo un collegamento temporaneo per sceglierne una nuova.')} >{!done && <form onSubmit={submit}>{update ? <Field label="Nuova password"><PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" /></Field> : <Field label="E-mail"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></Field>}{message && <p className="caMessage" role="alert">{message}</p>}<button className="caPrimary" disabled={update && !ready}>Continua <ArrowRight /></button></form>}<a className="caTextLink" href={`${CLIENT_ROOT}accesso/`}>{done ? 'Vai all’accesso' : 'Torna indietro'}</a></AuthLayout>
}

function Confirmation() {
  const [message, setMessage] = useState('Completiamo l’attivazione del tuo spazio personale.')
  useEffect(() => { let active = true; const finish = async () => { const session = await ensureSession(); if (!session) return setMessage('Il collegamento non è più valido. Prova ad accedere oppure richiedi un nuovo invito.'); const queryToken = new URLSearchParams(window.location.search).get('invito'); const token = queryToken || localStorage.getItem('ria-pending-invite'); if (!token) return setMessage('Non trovo l’invito da attivare. Chiedi a Gabriele un nuovo collegamento personale.'); try { await api('/api/client-invites?action=claim', { method: 'POST', body: JSON.stringify({ token, name: session.user.user_metadata?.full_name || '' }) }); localStorage.removeItem('ria-pending-invite') } catch (error) { if (active) return setMessage(error.message) } window.location.replace(CLIENT_ROOT) }; finish(); return () => { active = false } }, [])
  return <AuthLayout eyebrow="Attivazione" title="E-mail confermata" text={message} />
}

const journeyCards = [
  { slug: 'respira', icon: Headphones, title: 'Respira', text: 'Gestisci il tuo stato, riduci le interferenze e ritrova le risorse di cui hai bisogno.', cta: 'Entra in Respira' },
  { slug: 'immagina', icon: Compass, title: 'Immagina', text: 'Incontra il Genio della lampada ed esprimi tre desideri per la tua vita lavorativa.', cta: 'Entra in Immagina' },
  { slug: 'agisci', icon: Sparkles, title: 'Agisci', text: 'Trasforma la direzione che hai scelto in decisioni, priorità e azioni concrete.', cta: 'Entra in Agisci' },
]

function Shell({ profile, section, saveState, onLogout, children }) {
  return <div className="clientArea"><Meta /><header className="caHeader"><Brand /><div className="caIdentity"><span><UserRound /> {profile.full_name || profile.email}</span>{profile.role === 'admin' ? <a href={`${CLIENT_ROOT}gestione/`}>Gestione</a> : null}<button onClick={onLogout}><LogOut /> Esci</button></div></header><main className="caShell">{section ? <a className="caBack" href={CLIENT_ROOT}><ArrowLeft /> Il tuo percorso</a> : null}{children}</main><nav className="caNav" aria-label="Navigazione area clienti"><a className={!section ? 'active' : ''} href={CLIENT_ROOT}><Home /><span>Home</span></a>{journeyCards.map(({ slug, title, icon: Icon }) => <a key={slug} className={section === slug ? 'active' : ''} href={`${CLIENT_ROOT}${slug}/`}><Icon /><span>{title}</span></a>)}<a className={section === 'materiali' ? 'active' : ''} href={`${CLIENT_ROOT}materiali/`}><FolderOpen /><span>Materiali</span></a>{section !== 'immagina' && <span className={`caSave ${saveState}`} role="status"><Save /><span>{saveState === 'saving' ? 'Salvataggio…' : saveState === 'error' ? 'Da salvare' : 'Salvato'}</span></span>}</nav></div>
}

function CompassUpgrade({ paid }) {
  const code = paid ? 'ria-upgrade' : 'ria'
  return <section className="pvUpgrade caAdminPanel">
    <h2>Ora sai che cosa deve rispettare la tua prossima scelta.</h2>
    <p>La Bussola ti ha mostrato che cosa conta e dove oggi manca spazio. In Respira · Immagina · Agisci impari a gestire quello che senti quando devi decidere, trasformi questi valori in un obiettivo e costruisci i passi per arrivarci. I valori che hai salvato ti aspettano in Immagina.</p>
    <a className="caPrimary" href={coursePurchaseLink(code)}>Continua con il percorso · {coursePrice(code)}</a>
    {paid && <p>Il costo della Bussola viene scalato per intero.</p>}
  </section>
}

function CompassAccess({ access, onLogout }) {
  return (
    <div className="clientArea">
      <Meta />
      <header className="caHeader"><Brand /><div className="caIdentity"><button onClick={onLogout}>Esci</button></div></header>
      <main className="caShell">
        <section className="caHero">
          <h1>La tua Area Clienti</h1>
          <p>Apri la Bussola per rileggere i tuoi valori o riprendere dall’ultimo passaggio.</p>
          <a className="caPrimary" href={`${CLIENT_ROOT}bussola/`}>Apri la Bussola <ArrowRight size={18} /></a>
        </section>
        <CompassUpgrade paid={access.bussolaPaid} />
      </main>
    </div>
  )
}

function Dashboard({ journey, showCompass, resume }) {
  return <><section className="caHero"><h1>Il tuo percorso</h1><p>Respira. Immagina. Agisci.<br />Uno spazio per fare chiarezza e trasformare ciò che desideri in un passo concreto.</p>
    <a className="caMaterialsShortcut" href={CLIENT_ROOT + "materiali/"}><FolderOpen /><span><strong>Materiali per te</strong><small>Consegne e risorse condivise da Gabriele</small></span><ArrowRight /></a>
    {showCompass && <a className="caMaterialsShortcut" href={CLIENT_ROOT + "bussola/"}><Compass /><span><strong>La Bussola dei Valori</strong><small>Ritrova i tuoi valori in ordine</small></span><ArrowRight /></a>}
  </section><CourseDashboard journey={journey} resume={resume} /></>
}
function loadCalma() { return api('/api/client-audio?track=calma') }

function loadCompassAudio(track, checkOnly) {
  return api(`/api/client-audio?track=${encodeURIComponent(track)}${checkOnly ? '&disponibile=1' : ''}`)
}

function requestRiaMedia(kind, track, checkOnly) {
  const params = new URLSearchParams({ track })
  if (checkOnly) params.set("disponibile", "1")
  if (kind === "captions") params.set("tipo", "sottotitoli")
  return api("/api/client-" + (kind === "audio" ? "audio" : "video") + "?" + params)
}

function Respira({ current, data, update, journey }) {
  const active = courseMap.find(({ path }) => path === current) || coursePage("respira-intro")
  const previous = previousPage(journey, active.id)
  const following = nextPage(journey, active.id)
  const props = { previousHref: previous?.path, previousLabel: previous?.label, nextHref: following?.path, nextLabel: following?.nextLabel }
  useEffect(() => {
    if (active.id === "respira-intro" && window.location.hash === "#respira-pratica") window.location.replace(coursePage("pratica").path)
  }, [active.id])
  switch (active.id) {
    case "il-passato": return <RespiraPast saved={data.pastReflection} onSave={(pastReflection) => update({ ...data, pastReflection }, true)} {...props} />
    case "performance": return <RespiraPerformance saved={data.performanceInterferences} onSave={(performanceInterferences) => update({ ...data, performanceInterferences }, true)} {...props} />
    case "gestire-lo-stato": return <RespiraState data={data} onSave={(entries) => update({ ...data, ...entries }, true)} {...props} />
    case "cambia-cio-che-pensi": return <RespiraThoughts data={data} onSave={(thoughtExercise) => update({ ...data, thoughtExercise }, true)} {...props} />
    case "pratica": return <RespiraPractice data={data} onSave={(practice) => update({ ...data, practice }, true)} loadCalma={loadCalma} {...props} />
    default: return <RespiraIntro {...props} />
  }
}
function Agisci({ data, objective, update }) {
  const fields = [['firstAction', 'Il primo passo', 'Qual è la prima azione concreta che puoi compiere?'], ['resources', 'Risorse', 'Di quali risorse disponi già e quali devi ancora acquisire?'], ['obstacles', 'Possibili ostacoli', 'Quali interferenze potrebbero rallentarti e come puoi gestirle?'], ['commitment', 'Impegno personale', 'Che cosa vuoi fare concretamente?']]
  return <><section className="caSectionHero"><p className="caEyebrow">Trasforma la direzione in movimento</p><h2>Appunti di Agisci</h2><p>Un obiettivo diventa concreto quando si trasforma in decisioni, priorità e azioni verificabili.</p></section><section className="caDirection"><small>La direzione scelta</small><h2>{objective || 'La tua direzione prenderà forma nei prossimi esercizi.'}</h2></section><section className="caActionForm">{fields.map(([key, title, label]) => <Field key={key} label={`${title} — ${label}`}><textarea rows="4" value={data[key] || ''} onChange={(e) => update({ ...data, [key]: e.target.value })} /></Field>)}<div className="caWhen"><Field label="Quando lo farai? — Data"><input type="date" value={data.date || ''} onChange={(e) => update({ ...data, date: e.target.value })} /></Field><Field label="Momento della giornata"><select value={data.moment || ''} onChange={(e) => update({ ...data, moment: e.target.value })}><option value="">Scegli</option><option>Mattina</option><option>Pomeriggio</option><option>Sera</option></select></Field><Field label="Eventuale scadenza"><input type="date" value={data.deadline || ''} onChange={(e) => update({ ...data, deadline: e.target.value })} /></Field></div><article className="caReview"><ShieldCheck /><div><small>Prossima verifica</small><h2>Uno spazio da rivedere insieme a Gabriele</h2><p>La revisione guidata verrà attivata in una fase successiva.</p></div></article></section></>
}

function Materials() {
  const [materials, setMaterials] = useState([]); const [message, setMessage] = useState(''); const [loading, setLoading] = useState(true)
  const load = useCallback(() => api('/api/client-materials?action=list').then((result) => setMaterials(result.materials || [])).catch((error) => setMessage(error.message)).finally(() => setLoading(false)), [])
  useEffect(() => { load() }, [load])
  const open = async (material) => { try { const result = await api(`/api/client-materials?action=access&id=${encodeURIComponent(material.id)}`); window.open(result.url, '_blank', 'noopener,noreferrer'); load() } catch (error) { setMessage(error.message) } }
  const complete = async (material) => { try { await api('/api/client-materials?action=complete', { method: 'POST', body: JSON.stringify({ id: material.id, completed: !material.completed_at }) }); load() } catch (error) { setMessage(error.message) } }
  const icon = (kind) => kind === 'audio' ? Headphones : kind === 'link' || kind === 'video' ? Link : kind === 'note' ? ClipboardList : FileText
  return <><section className="caSectionHero"><p className="caEyebrow">Risorse personali</p><h1>Materiali per te</h1><p>Qui trovi documenti, consegne e risorse che Gabriele ha scelto per il tuo percorso.</p></section>{message && <p className="caMessage" role="alert">{message}</p>}{loading ? <div className="caEmpty">Caricamento dei materiali…</div> : materials.length ? <section className="caMaterialsGrid">{materials.map((material) => { const Icon = icon(material.kind); return <article key={material.id} className={material.completed_at ? 'complete' : ''}><div className="caMaterialIcon"><Icon /></div><div><small>{material.kind === 'note' ? 'Consegna' : material.kind.toUpperCase()}</small><h2>{material.title}</h2><p>{material.description || 'Materiale riservato al tuo percorso.'}</p><span>Assegnato il {new Date(material.assigned_at).toLocaleDateString('it-IT')}</span></div><div className="caMaterialActions">{material.kind !== 'note' ? <button className="caPrimary" type="button" onClick={() => open(material)}>Apri <ExternalLink /></button> : null}<button className="caAdminAction" type="button" onClick={() => complete(material)}>{material.completed_at ? <><Check /> Completato</> : 'Segna come completato'}</button></div></article> })}</section> : <div className="caEmpty"><FolderOpen /><h2>Nessun materiale assegnato</h2><p>Quando Gabriele condividerà una risorsa, la troverai qui.</p></div>}</>
}

function ClientDetail({ client, onClose }) {
  const [detail, setDetail] = useState(null); const [message, setMessage] = useState('')
  useEffect(() => { api(`/api/client-invites?action=detail&userId=${encodeURIComponent(client.id)}`).then(setDetail).catch((error) => setMessage(error.message)) }, [client.id])
  return <div className="caDetailBackdrop" role="presentation"><section className="caDetail" role="dialog" aria-modal="true" aria-labelledby="client-detail-title"><button className="caDetailClose" type="button" onClick={onClose} aria-label="Chiudi"><X /></button><p className="caEyebrow">Riepilogo cliente</p><h1 id="client-detail-title">{client.full_name || client.email}</h1>{message ? <p className="caMessage">{message}</p> : !detail ? <p>Caricamento…</p> : <><div className="caDetailMeta"><span>{detail.client.email}</span><span>Ultimo accesso: {detail.client.last_sign_in_at ? new Date(detail.client.last_sign_in_at).toLocaleString('it-IT') : 'mai'}</span><span>Aggiornato: {detail.journey.updated_at ? new Date(detail.journey.updated_at).toLocaleString('it-IT') : 'mai'}</span></div><CourseAdminAnswers journey={migrateCourseJourney(detail.journey)} /><button className="caPrimary caPrint" type="button" onClick={() => window.print()}><Download /> Stampa o salva in PDF</button></>}</section></div>
}

function Admin() {
  const [clients, setClients] = useState([]); const [invitations, setInvitations] = useState([]); const [email, setEmail] = useState(''); const [days, setDays] = useState(7); const [created, setCreated] = useState(''); const [copied, setCopied] = useState(false); const [message, setMessage] = useState(''); const [selectedClient, setSelectedClient] = useState(null); const [inviteBusy, setInviteBusy] = useState(false)
  const [materials, setMaterials] = useState([]); const [material, setMaterial] = useState({ title: '', description: '', kind: 'note', externalUrl: '', userIds: [] }); const [file, setFile] = useState(null); const [busy, setBusy] = useState(false)
  const load = useCallback(async () => { try { const [clientResult, materialResult] = await Promise.all([api('/api/client-invites?action=list'), api('/api/client-materials?action=list')]); setClients(clientResult.clients || []); setInvitations(clientResult.invitations || []); setMaterials(materialResult.materials || []) } catch (error) { setMessage(error.message) } }, [])
  useEffect(() => { load() }, [load])
  const create = async (event) => { event.preventDefault(); setInviteBusy(true); setMessage(''); setCreated(''); setCopied(false); try { const result = await api('/api/client-invites?action=create', { method: 'POST', body: JSON.stringify({ email, expiresInDays: Number(days) }) }); setCreated(result.inviteUrl); setEmail(''); await load() } catch (error) { setMessage(error.message) } finally { setInviteBusy(false) } }
  const copyInvite = async () => { try { await navigator.clipboard.writeText(created); setCopied(true) } catch { setMessage('Seleziona e copia manualmente il collegamento dell’invito.') } }
  const revokeInvite = async (id) => { setMessage(''); try { await api('/api/client-invites?action=revoke-invite', { method: 'POST', body: JSON.stringify({ id }) }); await load() } catch (error) { setMessage(error.message) } }
  const invitationStatus = (item) => item.used_at ? ['Utilizzato', 'active'] : item.revoked_at ? ['Revocato', ''] : new Date(item.expires_at) <= new Date() ? ['Scaduto', ''] : ['Attivo', 'active']
  const toggle = async (client) => { setMessage(''); try { await api('/api/client-invites?action=revoke', { method: 'POST', body: JSON.stringify({ userId: client.id, isActive: !client.is_active }) }); await load() } catch (error) { setMessage(error.message) } }
  const assignAll = (checked) => setMaterial((old) => ({ ...old, userIds: checked ? clients.filter((item) => item.is_active).map((item) => item.id) : [] }))
  const toggleRecipient = (id) => setMaterial((old) => ({ ...old, userIds: old.userIds.includes(id) ? old.userIds.filter((item) => item !== id) : [...old.userIds, id] }))
  const createMaterial = async (event) => { event.preventDefault(); setBusy(true); setMessage(''); try { let filePath = null; if (file) { const prepared = await api('/api/client-materials?action=prepare-upload', { method: 'POST', body: JSON.stringify({ filename: file.name }) }); const { error } = await supabase.storage.from('client-materials').uploadToSignedUrl(prepared.path, prepared.token, file, { contentType: file.type || 'application/octet-stream' }); if (error) throw error; filePath = prepared.path } await api('/api/client-materials?action=create', { method: 'POST', body: JSON.stringify({ ...material, filePath }) }); setMaterial({ title: '', description: '', kind: 'note', externalUrl: '', userIds: [] }); setFile(null); await load() } catch (error) { setMessage(error.message || 'Non è stato possibile assegnare il materiale.') } finally { setBusy(false) } }
  const archive = async (id) => { if (!window.confirm('Vuoi rimuovere questo materiale dagli spazi dei clienti?')) return; try { await api('/api/client-materials?action=archive', { method: 'POST', body: JSON.stringify({ id }) }); load() } catch (error) { setMessage(error.message) } }
  return <><section className="caSectionHero"><p className="caEyebrow">Area amministrativa</p><h1>Clienti e materiali</h1><p>Invita le persone, controlla l’avanzamento e assegna risorse private a uno o più clienti.</p></section>{message && <p className="caMessage" role="alert">{message}</p>}<section className="caAdminPanel"><div className="caTitle"><Mail /><div><small>Nuovo accesso</small><h2>Genera un invito personale</h2></div></div><form className="caInviteForm" onSubmit={create}><Field label="E-mail del cliente"><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></Field><Field label="Scadenza"><select value={days} onChange={(e) => setDays(e.target.value)}><option value="3">3 giorni</option><option value="7">7 giorni</option><option value="14">14 giorni</option></select></Field><button className="caPrimary" disabled={inviteBusy}>{inviteBusy ? 'Creazione…' : 'Genera invito'}</button></form>{created && <div className="caCreated"><strong>Invito creato</strong><div className="caCreatedLink"><input readOnly value={created} onFocus={(e) => e.target.select()} /><button className="caAdminAction" type="button" onClick={copyInvite}><Copy /> {copied ? 'Copiato' : 'Copia'}</button></div><small>Condividilo soltanto con il destinatario. Un nuovo invito per la stessa e-mail sostituisce quello precedente.</small></div>}<div className="caInvitationList"><h3><Clock3 /> Inviti recenti</h3>{invitations.length ? invitations.map((item) => { const [label, state] = invitationStatus(item); const active = label === 'Attivo'; return <article key={item.id}><div><strong>{item.email}</strong><small>Creato {new Date(item.created_at).toLocaleDateString('it-IT')} · scade {new Date(item.expires_at).toLocaleString('it-IT')}</small></div><span className={`caStatus ${state}`}>{label}</span>{active ? <button className="caAdminAction" type="button" onClick={() => revokeInvite(item.id)}>Revoca</button> : <span />}</article> }) : <p className="caEmptyInline">Non hai ancora generato inviti.</p>}</div></section><section className="caAdminPanel"><div className="caTitle"><Upload /><div><small>Condivisione privata</small><h2>Assegna un materiale</h2></div></div><form className="caMaterialForm" onSubmit={createMaterial}><div className="caMaterialFields"><Field label="Titolo"><input value={material.title} onChange={(e) => setMaterial((old) => ({ ...old, title: e.target.value }))} required /></Field><Field label="Tipo"><select value={material.kind} onChange={(e) => setMaterial((old) => ({ ...old, kind: e.target.value }))}><option value="note">Consegna scritta</option><option value="pdf">PDF o documento</option><option value="audio">Audio</option><option value="video">Video</option><option value="link">Collegamento</option></select></Field></div><Field label="Descrizione o consegna"><textarea rows="4" value={material.description} onChange={(e) => setMaterial((old) => ({ ...old, description: e.target.value }))} /></Field>{material.kind !== 'note' ? <div className="caMaterialFields"><Field label="Carica un file privato"><input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} /></Field><Field label="Oppure inserisci un collegamento"><input type="url" value={material.externalUrl} onChange={(e) => setMaterial((old) => ({ ...old, externalUrl: e.target.value }))} placeholder="https://" /></Field></div> : null}<fieldset className="caRecipients"><legend>Destinatari</legend><label><input type="checkbox" checked={clients.length > 0 && material.userIds.length === clients.filter((item) => item.is_active).length} onChange={(e) => assignAll(e.target.checked)} /> Tutti i clienti attivi</label>{clients.filter((item) => item.is_active).map((client) => <label key={client.id}><input type="checkbox" checked={material.userIds.includes(client.id)} onChange={() => toggleRecipient(client.id)} /> {client.full_name || client.email}</label>)}</fieldset><button className="caPrimary" disabled={busy || !material.userIds.length}>{busy ? 'Caricamento…' : 'Assegna materiale'} <ArrowRight /></button></form><div className="caMaterialAdminList">{materials.filter((item) => item.is_published).map((item) => <article key={item.id}><div><strong>{item.title}</strong><small>{item.kind} · {item.assignments.length} destinatari</small></div><span>{item.assignments.filter((row) => row.completed_at).length} completati</span><button className="caAdminAction" type="button" onClick={() => archive(item.id)}>Rimuovi</button></article>)}</div></section><section className="caAdminPanel"><div className="caTitle"><UserRound /><div><small>Persone</small><h2>Clienti e avanzamento</h2></div></div><div className="caClients">{clients.length ? clients.map((client) => <article key={client.id}><div><strong>{client.full_name || client.email}</strong><small>{client.email}</small></div><span className={client.is_active ? 'caStatus active' : 'caStatus'}>{client.is_active ? 'Attivo' : 'Revocato'}</span><small>Ultimo accesso: {client.last_sign_in_at ? new Date(client.last_sign_in_at).toLocaleString('it-IT') : 'mai'}</small><small>Avanzamento: {client.progress || 0}%</small><div className="caClientActions"><button className="caAdminAction" type="button" onClick={() => setSelectedClient(client)}>Apri risposte</button><button className="caAdminAction" type="button" onClick={() => toggle(client)}>{client.is_active ? 'Revoca' : 'Riattiva'}</button></div></article>) : <p className="caEmptyInline">I clienti compariranno qui dopo avere attivato il loro invito.</p>}</div></section>{selectedClient ? <ClientDetail client={selectedClient} onClose={() => setSelectedClient(null)} /> : null}</>
}

function ProtectedArea() {
  const [auth, setAuth] = useState('loading'); const [profile, setProfile] = useState(null); const [journey, setJourney] = useState({ respira: {}, immagina: {}, agisci: {}, progress: {} }); const [saveState, setSaveState] = useState('saved'); const timer = useRef()
  const [access, setAccess] = useState(null)
  const [accountCompass, setAccountCompass] = useState(null)
  const requested = path()
  const current = coursePagePath(requested, auth === "ready" ? journey : null)
  const activePage = courseMap.find((page) => page.path === current)
  const journeyRef = useRef(journey)
  const saveQueue = useRef(Promise.resolve())
  const pageFocus = useRef(null)
  const resume = useCourseResume(auth === "ready" && access?.ria !== false ? profile?.id : null, current, journey)
  function setCurrentJourney(value) { journeyRef.current = value; setJourney(value) }
  const load = useCallback(async () => {
    setAuth('loading')
    try {
      const session = await ensureSession()
      if (!session) return setAuth('guest')
      const membershipRequest = clientCheckoutEnabled ? readCourseAccess() : Promise.resolve(null)
      const [{ data: row, error }, membership] = await Promise.all([
        supabase.from('client_profiles').select('*').eq('id', session.user.id).maybeSingle(),
        membershipRequest,
      ])
      if (error) return setAuth('unavailable')
      setAccess(membership)
      if (membership?.blocked) return setAuth('unauthorized')
      if (!row) return setAuth('missing-profile')
      if (!row.is_active) return setAuth('unauthorized')
      const compassPage = requested === CLIENT_ROOT || requested.startsWith(CLIENT_ROOT + "bussola/") || requested.startsWith(CLIENT_ROOT + "immagina/") || requested.startsWith(CLIENT_ROOT + "agisci/")
      const [{ data: saved, error: journeyError }, compass] = await Promise.all([
        membership && !membership.ria ? { data: null } : supabase.from('client_journeys').select('*').eq('user_id', session.user.id).maybeSingle(),
        (membership?.bussola || membership?.ria) && compassPage ? readAccountCompass(session.user.id).catch((error) => {
          if (requested === CLIENT_ROOT + 'bussola/') throw error
          return null
        }) : null,
      ])
      if (journeyError) return setAuth('unavailable')
      setAccountCompass(compass)
      setProfile({ ...row, email: session.user.email })
      if (saved) setCurrentJourney(migrateCourseJourney({ respira: saved.respira || {}, immagina: saved.immagina || {}, agisci: saved.agisci || {}, progress: saved.progress || {} }, requested))
      setAuth('ready')
    } catch {
      setAuth('unavailable')
    }
  }, [requested])
  useEffect(() => { load(); const { data } = supabase.auth.onAuthStateChange((event) => { if (event === 'SIGNED_OUT') setAuth('guest') }); return () => data.subscription.unsubscribe() }, [load])
  const persist = (next, immediate = false, sectionKey) => {
    setCurrentJourney(next)
    setSaveState('saving')
    clearTimeout(timer.current)
    const save = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        if (!data.session || data.session.user.id !== profile.id) throw new Error('Sessione non disponibile')
        const { error } = await supabase.from('client_journeys').upsert({
          user_id: profile.id,
          ...(sectionKey ? { [sectionKey]: next[sectionKey] } : {}),
          progress: next.progress,
          updated_at: new Date().toISOString(),
        })
        if (error) throw error
        setSaveState('saved')
        return true
      } catch {
        if (immediate && journeyRef.current === next) setCurrentJourney(journey)
        setSaveState('error')
        return false
      }
    }
    const enqueue = () => { saveQueue.current = saveQueue.current.then(save, save); return saveQueue.current }
    if (immediate) return enqueue()
    timer.current = setTimeout(enqueue, 700)
  }
  useEffect(() => {
    if (auth !== "ready" || access?.ria === false) return
    if (requested !== current) { window.location.replace(current + window.location.search + window.location.hash); return }
    if (!activePage) return
    if (pageFocus.current !== current) {
      pageFocus.current = current
      const heading = document.querySelector(".caShell h1")
      if (heading) { heading.tabIndex = -1; heading.focus({ preventScroll: true }) }
    }
    const previous = journeyRef.current
    const visited = previous.progress?.visited || []
    if (!visited.includes(activePage.id)) persist({ ...previous, progress: { ...previous.progress, visited: [...visited, activePage.id] } }, true)
  }, [auth, current, requested, activePage, access?.ria])
  if (auth === 'loading') return <AuthLayout eyebrow="Area protetta" title="Apro il tuo percorso" text="Caricamento sicuro dei tuoi dati…" />
  if (auth === 'guest') { window.location.replace(`${CLIENT_ROOT}accesso/`); return null }
  if (auth === 'unavailable') return <AuthLayout eyebrow="Area clienti" title="Caricamento interrotto" text="Il servizio non ha completato il caricamento del tuo percorso."><button className="caPrimary" onClick={load}>Riprova</button></AuthLayout>
  if (auth === 'missing-profile' && clientCheckoutEnabled) { window.location.replace(coursePurchaseLink(current === `${CLIENT_ROOT}bussola/` ? 'bussola' : 'ria')); return null }
  if (auth === 'missing-profile') return <AuthLayout eyebrow="Area clienti" title="Profilo cliente non trovato" text="Contatta Gabriele per verificare l’indirizzo associato al tuo invito." />
  if (auth === 'unauthorized') return <AuthLayout eyebrow="Accesso non autorizzato" title="Questo account non è attivo" text="L’accesso può essere scaduto o revocato. Contatta Gabriele se ritieni che si tratti di un errore."><button className="caPrimary" onClick={() => supabase.auth.signOut()}>Esci</button></AuthLayout>
  const section = current.startsWith(`${CLIENT_ROOT}respira/`) ? 'respira' : current.startsWith(`${CLIENT_ROOT}immagina/`) ? 'immagina' : current.startsWith(`${CLIENT_ROOT}agisci/`) ? 'agisci' : current.startsWith(`${CLIENT_ROOT}materiali/`) ? 'materiali' : current.startsWith(`${CLIENT_ROOT}gestione/`) ? 'admin' : ''
  const updateSection = (key, value, immediate) => {
    const present = journeyRef.current
      return persist({ ...present, [key]: { ...present[key], ...value }, progress: { ...present.progress, [key]: true } }, immediate, key)
  }
  const compass = accountCompass ? summarizeCompass(accountCompass.draft) : readSavedCompass(profile.id)
  const mediaContext = { id: activePage?.id, request: requestRiaMedia, legacyAudio: activePage?.id === "immagina-intro" ? import.meta.env.VITE_CLIENT_IMAGINE_AUDIO : activePage?.id === "scelta-strada" ? import.meta.env.VITE_CLIENT_AGISCI_AUDIO : undefined }
  const mediaView = (child) => <CourseMediaContext.Provider key={current} value={mediaContext}>{child}</CourseMediaContext.Provider>
  if (requested !== current && access?.ria !== false) return <AuthLayout eyebrow="Area clienti" title="Apro il tuo prossimo passaggio" />
  if (current === `${CLIENT_ROOT}bussola/` && (access?.bussola || access?.ria || profile.role === 'admin')) {
    const imagineHref = coursePage("i-tuoi-valori").path
    const hasCourse = access?.ria || !clientCheckoutEnabled || profile.role === 'admin'
    const returnHref = hasCourse && new URLSearchParams(window.location.search).get("ritorno") === "immagina" ? imagineHref : undefined
    return <PersonalValues key={profile.id} userId={profile.id} sync={clientCheckoutEnabled} accountCompass={accountCompass}
      requestAudio={loadCompassAudio} returnHref={returnHref}
      continuation={{ hasCourse, paid: access?.bussolaPaid, previewOffer: profile.role === 'admin' }} />
  }
  if (access && !access.ria) {
    if (!access.bussola) { window.location.replace(coursePurchaseLink('ria')); return null }
    return <CompassAccess access={access} onLogout={async () => { await supabase.auth.signOut(); window.location.replace(`${CLIENT_ROOT}accesso/`) }} />
  }
  if (section === 'admin' && profile.role === 'admin') return <Shell profile={profile} section={section} saveState={saveState} onLogout={async () => { await supabase.auth.signOut(); window.location.replace(`${CLIENT_ROOT}accesso/`) }}><p><a className="caPrimary" href={`${CLIENT_ROOT}bussola/`}>Anteprima della Bussola dei Valori</a></p><Admin /></Shell>
  if (section === 'immagina') {
    const imagine = journey.immagina
    const saveImagine = (value) => updateSection('immagina', { ...imagine, ...value }, true)
    return (
      <Shell profile={profile} section={section} saveState={saveState} onLogout={async () => { await supabase.auth.signOut(); window.location.replace(`${CLIENT_ROOT}accesso/`) }}>
        {mediaView(<ImagineCourse
          current={current}
          data={imagine}
          onSave={saveImagine}
          compass={compass}
          journey={journey}
          respira={journey.respira}
          audioSrc={import.meta.env.VITE_CLIENT_IMAGINE_AUDIO}
        />)}
      </Shell>
    )
  }
  const actionView = <AgisciCourse
    current={current}
    data={journey.agisci}
    imagine={journey.immagina}
    compass={compass}
    journey={journey}
    respira={journey.respira}
    audioSrc={import.meta.env.VITE_CLIENT_AGISCI_AUDIO}
    onSave={(value) => updateSection('agisci', { ...journey.agisci, ...value }, true)}
  />
  const previousPlan = <Agisci
    data={journey.agisci}
    objective={imagineObjective(journey.immagina)}
    update={(value) => updateSection('agisci', value)}
  />
  const showPreviousPlan = ['firstAction', 'resources', 'obstacles', 'commitment', 'date', 'moment', 'deadline'].some((key) => journey.agisci[key])
  const agisci = <>{mediaView(actionView)}{showPreviousPlan && <details className="caAdminPanel"><summary>Apri gli appunti di Agisci già salvati</summary>{previousPlan}</details>}</>
  return <Shell profile={profile} section={section} saveState={saveState} onLogout={async () => { await supabase.auth.signOut(); window.location.replace(`${CLIENT_ROOT}accesso/`) }}>{section === 'respira' ? mediaView(<Respira current={current} journey={journey} data={journey.respira} update={(v, immediate) => updateSection("respira", v, immediate)} />) : section === 'agisci' ? agisci : section === 'materiali' ? <Materials /> : section === 'admin' && profile.role === 'admin' ? <Admin /> : mediaView(<Dashboard journey={journey} showCompass={access?.bussola || profile.role === "admin"} resume={resume} />)}</Shell>
}

export function ClientAreaPage() {
  if (!supabase) return <AuthLayout eyebrow="Configurazione incompleta" title="Area temporaneamente non disponibile" text="Il collegamento sicuro al servizio clienti non è configurato in questo ambiente." />
  const current = path()
  if (current === courseShop) return clientCheckoutEnabled
    ? <ClientPurchase Layout={AuthLayout} Field={Field} getSession={ensureSession} api={api} />
    : <ClientPurchasePending Layout={AuthLayout} />
  if (current === `${CLIENT_ROOT}accesso/`) return <Login />
  if (current === `${CLIENT_ROOT}invito/`) return <InviteSignup />
  if (current === `${CLIENT_ROOT}password-dimenticata/`) return <PasswordReset />
  if (current === `${CLIENT_ROOT}nuova-password/`) return <PasswordReset update />
  if (current === `${CLIENT_ROOT}conferma/`) return <Confirmation />
  return <ProtectedArea />
}
