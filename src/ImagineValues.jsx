import { CourseMedia } from './CourseMedia'
import React, { useState } from 'react'
import { coursePage, valueComparison } from './course-map'
import { CourseFooter, SavedDetail } from './AgisciHybrid'
import { courseConditions } from './imagine-course-data'

export function ValueComparisonSummary({ data, compass }) {
  const { best } = valueComparison(data, compass)
  if (!best.length) return null
  return <aside className="imagineVisionExample">
    <strong>Il confronto con i tuoi valori</strong>
    <p>{best.length === 1 ? `La possibilità che rispetta di più i tuoi valori è «${best[0].label}».` : `Il confronto dà lo stesso risultato per: ${best.map(({ label }) => `«${label}»`).join(' e ')}.`} La scelta resta tua.</p>
  </aside>
}

const conditionQuestions = [
  ['valuesMust', 'must', 'Che cosa è irrinunciabile nel tuo prossimo lavoro?', 'Per esempio: orari che mi lascino le sere libere, un ambiente in cui posso imparare.', 'Per me è irrinunciabile…'],
  ['valuesRefuse', 'refuse', 'Che cosa non sei più disposto ad accettare?', 'Pensa a quello che oggi ti pesa e che non vuoi ritrovare nel prossimo lavoro.', 'Non accetto più…'],
]

function ValueConditions({ data, compass, save, saving }) {
  const saved = courseConditions(data, compass)
  const [draft, setDraft] = useState(() => Object.fromEntries(conditionQuestions.map(([key, from]) => [key, saved[from]])))
  const dirty = conditionQuestions.some(([key, from]) => (draft[key] || '') !== (saved[from] || ''))
  return <form className="agisciBridgeFields" onSubmit={async (event) => { event.preventDefault(); await save(draft) }}>
    <fieldset disabled={saving}>
      <legend><strong>Le tue condizioni</strong></legend>
      <p>Prima di scegliere l’obiettivo, decidi che cosa deve rispettare il tuo prossimo lavoro.</p>
      {conditionQuestions.map(([key, , label, help, placeholder]) => <label className="imagineWishesField" key={key}>
        <strong className="imagineWishesLabel">{label}</strong><span>{help}</span>
        <textarea rows={2} maxLength={500} placeholder={placeholder} value={draft[key] || ''}
          onChange={(event) => setDraft((old) => ({ ...old, [key]: event.target.value }))} />
      </label>)}
      <div className="imagineWishesActions"><button type="submit" disabled={!dirty}>Salva le condizioni</button></div>
    </fieldset>
  </form>
}

export function ImagineValues({ data, compass, onSave, navigation }) {
  const [draft, setDraft] = useState(data.valuesCheck || {})
  const [status, setStatus] = useState('')
  const { values, options } = valueComparison(data, compass)
  const dirty = JSON.stringify(draft) !== JSON.stringify(data.valuesCheck || {})
  async function save(changes) {
    setStatus('saving')
    const saved = await onSave(changes)
    setStatus(saved ? 'saved' : 'error')
    return saved
  }
  return <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="imagine-values-title">
    <div className="imagineWishesForm"><h1 id="imagine-values-title">I tuoi valori</h1><CourseMedia />
      <p>Prima di scegliere un obiettivo, guarda che cosa deve rispettare. I tuoi valori ti aiutano a riconoscere un lavoro che lasci spazio a ciò che conta per te.</p>
      {!values.length ? <div className="imagineWishesActions">
        <a className="imagineWishesContinue" href="/area-clienti/bussola/?ritorno=immagina">Compila la Bussola dei Valori</a>
        <button type="button" className="imagineWorkBack" disabled={status === 'saving'} onClick={async () => {
          if (await save({ valuesSkipped: true })) window.location.assign(coursePage('obiettivo').path)
        }}>Continua senza la Bussola</button>
      </div> : <>
        {values.map(({ label, work, life }) => <SavedDetail key={label} label={label} value={work || life || 'Riprendi questo valore nella Bussola per rileggere il criterio.'} />)}
        <SavedDetail label="Valori con poco spazio" value={compass.gaps?.filter(({ gap }) => gap >= 4).map(({ label }) => label).join(' · ')} />
        <a className="imagineWorkBack" href="/area-clienti/bussola/?ritorno=immagina">Rivedi la Bussola dei Valori</a>
        <ValueConditions data={data} compass={compass} save={(changes) => save(changes)} saving={status === 'saving'} />
        {!options.length && <p><a href={coursePage('lavoro-possibile').path}>Scrivi le possibilità di lavoro</a> per confrontarle qui.</p>}
        {!!options.length && <form onSubmit={async (event) => { event.preventDefault(); await save({ valuesCheck: draft }) }}>
          {options.map(({ label, index }) => <fieldset className="agisciBridgeFields" key={index} disabled={status === 'saving'}>
            <legend><strong>{label}</strong></legend>
            {values.map(({ label: name }) => <label className="imagineWishesField" key={name}>Questa possibilità rispetta «{name}»?
              <select value={draft[index]?.[name] || ''} onChange={(event) => {
                const value = event.target.value
                setDraft((old) => ({ ...old, [index]: { ...old[index], [name]: value } }))
              }}>
                <option value="">Scegli una risposta</option><option value="si">La rispetta</option><option value="forse">Non so</option><option value="no">Non la rispetta</option>
              </select>
            </label>)}
          </fieldset>)}
          <div className="imagineWishesActions"><button type="submit" disabled={!dirty || status === 'saving'}>Salva il confronto</button></div>
        </form>}
        <ValueComparisonSummary data={{ ...data, valuesCheck: draft }} compass={compass} />
      </>}
      <p className="imagineWishesStatus" role="status">{{ saving: 'Salvataggio…', error: 'Salvataggio non riuscito. Riprova.', saved: 'Risposte salvate.' }[status] || ''}</p>
    </div><CourseFooter previous={navigation.previous} following={values.length && !dirty ? navigation.following : null} />
  </article>
}
