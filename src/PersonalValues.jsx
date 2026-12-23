import React, { Fragment, useEffect, useRef, useState } from 'react'
import { courseImage } from './imagine-course-images'
import { saveAccountCompass } from './client-course-access'
import { compassSteps, compassWelcome, welcomeStepId } from './compass/compass-data'
import { detailsForValue, migrateCompassDraft, rankedCompass, summarizeCompass, valueGaps } from './compass/compass-logic'
import { CompassFinal, FutureWork, ImportantThings, OrderValues, ValueChains, ValueCriteria, ValueGaps, ValuePresence, WorkingValues } from './compass/CompassSteps'
import { CompassNextStep } from './compass/CompassNextStep'
import { CompassMedia } from './compass/CompassMedia'
import './personal-values.css'

export { summarizeCompass }
export function readLegacyCompass(userId) {
  try { return JSON.parse(localStorage.getItem(`personal-values-v1:${userId}`)) || null } catch { return null }
}

export function readSavedCompass(userId) {
  return summarizeCompass(readLegacyCompass(userId))
}

function useCompassDraft(userId, sync, accountCompass) {
  const key = `personal-values-v1:${userId}`
  const pendingKey = `${key}:pending`
  const [draft, setDraft] = useState(() => {
    if (sync) {
      try {
        const pending = JSON.parse(localStorage.getItem(pendingKey))
        if (pending?.draft && pending.revision === (accountCompass?.revision ?? 0)) return migrateCompassDraft(pending.draft)
      } catch { /* The account copy is still available. */ }
    }
    return migrateCompassDraft(accountCompass?.draft || readLegacyCompass(userId))
  })
  const revision = useRef(accountCompass?.revision ?? 0)
  const lastSaved = useRef(accountCompass?.draft ? draft : null)
  const queue = useRef(Promise.resolve())
  const latest = useRef(draft)
  const [status, setStatus] = useState('saved')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    latest.current = draft
    if (!sync) {
      try { localStorage.setItem(key, JSON.stringify(draft)); setStatus('saved') } catch { setStatus('error') }
      return
    }

    // A recovered pending copy must be saved even before the next edit.
    if (draft === lastSaved.current && !retry) {
      try { if (!localStorage.getItem(pendingKey)) return } catch { return }
    }
    let active = true
    function backup(value) {
      try { localStorage.setItem(pendingKey, JSON.stringify({ draft: value, revision: revision.current })) } catch { /* Account saves still work. */ }
    }
    if (draft === lastSaved.current) {
      try {
        const pending = JSON.parse(localStorage.getItem(pendingKey))
        if (!pending?.draft || pending.revision !== revision.current) return
      } catch { return }
    }
    backup(draft)
    setStatus('saving')
    const timeout = setTimeout(() => {
      queue.current = queue.current.then(async () => {
        if (!active) return
        backup(draft)
        try {
          revision.current = await saveAccountCompass(userId, draft, revision.current)
          lastSaved.current = draft
          if (latest.current !== draft) backup(latest.current)
          if (active) {
            try { localStorage.removeItem(pendingKey) } catch { /* Storage is optional. */ }
            setStatus('saved')
          }
        } catch (error) {
          if (active) setStatus(error.message === 'COMPASS_CHANGED' ? 'conflict' : 'error')
        }
      })
    }, 350)
    return () => { active = false; clearTimeout(timeout) }
  }, [draft, key, pendingKey, retry, sync, userId])

  useEffect(() => {
    if (!sync || status !== 'saving') return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [sync, status])

  return { draft, change: setDraft, status, retrySave: () => setRetry((value) => value + 1) }
}

