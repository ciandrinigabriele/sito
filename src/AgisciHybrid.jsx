import { CourseMedia } from './CourseMedia'
import React, { useEffect, useState } from 'react'
import { AgendaEditor, AgendaReview, agendaForTrack, currentWeek, localDateKey, orderedAgenda } from './AgisciAgenda'
import { coursePage, nextPage, bridgeWeek } from './course-map'
import { formatCourseDay, imagineObjective, weekOfLabel } from './imagine-course-data'
import { courseImage } from './imagine-course-images'
import { initialPractice, respiraPracticeTracks } from './RespiraPractice'

export function CourseFooter({ previous, following }) {
  if (!previous && !following) return null
  return <div className="imagineVisionFooter">
    {previous && <a className="imagineWorkBack" href={previous.path}>Torna a «{previous.label}»</a>}
    {following && <a className="imagineWishesContinue" href={following.path}>{following.nextLabel}</a>}
  </div>
}

export function SavedDetail({ label, value }) {
  return value == null || String(value).trim() === '' ? null : <div className="imaginePreviousAnswer"><strong>{label}</strong><p>{value}</p></div>
}

function Field({ label, name, value, type, min, max, required, onChange }) {
  const props = { name, defaultValue: value ?? '', required, onChange }
  return <label className="imagineWishesField"><strong className="imagineWishesLabel">{label}</strong>
    {type ? <input {...props} type={type} min={min} max={max} /> : <textarea {...props} rows={2} />}
  </label>
}

const formatDay = formatCourseDay

function SaveStatus({ status }) {
  return <p role="status" className="imagineWishesStatus">{{ saving: 'Salvataggio…', error: 'Salvataggio non riuscito. Riprova.', saved: 'Risposte salvate.' }[status] || ''}</p>
}

function useSave(onSave) {
  const [status, setStatus] = useState('')
  async function save(changes) {
    setStatus('saving')
    const success = await onSave(changes)
    setStatus(success ? 'saved' : 'error')
    return success
  }
  return { status, save }
}

const baseChoices = [
  ['stabile', 'Sì, ho un lavoro o un sostegno stabile'],
  ['a-scadenza', 'Sì, ma per un periodo limitato'],
  ['senza-base', 'No, mi serve prima un’entrata'],
]

export function AgisciBase({ data, onSave, imagine, navigation }) {
  const [base, setBase] = useState(data.baseSituation || '')
  const [months, setMonths] = useState(data.baseMonths ?? '')
  const { status, save } = useSave(onSave)
  async function submit(event) {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const startingRoute = base === 'senza-base' || event.nativeEvent.submitter?.value === 'bridge' ? 'bridge' : 'ready'
    const changes = { baseSituation: base, startingRoute,
      ...(base === 'a-scadenza' && { baseMonths: Number(months), baseAfter: fields.baseAfter, baseReviewDate: fields.baseReviewDate || '' }),
      ...(startingRoute === 'bridge' && { bridgeStartedOn: data.bridgeStartedOn || localDateKey() }),
    }
    if (await save(changes)) window.location.assign(nextPage({ agisci: { ...data, ...changes } }, 'la-tua-base').path)
  }
  const hasMonths = months !== '' && Number(months) >= 0
  const short = hasMonths && Number(months) < 4
  return <article className="imagineWishes imagineVision imagineCourse" data-imagine-page="fork" aria-labelledby="agisci-fork-title">
    <img className="imagineWorkArt" src={courseImage('agisci-bivio-futuristico.webp')} alt="Una persona davanti a due passerelle che si dividono, una illuminata d’oro e l’altra di turchese." />
    <form className="imagineWishesForm" onSubmit={submit}>
      <h1 id="agisci-fork-title">La tua base</h1><CourseMedia />
      <details className="imagineVisionRecall"><summary>Rivedi le risorse che hai scritto in Immagina</summary>
        <SavedDetail label="Risorse che hai già" value={imagine.workResourcesHave} /><SavedDetail label="Risorse da trovare" value={imagine.workResourcesNeed} />
        <a href={coursePage('risorse').path}>Aggiorna le tue risorse</a>
      </details>
      <fieldset className="agisciBridgeFields" disabled={status === 'saving'}><legend><strong>Oggi le tue spese essenziali sono coperte?</strong></legend>
        <p>Puoi rivedere la tua scelta quando la situazione cambia.</p>
        {baseChoices.map(([key, title]) => <label className="riaOption" key={key}><input type="radio" name="base" value={key} checked={base === key} onChange={() => setBase(key)} />{title}</label>)}
        {base === 'a-scadenza' && <>
          <label className="imagineWishesField">Per quanti mesi circa?<input type="number" min="0" max="120" value={months} onChange={(event) => setMonths(event.target.value)} required /></label>
          <Field label="Che cosa succede dopo?" name="baseAfter" value={data.baseAfter} />
          {hasMonths && <p>{short ? 'Hai poco margine. Ti consiglio di mettere in sicurezza la base con un lavoro ponte e di costruire il sogno in parallelo.' : 'Hai un margine. Usalo per costruire, e fissa una data entro cui verificare a che punto sei.'}</p>}
          {hasMonths && !short && <Field type="date" label="Quando verificherai il tuo margine?" name="baseReviewDate" value={data.baseReviewDate} required />}
        </>}
        <div className="imagineWishesActions">
          {base === 'a-scadenza' && short && <button type="submit" name="route" value="bridge">Cerco un lavoro ponte</button>}
          {base && <button type="submit" name="route" value="ready">{base === 'a-scadenza' && short ? 'Proseguo, conosco il rischio' : base === 'senza-base' ? coursePage('lavoro-ponte').nextLabel : coursePage('tempo-e-margine').nextLabel}</button>}
          <SaveStatus status={status} />
        </div>
      </fieldset>
    </form><CourseFooter previous={navigation.previous} />
  </article>
}

