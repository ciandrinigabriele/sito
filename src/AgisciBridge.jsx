import { CourseMedia } from './CourseMedia'
import React, { useEffect, useState } from 'react'
import { courseImage } from './imagine-course-images'
import { BridgeFound, CourseFooter, SavedDetail } from './AgisciHybrid'
import { saveBridgeFields } from './course-answers'

export const bridgeChannels = [
  ['agenzie', 'Agenzie per il lavoro (interinali)'],
  ['annunci', 'Siti di annunci'],
  ['social', 'Social e gruppi locali'],
  ['linkedin', 'LinkedIn'],
  ['contatti', 'Amici e conoscenti'],
  ['aziende', 'Contatto diretto con aziende e attività'],
]
const visibleChannels = bridgeChannels.filter(([value]) => value !== 'linkedin')
const visibleChannelKeys = visibleChannels.map(([value]) => value)

function WorkField({ name, label, help, value }) {
  const fieldId = `agisci-bridge-${name}`
  const helpId = `${fieldId}-help`
  return (
    <div className="imagineWishesField">
      <label className="imagineWishesLabel" htmlFor={fieldId}>{label}</label>
      <p className="agisciBridgeHelp" id={helpId}>{help}</p>
      <textarea id={fieldId} name={name} rows="3" defaultValue={value} aria-describedby={helpId} />
    </div>
  )
}

export function AgisciBridge({ data, onSave, objective, navigation }) {
  const draft = data.bridgeSearch ?? { sectors: data.bridgePlan?.[0], today: data.bridgePlan?.[1] }
  const selectedChannels = draft.channels ?? []
  const [dirty, setDirty] = useState(false)
  const [status, setStatus] = useState('idle')
  const saving = status === 'saving'

  useEffect(() => {
    if (!dirty) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const submit = async (event) => {
    event.preventDefault()
    if (!dirty || saving) return
    const bridgeSearch = saveBridgeFields(draft, new FormData(event.currentTarget), visibleChannelKeys)
    setStatus('saving')
    if (await onSave({ bridgeSearch })) {
      setDirty(false)
      setStatus('saved')
    } else {
      setStatus('error')
    }
  }

  return (
    <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="agisci-bridge-title">
      <img className="imagineWorkArt" src={courseImage('agisci-lavoro-ponte.webp')} alt="Una persona attraversa un ponte verso un quartiere che apre le sue attività all’alba." />
      <div className="imagineWishesForm">
        <h1 id="agisci-bridge-title">Il tuo lavoro ponte</h1><CourseMedia />
        <p>Il passo di oggi è cercare un lavoro che puoi iniziare in tempi brevi e che ti aiuti a coprire le spese essenziali. Il tuo obiettivo resta salvato per quando potrai riprendere il percorso.</p>
        <SavedDetail label="Il tuo obiettivo resta qui. Lo riprendi appena hai una base." value={objective} />
        <form className="agisciBridgeForm" onSubmit={submit} onChange={() => { setDirty(true); setStatus('idle') }}>
          <fieldset className="agisciBridgeFields" disabled={saving} aria-label="Organizza la tua ricerca">
            <h2>L’essenziale</h2>
            <WorkField name="minIncome" label="Quanto ti serve guadagnare al mese, almeno?" help="Parti dalle spese che devi coprire." value={draft.minIncome} />
            <WorkField name="skills" label="Che cosa sai già fare?" help="Ripensa alle tue esperienze passate. Quali capacità hai sviluppato e puoi mettere in gioco da subito?" value={draft.skills} />
            <WorkField name="search" label="Dove e come cercherai?" help="Scrivi le parole che userai, la zona in cui vuoi cercare e chi contatterai per primo." value={draft.search} />
            <WorkField name="today" label="Che cosa puoi fare oggi?" help="Scegli una sola azione concreta che puoi fare oggi." value={draft.today} />
            <label className="imagineWishesField agisciBridgeTime">
              <span className="imagineWishesLabel">A che ora la farai?</span>
              <input type="time" name="time" defaultValue={draft.time ?? ''} />
            </label>
            <details className="imagineVisionRecall" open={Boolean(draft.hours || draft.closer || draft.sectors || draft.missing || selectedChannels.length) || undefined}>
              <summary>Vuoi scegliere un ponte che ti avvicini al tuo obiettivo? (facoltativo)</summary>
              <WorkField name="hours" label="Quali orari ti lasciano tempo ed energia per il tuo obiettivo?" help="Pensa ai momenti che vuoi tenere liberi." value={draft.hours} />
              <WorkField name="closer" label="C’è un lavoro ponte che ti avvicina al tuo obiettivo?" help="Nello stesso settore, dove puoi usare una competenza che ti servirà o dove puoi conoscere persone utili." value={draft.closer} />
              <WorkField name="sectors" label="In quale settore vuoi cercare?" help="Indica i settori che ti interessano oppure lascia aperta la ricerca. Rifletti su quanto presto puoi iniziare, sugli orari e sugli spostamenti." value={draft.sectors} />
              <fieldset className="agisciBridgeChannels">
                <legend>Quali canali userai?</legend>
                <div>
                  {visibleChannels.map(([value, label]) => (
                    <label key={value}>
                      <input type="checkbox" name="channels" value={value} defaultChecked={selectedChannels.includes(value)} />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <WorkField name="missing" label="Che cosa ti manca davvero?" help="Dopo aver guardato le opportunità, scrivi quale risorsa o formazione ti serve per proporti, a che cosa ti serve e dove puoi trovarla." value={draft.missing} />
            </details>
          </fieldset>
          <div className="imagineWishesActions">
            <button type="submit" disabled={!dirty || saving}>{saving ? 'Salvataggio…' : 'Salva il mio primo passo'}</button>
            <p className="imagineWishesStatus" role="status">
              {status === 'error' ? 'Salvataggio non riuscito. Riprova.' : status === 'saved' ? 'Primo passo salvato.' : dirty && !saving ? 'Modifiche da salvare.' : ''}
            </p>
          </div>
        </form>
        {!dirty && <BridgeFound data={data} onSave={onSave} />}
        <p className="agisciBridgeCoaching">Se vuoi un aiuto più personalizzato, <a href="/contatti/">scrivimi per una seduta di coaching</a>. Possiamo partire da quello che hai scritto qui e scegliere insieme il prossimo passo.</p>
      </div>
      <CourseFooter previous={navigation.previous} following={!dirty ? navigation.following : null} />
    </article>
  )
}
