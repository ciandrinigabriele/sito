import { CourseMedia } from './CourseMedia'
import React, { useEffect, useId, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, Save, Sparkles } from 'lucide-react'
import { courseImage } from './imagine-course-images'
import { textAnswerFields } from './course-answers'
import './imagine-wishes.css'

const wishLabels = ['Primo desiderio', 'Secondo desiderio', 'Terzo desiderio']
const optionLabels = ['Prima possibilità', 'Seconda possibilità (facoltativa)']

function writtenEntries(labels, entries) {
  return labels.map((label, index) => ({ label, text: entries?.[index] }))
    .filter(({ text }) => typeof text === 'string' && text.trim())
}

export function ImagineForm({ labels, savedEntries, onSave, title, children, placeholder, fieldHelp, fieldContext, closing, saveLabel, savedLabel, heading: Heading = 'h2', next, afterSave, extraDirty = false, numberFields = labels.length > 1 }) {
  const formId = useId()
  const [lastSaved, setLastSaved] = useState(() => textAnswerFields(savedEntries, labels.length))
  const [entries, setEntries] = useState(lastSaved)
  const [status, setStatus] = useState('idle')
  const dirty = extraDirty || entries.some((entry, index) => entry !== lastSaved[index])
  const saving = status === 'saving'
  const canContinue = next && !dirty && !saving && (!next.requiresSavedEntry || lastSaved.some((entry) => entry.trim()))
  const singleField = labels.length === 1

  useEffect(() => {
    if (!dirty) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const submit = async (event) => {
    event.preventDefault()
    if (!dirty || saving) return
    setStatus('saving')
    if (await onSave(entries)) {
      setLastSaved(entries)
      setStatus('saved')
    } else {
      setStatus('error')
    }
  }

  return (
    <form className="imagineWishesForm" onSubmit={submit} aria-labelledby="imagine-exercise-title">
      <Heading id="imagine-exercise-title">{title}</Heading>{Heading === "h1" && <CourseMedia />}
      <div className="imagineWishesHint" id="imagine-exercise-hint" inert={saving ? '' : undefined}>{children}</div>
      <div className={`imagineWishesGrid imagineWishesGrid${labels.length}`} role="group" aria-labelledby="imagine-exercise-title" aria-describedby="imagine-exercise-hint">
        {labels.map((label, index) => (
          <div className="imagineWishesField" key={label}>
            <label className="imagineWishesLabel" htmlFor={`${formId}-input-${index}`}>{numberFields && <span aria-hidden="true">{index + 1}</span>}{label}</label>
            {fieldHelp?.[index] && <span className="imagineWishesFieldHelp" id={`${formId}-help-${index}`}>{fieldHelp[index]}</span>}
            {fieldContext?.[index] && <div inert={saving ? '' : undefined}>{fieldContext[index]}</div>}
            <textarea
              id={`${formId}-input-${index}`}
              name={`imagine-${index + 1}`}
              aria-describedby={fieldHelp?.[index] ? `${formId}-help-${index}` : undefined}
              rows={singleField ? 9 : 4}
              placeholder={Array.isArray(placeholder) ? placeholder[index] : placeholder}
              disabled={saving}
              value={entries[index]}
              onChange={(event) => {
                const value = event.target.value
                setEntries((previous) => previous.map((entry, position) => position === index ? value : entry))
                if (status === 'saved') setStatus('idle')
              }}
            />
          </div>
        ))}
      </div>
      {closing && <div inert={saving ? '' : undefined}>{closing}</div>}
      <div className="imagineWishesActions">
        <button type="submit" disabled={!dirty || saving}>
          <Save size={18} aria-hidden="true" /> {saving ? 'Salvataggio…' : saveLabel}
        </button>
        {canContinue && <a className="imagineWishesContinue" href={next.href}>{next.label} <ArrowRight size={18} aria-hidden="true" /></a>}
        {!dirty && !saving && afterSave}
        {next && !next.requiresSavedEntry && !canContinue && <button type="button" disabled>{next.label} <ArrowRight size={18} aria-hidden="true" /></button>}
        <p className="imagineWishesStatus" role="status">
          {status === 'error' ? 'Salvataggio non riuscito. Riprova.' :
            status === 'saved' && !dirty ? <><Check size={18} aria-hidden="true" /> {savedLabel}</> :
            dirty && !saving ? 'Modifiche da salvare.' : ''}
        </p>
      </div>
    </form>
  )
}

export function ImagineWishes({ savedWishes, onSave, nextHref, nextLabel }) {
  return (
    <article className="imagineWishes" aria-labelledby="imagine-title">
      <header className="imagineWishesHero">
        <img
          className="imagineWishesArt"
          src={courseImage('immagina-genio-lampada-futuro.webp')}
          width="1672"
          height="941"
          alt="Gabriele nei panni del Genio emerge in una scia di luce dalla lampada futuristica."
        />
        <div className="imagineWishesIntro">
          <p className="imagineWishesEyebrow"><Sparkles aria-hidden="true" /> Immagina</p>
          <h1 id="imagine-title">I tre desideri<br />della lampada</h1><CourseMedia />
          <p>Immagina di trovare la lampada di Aladino. Il Genio ti offre tre desideri, tutti legati alla tua vita lavorativa. Che cosa gli chiederesti?</p>
        </div>
      </header>

      <ImagineForm
        labels={wishLabels}
        savedEntries={savedWishes}
        onSave={onSave}
        title="Scrivi i tuoi tre desideri"
        placeholder="Vorrei…"
        saveLabel="Salva i desideri"
        savedLabel="Desideri salvati."
        next={{ href: nextHref, label: nextLabel, requiresSavedEntry: true }}
      >
        <p>Per un momento, metti da parte il «sì, ma come faccio?». Puoi immaginare un altro mestiere, un modo diverso di lavorare o semplicemente una giornata di lavoro come la vorresti.</p>
      </ImagineForm>
    </article>
  )
}

export function ImagineWork({ wishes, savedOptions, onSave, previousHref, previousLabel, nextHref, nextLabel }) {
  const writtenWishes = writtenEntries(wishLabels, wishes)

  return (
    <article className="imagineWishes imagineWork" aria-labelledby="imagine-work-title">
      <img
        className="imagineWorkArt"
        src={courseImage('immagina-lampada-futuro.webp')}
        alt="La lampada di Aladino in metallo dorato e vetro turchese luminoso."
      />
      <header className="imagineWorkRecall">
        <h1 id="imagine-work-title">La lampada ti riporta ai tuoi desideri</h1><CourseMedia />
        {writtenWishes.length > 0 ? (
          <ul className="imagineWorkWishes" aria-label="I tuoi desideri salvati">
            {writtenWishes.map(({ label, text }) => (
              <li key={label}>
                <span>{label}</span>
                <p>{text}</p>
              </li>
            ))}
          </ul>
        ) : <p>Scrivi e salva almeno un desiderio nella prima pagina per ritrovarlo qui.</p>}
        <div className="imagineWorkLinks">
          <a className="imagineWorkBack" href={previousHref}><ArrowLeft size={17} aria-hidden="true" /> Torna a «{previousLabel}»</a>
          {writtenWishes.length === 0 && <a className="imagineWishesContinue" href={nextHref}>{nextLabel} <ArrowRight size={17} aria-hidden="true" /></a>}
        </div>
      </header>

      {writtenWishes.length > 0 && (
        <ImagineForm
          labels={optionLabels}
          savedEntries={savedOptions}
          onSave={onSave}
          title="In quale lavoro potresti ritrovare i tuoi desideri?"
          placeholder="Potrei immaginarmi a…"
          saveLabel="Salva le possibilità"
          savedLabel="Possibilità salvate."
          next={{ href: nextHref, label: nextLabel }}
        >
          <p>Rileggi quello che hai scritto. Ti viene in mente un lavoro, una professione o un modo diverso di lavorare che possa racchiudere più di uno dei tuoi desideri?</p>
          <p>Se non ti viene in mente, scegli il desiderio che conta di più per te. In quale lavoro potresti ritrovarlo?</p>
          <p>Scrivi una o due possibilità. Se non conosci il nome del mestiere, descrivi che cosa ti piacerebbe fare durante la giornata.</p>
        </ImagineForm>
      )}
    </article>
  )
}

export function ImaginePossibilitiesRecall({ wishes, workOptions }) {
  const writtenWishes = writtenEntries(wishLabels, wishes)
  const writtenOptions = writtenEntries(optionLabels, workOptions)
  if (!writtenWishes.length && !writtenOptions.length) return null

  return (
    <details className="imagineVisionRecall">
      <summary>Rileggi i tuoi desideri e le possibilità di lavoro</summary>
      {writtenWishes.length > 0 && <>
        <strong>Desideri</strong>
        <ul>{writtenWishes.map(({ label, text }) => <li key={label}>{text}</li>)}</ul>
      </>}
      {writtenOptions.length > 0 && <>
        <strong>Possibilità di lavoro</strong>
        <ul>{writtenOptions.map(({ label, text }) => <li key={label}>{text}</li>)}</ul>
      </>}
    </details>
  )
}