export function BridgeFound({ data, onSave }) {
  const [open, setOpen] = useState(false)
  const { status, save } = useSave(onSave)
  if (data.bridgeJob?.foundOn && data.startingRoute !== 'bridge') return <a className="imagineWishesContinue" href={coursePage('riprendi').path}>{coursePage('riprendi').nextLabel}</a>
  return <section className="agisciAgendaPanel">
    <button className="imagineWishesContinue" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>Ho trovato il mio lavoro ponte</button>
    {open && <form onSubmit={async (event) => {
      event.preventDefault()
      const inputs = Object.fromEntries(new FormData(event.currentTarget))
      if (await save({ bridgeJob: { ...data.bridgeJob, ...inputs, foundOn: localDateKey() }, baseSituation: 'stabile', startingRoute: 'ready', bridgeConfirmedOn: '' })) {
        window.location.assign(coursePage('riprendi').path)
      }
    }}>
      <h2>Conferma il lavoro ponte</h2><p>Se vuoi, annota il lavoro che hai trovato.</p>
      <fieldset className="agisciBridgeFields" disabled={status === 'saving'}>
        <Field name="role" label="Che lavoro è?" value={data.bridgeJob?.role} />
        <Field name="since" label="Da quando?" type="date" value={data.bridgeJob?.since} />
        <Field name="hours" label="Quali orari ha?" value={data.bridgeJob?.hours} />
        <button className="imagineWishesContinue" type="submit">Conferma e riprendi</button>
      </fieldset><SaveStatus status={status} />
    </form>}
  </section>
}

const bridgeTrack = { slug: 'ponte' }
export function BridgeWeek({ data, onSave, navigation }) {
  const [action, setAction] = useState('')
  const [editing, setEditing] = useState(null)
  const [changes, setChanges] = useState({})
  const week = currentWeek()
  const today = localDateKey()
  const agenda = agendaForTrack(data, bridgeTrack)
  const reviews = data.reviewsByTrack?.ponte || {}
  const [reflection, setReflection] = useState(reviews[week]?.[0] || '')
  const { status, save } = useSave(onSave)
  const dirty = Boolean(Object.keys(changes).length || reflection !== (reviews[week]?.[0] || ''))
  useEffect(() => {
    if (!dirty) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])
  async function saveWeek(event) {
    event.preventDefault()
    const updated = { ...agenda }
    for (const [id, { entry, doneOn }] of Object.entries(changes)) updated[id] = { ...entry, doneOn }
    if (await save({ agendaByTrack: { ...data.agendaByTrack, ponte: updated }, reviewsByTrack: { ...data.reviewsByTrack, ponte: { ...reviews, [week]: [reflection] } } })) setChanges({})
  }
  return <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="bridge-week-title">
    <div className="imagineWishesForm"><h1 id="bridge-week-title">La settimana di ricerca</h1><CourseMedia />
      <p>Settimana {bridgeWeek(data, today)} · Organizza le azioni di ricerca e annota che cosa hai imparato.</p>
      <form onSubmit={(event) => { event.preventDefault(); if (action.trim()) setEditing({ id: crypto.randomUUID(), action: action.trim() }) }}>
        <label className="imagineWishesField">Che cosa farai?<input value={action} onChange={(event) => setAction(event.target.value)} required maxLength={300} /></label>
        <button className="imagineWishesContinue" type="submit" disabled={Boolean(editing) || status === 'saving' || dirty}>Scegli giorno e ora</button>
      </form>
      {editing && <AgendaEditor step={editing} saving={status === 'saving'} onCancel={() => setEditing(null)} onSave={async (entry) => {
        if (await save({ agendaByTrack: { ...data.agendaByTrack, ponte: { ...agenda, [entry.id]: entry } } })) { setEditing(null); setAction('') }
      }} />}
      <form onSubmit={saveWeek}><fieldset disabled={status === 'saving' || Boolean(editing)}>
        <AgendaReview entries={orderedAgenda(agenda).filter(({ doneOn }) => !doneOn || doneOn >= week)} draft={changes} today={today} onChange={(id, value) => setChanges((old) => ({ ...old, [id]: value }))} />
        <label className="imagineWishesField">Che cosa hai imparato questa settimana?<textarea rows={3} value={reflection} onChange={(event) => setReflection(event.target.value)} /></label>
        <button className="imagineWishesContinue" type="submit" disabled={!dirty}>Salva la settimana</button>
      </fieldset></form>
      <SaveStatus status={status} />
      {Object.keys(reviews).some((date) => date < week) && <details className="imagineVisionRecall"><summary>Rileggi le settimane precedenti</summary>
        {Object.keys(reviews).filter((date) => date < week).sort().reverse().map((date) => <SavedDetail key={date} label={`Settimana ${weekOfLabel(date)}`} value={reviews[date]?.[0]} />)}
      </details>}
      {!dirty && !editing && <BridgeFound data={data} onSave={onSave} />}
    </div><CourseFooter previous={navigation.previous} />
  </article>
}