export function PersonalValues({ userId, sync = false, accountCompass, continuation, returnHref, requestAudio }) {
  const { draft, change, status, retrySave } = useCompassDraft(userId, sync, accountCompass)
  const heading = useRef(null)
  const pageChanged = useRef(false)
  const [validation, setValidation] = useState('')
  const { stepId, entries, details } = draft
  const isWelcome = stepId === welcomeStepId
  const index = compassSteps.findIndex(({ id }) => id === stepId)
  const step = isWelcome ? compassWelcome : compassSteps[index]
  const isNextStep = stepId === 'prossimo-passo'
  const values = rankedCompass(draft)
  const gaps = valueGaps(values, details)

  useEffect(() => {
    if (!pageChanged.current) return
    pageChanged.current = false
    heading.current.focus({ preventScroll: true })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [stepId])

  function goTo(id, complete = false) {
    if (id === stepId) return
    pageChanged.current = true
    setValidation('')
    change((old) => ({
      ...old, stepId: id,
      visitedSteps: [...new Set([...old.visitedSteps, id])],
      completedSteps: complete ? [...new Set([...old.completedSteps, old.stepId])] : old.completedSteps,
    }))
  }
  function next() {
    if (stepId === 'importanti' && entries.filter(({ source }) => source.trim()).length < 3) {
      setValidation('Scrivine almeno tre per costruire la tua Bussola.')
      return
    }
    goTo(compassSteps[index + 1].id, true)
  }
  function onEntry(entryIndex, entry) {
    setValidation('')
    change((old) => ({ ...old, entries: old.entries.map((item, position) => position === entryIndex ? entry : item) }))
  }
  const onField = (field, value) => change((old) => ({ ...old, [field]: value }))
  const onDetail = (id, field, value) => change((old) => ({
    ...old, details: { ...old.details, [id]: { ...Object.getOwnPropertyDescriptor(old.details, id)?.value, [field]: value } },
  }))
  const getDetails = (value) => detailsForValue(details, value)
  const shared = { values, getDetails, onDetail, draft, onField, change, gaps }
  const views = {
    importanti: <ImportantThings entries={entries} onEntry={onEntry} />,
    'mezzi-fini': <ValueChains entries={entries} onEntry={onEntry} />,
    ordine: <OrderValues {...shared} />,
    criteri: <ValueCriteria {...shared} />,
    spazio: <ValuePresence {...shared} />,
    scarto: <ValueGaps {...shared} />,
    'lavoro-attuale': <WorkingValues {...shared} />,
    'lavoro-immaginato': <FutureWork {...shared} />,
    bussola: <CompassFinal {...shared} />,
  }
  const statusText = sync
    ? { saved: 'Salvato nel tuo account', saving: 'Salvataggio…', error: 'Le modifiche attendono il salvataggio', conflict: 'La Bussola è stata aggiornata da un altro dispositivo' }[status]
    : status === 'saved' ? 'Bozza salvata su questo dispositivo' : 'Salvataggio locale non disponibile'

  return <main className="personalValues">
    <header><a href="/area-clienti/">← Area clienti</a><span role="status">{statusText}</span></header>
    <section className="pvCard">
      {status === 'error' && <button className="pvNoPrint" type="button" onClick={retrySave}>Riprova il salvataggio</button>}
      {status === 'conflict' && <button className="pvNoPrint" type="button" onClick={() => window.location.reload()}>Apri l’ultima versione salvata</button>}
      <p className="pvStep">La Bussola dei Valori · {isWelcome ? 'Benvenuto' : `Passaggio ${index + 1} di ${compassSteps.length}`}</p>
      <progress aria-label="Avanzamento" max={compassSteps.length} value={index + 1} />
      {isNextStep ? <CompassNextStep step={step} headingRef={heading} {...continuation} /> : isWelcome ? <>
        <h1 ref={heading} tabIndex={-1}>{step.title}</h1>
        <CompassMedia key={stepId} stepId={stepId} requestAudio={requestAudio} />
        <p className="pvInstructions">{step.instructions}</p>
        <h2>Come funziona</h2>
        <p>{step.howItWorks}</p>
        <h2>Tre cose pratiche</h2>
        <ul>{step.practical.map((line) => <li key={line}>{line}</li>)}</ul>
        <p>{step.closing}</p>
      </> : <Fragment key={stepId}>
        <img className="pvLessonArt" src={courseImage(step.image)} alt={step.alt} />
        <h1 ref={heading} tabIndex={-1}>{step.title}</h1>
        <CompassMedia key={stepId} stepId={stepId} requestAudio={requestAudio} />
        <p className="pvInstructions">{step.instructions}</p>
        {index >= 2 && !values.length && <p>La tua lista è ancora vuota. Puoi aggiungere dei valori tornando ai primi passaggi.</p>}
        <div>{views[stepId]}</div>
      </Fragment>}
      {validation && <p role="status" className="pvValidation">{validation}</p>}
      <nav aria-label="Passaggi della Bussola">
        {index >= 0 && <button type="button" onClick={() => goTo(index > 0 ? compassSteps[index - 1].id : welcomeStepId)}>Indietro</button>}
        {index < compassSteps.length - 1 && <button type="button" onClick={next}>{stepId === 'bussola' ? 'Scopri come continuare →' : isWelcome ? 'Inizia dalla prima pagina →' : 'Continua →'}</button>}
        {returnHref && stepId === 'bussola' && <a className="pvReturnLink" href={returnHref}>Torna a «I tuoi valori»</a>}
        {(stepId === 'bussola' || isNextStep) && <button type="button" onClick={() => goTo(welcomeStepId)}>Torna all’inizio della Bussola</button>}
        <details className="pvStepIndex" key={`indice-${stepId}`}><summary>Rivedi i passaggi</summary><ol>
          <li><button type="button" aria-current={isWelcome ? 'step' : undefined} onClick={() => goTo(welcomeStepId)}>
            <strong>Benvenuto</strong><span>{draft.completedSteps.includes(welcomeStepId) ? 'Completato' : draft.visitedSteps.includes(welcomeStepId) ? 'Iniziato' : 'Da fare'}</span>
          </button></li>
          {compassSteps.map(({ id, title }) => <li key={id}><button type="button" aria-current={id === stepId ? 'step' : undefined} onClick={() => goTo(id)}>
            <strong>{title}</strong><span>{draft.completedSteps.includes(id) ? 'Completato' : draft.visitedSteps.includes(id) ? 'Iniziato' : 'Da fare'}</span>
          </button></li>)}
        </ol></details>
      </nav>
    </section>
  </main>
}

