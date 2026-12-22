import { capacityOverages } from "./course-map"
import { CourseFooter, SavedDetail } from "./AgisciHybrid"
import { CourseMedia } from './CourseMedia'
import React, { useEffect, useId, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react'
import { AgendaEditor, actionPlanForTrack, agendaForTrack, agendaWhen } from './AgisciAgenda'
import { formatCourseDay, imagineObjective, weekOfLabel } from './imagine-course-data'
import { courseImage } from './imagine-course-images'

const stepTypes = {
  verification: 'Verifica sul campo',
  skill: 'Competenza da acquisire',
  accountant: 'Commercialista',
  consultant: 'Altra consulenza',
  custom: 'Azione personalizzata',
}

const learningMethods = [
  'Corso tecnico specifico',
  'Tirocinio, affiancamento o pratica',
  'Studio su libri e manuali',
  'Formazione online',
]

export function timelineEndpoints(data, imagine, track) {
  const [start, finish] = data.roadEndpointsByTrack?.[track.slug] ?? data.roadEndpoints ?? []
  return {
    start: start ?? (data.bridgeSearch?.skills?.trim() || imagine.workResourcesHave || ''),
    finish: finish ?? imagineObjective(imagine),
  }
}

function savedTimeline(data, imagine, track) {
  const steps = data.timelineStepsByTrack?.[track.slug] ?? (data.milestonesByTrack?.[track.slug] ?? [])
    .map((action, index) => ({ id: `legacy-${index}`, type: 'custom', action }))
    .filter(({ action }) => typeof action === 'string' && action.trim())
  return { ...timelineEndpoints(data, imagine, track), steps }
}

export function timelineRecapItems(data, track) {
  const steps = data.timelineStepsByTrack?.[track.slug]
  if (!steps) {
    return (data.milestonesByTrack?.[track.slug] ?? [])
      .map((text, index) => ({ id: `legacy-${index}`, text }))
      .filter(({ text }) => typeof text === 'string' && text.trim())
  }
  return steps.map((step) => ({
    id: step.id,
    text: [
      step.name ? `${stepTypes[step.type]} · ${step.name}` : stepTypes[step.type],
      ...(step.methods ?? []),
      step.notes,
      step.action?.trim() !== step.name?.trim() && step.action,
      step.due && `Entro il ${step.due.split('-').reverse().join('/')}`,
      step.done && `Completata quando ${step.done}`,
    ].filter(Boolean).join('\n'),
  }))
}

function TextField({ label, value, onChange, children }) {
  const fieldId = useId()
  const hintId = `${fieldId}-hint`
  return (
    <div className="imagineWishesField">
      <label className="imagineWishesLabel" htmlFor={fieldId}>{label}</label>
      {children && <div id={hintId}>{children}</div>}
      <textarea id={fieldId} aria-describedby={children ? hintId : undefined} rows={3}
        value={value ?? ''} onChange={(event) => onChange(event.target.value)} />
    </div>
  )
}

function StepCard({ step, index, length, isIndependent, agendaEntry, onSchedule, onChange, onMove, onRemove }) {
  const [confirmRemoval, setConfirmRemoval] = useState(false)
  const removeButton = useRef(null)
  const removalPrompt = useRef(null)
  useEffect(() => {
    if (confirmRemoval) removalPrompt.current?.focus()
  }, [confirmRemoval])
  const title = stepTypes[step.type]
  const update = (key) => (value) => onChange({ ...step, [key]: value })
  const nameLabel = {
    verification: 'Chi vuoi sentire?',
    skill: 'Quale competenza ti serve?',
    accountant: 'Chi vuoi contattare?',
    consultant: 'Quale professionista vuoi cercare?',
    custom: 'Come chiami quest’azione?',
  }[step.type]
  const notesLabel = {
    verification: 'Che cosa vuoi verificare?',
    accountant: 'Dove lo cerchi e quali domande porti al primo incontro?',
    consultant: 'Su quale decisione o difficoltà ti serve aiuto?',
  }[step.type]

  function toggleMethod(method, checked) {
    const methods = step.methods ?? []
    update('methods')(checked ? [...methods, method] : methods.filter((item) => item !== method))
  }

  return (
    <li className="agisciTimelineStep">
      <div className="agisciTimelineStepHeader">
        <h3 id={`azione-${step.id}`} tabIndex={-1}><span>{index + 1}</span> {title}</h3>
        <div className="agisciTimelineStepActions">
          <button type="button" disabled={index === 0} onClick={() => onMove(-1)} aria-label={`Sposta prima l’azione ${index + 1}`}><ArrowUp size={18} aria-hidden="true" /></button>
          <button type="button" disabled={index + 1 === length} onClick={() => onMove(1)} aria-label={`Sposta dopo l’azione ${index + 1}`}><ArrowDown size={18} aria-hidden="true" /></button>
          <button type="button" ref={removeButton} onClick={() => agendaEntry ? setConfirmRemoval(true) : onRemove(false)}
            aria-label={`Rimuovi l’azione ${index + 1}`}><X size={18} aria-hidden="true" /></button>
        </div>
      </div>
      {confirmRemoval && agendaEntry && (
        <div className="agisciAgendaCallout" role="group" aria-labelledby={`rimozione-azione-${step.id}`}>
          <p id={`rimozione-azione-${step.id}`} ref={removalPrompt} tabIndex={-1}>
            {agendaEntry.doneOn
              ? 'L’azione risulta completata. Puoi toglierla dalla timeline e conservare lo storico in agenda.'
              : 'Quest’azione ha un appuntamento in agenda. Vuoi tenerlo anche dopo averla tolta dalla timeline?'}
          </p>
          <div className="imagineWishesActions">
            <button type="button" onClick={() => onRemove(false)}>Rimuovi solo dalla timeline</button>
            {!agendaEntry.doneOn && <button type="button" onClick={() => onRemove(true)}>Rimuovi anche dall’agenda</button>}
            <button type="button" onClick={() => { setConfirmRemoval(false); removeButton.current?.focus() }}>Annulla</button>
          </div>
        </div>
      )}
      {step.type === 'verification' && (
        <p>{isIndependent
          ? 'Descrivi il tuo prodotto o servizio a una persona che potrebbe acquistarlo. Chiedile in quale situazione le servirebbe, se lo comprerebbe e a quali condizioni.'
          : 'Parla con chi fa il lavoro che ti interessa. Chiedi come si svolge una giornata tipo, quali competenze usa e come ha iniziato.'}</p>
      )}
      {step.type === 'accountant' && (
        <p>Chiedi se segue attività simili alla tua, che cosa comprende il primo incontro e quanto costa.
          {' '}<a href="https://ricerca.commercialisti.it/RicercaIscritti" target="_blank" rel="noreferrer">Cerca un commercialista nell’Albo nazionale</a>.</p>
      )}
      <TextField label={nameLabel} value={step.name} onChange={update('name')} />
      {step.type === 'skill' && (
        <fieldset className="agisciBridgeChannels">
          <legend>Come vuoi acquisirla?</legend>
          <div>
            {learningMethods.map((method) => (
              <label key={method}>
                <input type="checkbox" checked={step.methods?.includes(method) ?? false}
                  onChange={(event) => toggleMethod(method, event.target.checked)} />
                {method}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {notesLabel && <TextField label={notesLabel} value={step.notes} onChange={update('notes')} />}
      <TextField label="Che cosa fai?" value={step.action} onChange={update('action')} />
      <div className="agisciTimelinePair">
        <label className="imagineWishesField">
          <strong className="imagineWishesLabel">Entro quando?</strong>
          <input type="date" value={step.due ?? ''} onChange={(event) => update('due')(event.target.value)} />
        </label>
        <TextField label="Come saprai di aver completato l’azione?" value={step.done} onChange={update('done')} />
      </div>
      <div className="imagineWishesActions agisciTimelineSchedule">
        <button type="button" onClick={onSchedule} disabled={!step.action?.trim() && !step.name?.trim()}>
          {agendaEntry ? 'Modifica in agenda' : 'Pianifica questa azione'}
        </button>
        {agendaEntry && <strong>{agendaWhen(agendaEntry)}{agendaEntry.doneOn && ' · Completata'}</strong>}
      </div>
    </li>
  )
}

export function AgisciTimeline({ data, onSave, imagine, track, navigation }) {
  const [lastSaved, setLastSaved] = useState(() => savedTimeline(data, imagine, track))
  const [draft, setDraft] = useState(lastSaved)
  const [status, setStatus] = useState('idle')
  const [agendaStepId, setAgendaStepId] = useState('')
  const [agendaRemovals, setAgendaRemovals] = useState([])
  const pendingFocus = useRef(null)
  const customButton = useRef(null)
  const dirty = draft !== lastSaved
  const saving = status === 'saving'
  const isIndependent = track.slug === 'indipendente'
  const agenda = agendaForTrack(data, track)
  const agendaStep = draft.steps.find(({ id }) => id === agendaStepId)
  const objective = imagineObjective(imagine)
  const hasDifferentObjective = objective && lastSaved.finish.trim() !== objective
  const draftMatchesObjective = draft.finish.trim() === objective

  useEffect(() => {
    if (!dirty) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  useEffect(() => {
    if (!pendingFocus.current) return
    document.getElementById(`azione-${pendingFocus.current}`)?.focus()
    pendingFocus.current = null
  }, [draft.steps])

  function change(update) {
    setDraft((current) => ({ ...current, ...update(current) }))
    setStatus('idle')
  }

  function addStep(type) {
    const id = crypto.randomUUID()
    pendingFocus.current = id
    change(({ steps }) => ({ steps: [...steps, { id, type }] }))
  }

  function moveStep(index, direction) {
    change(({ steps }) => {
      const reordered = steps.slice()
      const [moved] = reordered.splice(index, 1)
      reordered.splice(index + direction, 0, moved)
      return { steps: reordered }
    })
  }

  function removeStep(id, removeAppointment) {
    change(({ steps }) => ({ steps: steps.filter((step) => step.id !== id) }))
    if (removeAppointment) setAgendaRemovals((ids) => [...ids, id])
    if (agendaStepId === id) setAgendaStepId('')
    customButton.current?.focus()
  }

  async function saveTimeline(entry) {
    if (saving || (!dirty && !entry)) return
    const updatedAgenda = { ...agenda }
    for (const id of agendaRemovals) delete updatedAgenda[id]
    for (const step of draft.steps) {
      const savedEntry = updatedAgenda[step.id]
      const action = step.action?.trim() || step.name?.trim()
      if (savedEntry && action) updatedAgenda[step.id] = { ...savedEntry, action }
    }
    if (entry) updatedAgenda[entry.id] = entry
    const plan = actionPlanForTrack(data, track)
    setStatus('saving')
    if (await onSave({
      roadEndpointsByTrack: { ...data.roadEndpointsByTrack, [track.slug]: [draft.start, draft.finish] },
      timelineStepsByTrack: { ...data.timelineStepsByTrack, [track.slug]: draft.steps },
      agendaByTrack: { ...data.agendaByTrack, [track.slug]: updatedAgenda },
      ...(agendaRemovals.includes(plan.firstAgendaId) && {
        actionPlanByTrack: { ...data.actionPlanByTrack, [track.slug]: { ...plan, firstAgendaId: '' } },
      }),
    })) {
      setLastSaved(draft)
      setAgendaRemovals([])
      setStatus(entry ? 'scheduled' : 'saved')
      if (entry) {
        setAgendaStepId('')
        document.getElementById(`azione-${entry.id}`)?.focus()
      }
    } else {
      setStatus('error')
    }
  }

  return (
    <article className="imagineWishes imagineVision imagineCourse agisciTimeline" aria-labelledby="agisci-timeline-title">
      <img className="agisciRoadArt" src={courseImage('agisci-timeline-citta-futura.webp')} width="1600" height="800"
        alt="Una passerella con punti luminosi collega Partenza e Arrivo sopra una città futuristica immaginaria." />
      <form className="imagineWishesForm" onSubmit={(event) => {
        event.preventDefault()
        saveTimeline()
      }}>
        <h1 id="agisci-timeline-title">La tua timeline</h1><CourseMedia />
          {data.capacity?.hoursPerWeek != null && <p><strong>Hai circa {data.capacity.hoursPerWeek} ore a settimana.</strong></p>}
          {capacityOverages(data.agendaByTrack?.[track.slug], data.capacity?.hoursPerWeek).map(({ date }) => <p role="status" key={date}>La settimana {weekOfLabel(date)} supera il tempo che hai indicato. Puoi distribuire le azioni su più settimane.</p>)}
          <SavedDetail label="Verifica del margine in agenda" value={formatCourseDay(data.baseReviewDate)} />
        <p>Rileggi da dove parti e il risultato a cui vuoi arrivare.</p>
        <fieldset className="agisciTimelineEditor" disabled={saving} aria-label="Organizza la tua timeline">
          <div className="agisciTimelinePair agisciTimelineEndpoints">
            <TextField label="Partenza · Le tue risorse e competenze" value={draft.start} onChange={(start) => change(() => ({ start }))}>
              <span>Riprendi quello che hai già e sai fare per il tuo obiettivo.</span>
            </TextField>
            <TextField label="Arrivo · Il tuo obiettivo" value={draft.finish} onChange={(finish) => change(() => ({ finish }))}>
              <span>Rileggi il risultato che hai definito in Immagina.{imagine.workDeadline?.trim() && ` La scadenza che hai scelto: ${imagine.workDeadline.trim().replace(/[.\s]+$/, '')}.`}</span>
            </TextField>
          </div>
          {hasDifferentObjective && (
            <section className="agisciAgendaCallout agisciTimelineObjective" aria-labelledby="agisci-timeline-objective">
              <h2 id="agisci-timeline-objective">Il tuo obiettivo in Immagina è diverso</h2>
              <p>{objective}</p>
              <div className="imagineWishesActions">
                <button type="button" disabled={draftMatchesObjective} onClick={() => change(() => ({ finish: objective }))}>
                  Riprendi l’obiettivo aggiornato
                </button>
                <p className="imagineWishesStatus" role="status">{draftMatchesObjective ? 'Obiettivo riportato. Salva la timeline per confermare.' : ''}</p>
              </div>
            </section>
          )}
          {imagine.workResourcesNeed?.trim() && (
            <details className="imagineVisionRecall">
              <summary>Rivedi le risorse da trovare che hai scritto in Immagina</summary>
              <p className="imaginePreviousAnswer">{imagine.workResourcesNeed}</p>
            </details>
          )}
          <section aria-labelledby="agisci-timeline-actions" className="agisciTimelineSteps">
            <div className="agisciTimelineLibrary">
              <h2 id="agisci-timeline-actions">Le tue azioni</h2>
              <p id="agisci-timeline-guide">Scegli un’azione già pronta qui sotto per aggiungerla alla timeline, oppure creane una personalizzata. Per ogni azione scrivi che cosa farai, entro quando e come saprai di averla completata. Usa le frecce per cambiare l’ordine, poi salva la timeline.</p>
              <p className="agisciAgendaCallout"><strong>Vuoi capire se questa strada fa per te?</strong> Prima di investire tempo o denaro, aggiungi una «Verifica sul campo» e decidi che cosa vuoi scoprire.</p>
              <div className="agisciTimelineChoices" role="group" aria-label="Aggiungi un’azione" aria-describedby="agisci-timeline-guide">
                {Object.entries(stepTypes).filter(([type]) => type !== 'custom' && (type !== 'accountant' || isIndependent))
                  .map(([type, label]) => (
                    <button className="agisciTimelineChoice" type="button" key={type} onClick={() => addStep(type)}>
                      <Plus size={20} aria-hidden="true" /> {label}
                    </button>
                  ))}
                <button className="agisciTimelineChoice agisciTimelineCustom" type="button" ref={customButton} onClick={() => addStep('custom')}>
                  <Plus size={20} aria-hidden="true" /> Aggiungi un’azione personalizzata
                </button>
              </div>
            </div>
            {draft.steps.length > 0 && (
              <ol className="agisciTimelineList">
                {draft.steps.map((step, index) => (
                  <StepCard key={step.id} step={step} index={index} length={draft.steps.length} isIndependent={isIndependent}
                    agendaEntry={agenda[step.id]}
                    onSchedule={() => { setAgendaStepId(step.id); setStatus('idle') }}
                    onChange={(updated) => change(({ steps }) => ({ steps: steps.map((item) => item.id === step.id ? updated : item) }))}
                    onMove={(direction) => moveStep(index, direction)}
                    onRemove={(removeAppointment) => removeStep(step.id, removeAppointment)} />
                ))}
              </ol>
            )}
          </section>
        </fieldset>
        <div className="imagineWishesActions">
          <button type="submit" disabled={!dirty || saving}>{saving ? 'Salvataggio…' : 'Salva la timeline'}</button>
          {!dirty && !agendaStep && <a className="imagineWishesContinue" href={navigation.following.path}>{navigation.following.nextLabel}</a>}
          {!dirty && !agendaStep && !draft.steps.length && <p className="imagineWishesStatus">Non hai ancora aggiunto azioni: puoi andare avanti, ma il piano d’azione partirà vuoto.</p>}
          <p className="imagineWishesStatus" role="status">
            {status === 'error' ? 'Salvataggio non riuscito. Riprova.' : status === 'scheduled' ? 'Azione salvata in agenda.' : status === 'saved' ? 'Timeline salvata.' : dirty && !saving ? 'Modifiche da salvare.' : ''}
          </p>
        </div>
      </form>
      {agendaStep && <AgendaEditor key={agendaStep.id} step={agendaStep} entry={agenda[agendaStep.id]}
        saving={saving} onSave={saveTimeline}
        onCancel={() => { setAgendaStepId(''); document.getElementById(`azione-${agendaStep.id}`)?.focus() }} />}
      <CourseFooter previous={navigation.previous} />
    </article>
  )
}