export function BridgeResume({ data, onSave, imagine, respira, compass, navigation }) {
  const chosen = initialPractice(respira).chosen
  const gesture = respiraPracticeTracks.find(({ key }) => key === chosen)
  const { status, save } = useSave(onSave)
  return <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="bridge-resume-title"><div className="imagineWishesForm">
    <h1 id="bridge-resume-title">Hai costruito la tua base. Ora riprendi il tuo obiettivo.</h1><CourseMedia />
    <SavedDetail label="Il tuo lavoro ponte" value={data.bridgeJob?.role || (data.bridgeJob?.foundOn && `Trovato il ${formatDay(data.bridgeJob.foundOn)}`)} />
    <SavedDetail label="Il tuo obiettivo" value={imagineObjective(imagine)} />
    <SavedDetail label="I tuoi primi valori" value={compass?.values?.slice(0, 3).map(({ label }) => label).join(' · ')} />
    <p>Riprendere dopo una pausa può riportare dubbi. Richiama lo stato che hai scelto in Respira prima di continuare.</p>
    <SavedDetail label={gesture?.title || 'Il tuo gesto'} value={gesture?.pose} />
    <h2>Dopo questo periodo, il tuo obiettivo è ancora lo stesso?</h2>
    <div className="imagineWishesActions"><button type="button" disabled={status === 'saving'} onClick={async () => {
      if (await save({ bridgeConfirmedOn: localDateKey() })) window.location.assign(coursePage('tempo-e-margine').path)
    }}>Sì, lo confermo</button>
      <a className="imagineWorkBack" href={`${coursePage('obiettivo').path}?ritorno=agisci`}>Voglio rivederlo</a></div>
    <SaveStatus status={status} />
  </div><CourseFooter previous={navigation.previous} /></article>
}

export function AgisciCapacity({ data, onSave, imagine, navigation }) {
  const current = data.capacity || {}
  const { status, save } = useSave(onSave)
  return <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="agisci-capacity-title"><form className="imagineWishesForm" onSubmit={async (event) => {
    event.preventDefault()
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    const capacity = { ...current, ...fields, hoursPerWeek: Number(fields.hoursPerWeek) }
    if (await save({ capacity })) window.location.assign(coursePage('scelta-strada').path)
  }}>
    <h1 id="agisci-capacity-title">Il tuo tempo e il tuo margine</h1><CourseMedia />
    <SavedDetail label="Gli orari del tuo lavoro ponte" value={data.bridgeJob?.hours} />
    <fieldset className="agisciBridgeFields" disabled={status === 'saving'}>
      <Field label="Quante ore a settimana puoi dedicare al tuo obiettivo, in modo realistico?" type="number" name="hoursPerWeek" min="0" max="168" value={current.hoursPerWeek} required />
      <Field label="In quali momenti?" name="slots" value={current.slots} />
      <Field label="Quanto puoi investire al mese, se serve? (facoltativo)" type="number" name="monthlyBudget" min="0" value={current.monthlyBudget} />
      <Field label="Quale entrata mensile minima protegge la tua base? (facoltativo)" name="minimumIncome" value={current.minimumIncome ?? data.bridgeSearch?.minIncome} />
      <Field label="Che cosa vuoi proteggere mentre costruisci?" name="protect" value={current.protect ?? imagine.workProtect} />
      <Field label="Qual è il segnale che stai chiedendo troppo a te o a chi ti sta vicino?" name="limitSignal" value={current.limitSignal} />
      <button className="imagineWishesContinue" type="submit">Salva e scegli come vuoi lavorare</button>
    </fieldset><SaveStatus status={status} />
  </form><CourseFooter previous={navigation.previous} /></article>
}

