import { CourseMedia } from './CourseMedia'
import React, { useEffect, useState } from 'react'
import { ArrowRight, Headphones, Play } from 'lucide-react'
import { courseImage } from './imagine-course-images'
import './respira-intro.css'

export const respiraPracticeTracks = [
  {
    key: 'calma',
    title: 'Calma',
    pose: 'Siediti con i piedi a terra e le spalle rilassate. Lascia che pollice e indice si tocchino con leggerezza.',
    practice: 'Richiama un momento di calma. Nota il respiro e il corpo. Unisci pollice e indice mentre ritrovi quella sensazione.',
  },
  {
    key: 'grinta',
    title: 'Grinta',
    pose: 'Mettiti in piedi con i piedi poco divaricati e il petto aperto. Distendi il braccio destro lungo il corpo e chiudi il pugno.',
    practice: 'Richiama un momento in cui avevi energia e decisione. Ricorda che cosa vedevi, sentivi o percepivi. Quando riconosci quella sensazione, chiudi il pugno destro accanto alla coscia e pensa al primo passo che vuoi fare.',
  },
]

export function initialPractice(data) {
  return data.practice ?? {
    calma: { before: data.before, after: data.after, notes: data.changed, tried: data.listened === true },
    action: data.firstStep,
  }
}

function AudioCalma({ load }) {
  const [url, setUrl] = useState('')
  const [status, setStatus] = useState('idle')

  async function prepare() {
    setStatus('loading')
    try {
      const { url: signedUrl } = await load()
      if (!signedUrl) throw new Error('Audio senza collegamento')
      setUrl(signedUrl)
      setStatus('idle')
    } catch {
      setStatus('error')
    }
  }

  if (!load) return null
  if (url) return (
    <audio controls autoPlay preload="metadata" src={url} onError={() => { setUrl(''); setStatus('error') }}>
      Il tuo browser non supporta il lettore audio.
    </audio>
  )
  return (
    <div>
      <button className="respiraPracticePlay" type="button" onClick={prepare} disabled={status === 'loading'}>
        <Play size={18} aria-hidden="true" /> {status === 'loading' ? 'Caricamento…' : 'Ascolta Calma'}
      </button>
      {status === 'error' && <p role="status">L’audio è temporaneamente indisponibile. Puoi provare l’esercizio scritto qui sotto.</p>}
    </div>
  )
}

function ScoreField({ id, label, value, onChange }) {
  return (
    <div className="imagineWishesField">
      <label className="imagineWishesLabel" htmlFor={id}>{label}</label>
      <select id={id} value={value ?? ''} onChange={(event) => onChange(event.target.value)}>
        <option value="">Scegli da 0 a 10</option>
        {Array.from({ length: 11 }, (_, number) => <option key={number} value={number}>{number}</option>)}
      </select>
    </div>
  )
}

function TrackPractice({ track, draft, change, loadCalma }) {
  const { key, title, pose, practice } = track
  return (
    <section className="respiraPracticeTrack" data-track={key} aria-labelledby={`respira-practice-${key}`}>
      <h2 id={`respira-practice-${key}`}>{title}</h2>
      <p>{pose}</p>
      <ScoreField id={`${key}-before`} label={`Quanta ${title.toLowerCase()} senti prima della prova?`}
        value={draft.before} onChange={(value) => change('before', value)} />
      {key === 'calma' && <AudioCalma load={loadCalma} />}
      <div className="respiraPracticeGuide">
        <h3>{key === 'calma' ? 'Prova anche senza audio' : 'Prova guidata'}</h3>
        <p>{practice}</p>
      </div>
      <ScoreField id={`${key}-after`} label={`Quanta ${title.toLowerCase()} senti dopo la prova?`}
        value={draft.after} onChange={(value) => change('after', value)} />
      <div className="imagineWishesField">
        <label className="imagineWishesLabel" htmlFor={`${key}-notes`}>Che cosa è cambiato?</label>
        <textarea id={`${key}-notes`} rows={3} value={draft.notes ?? ''} onChange={(event) => change('notes', event.target.value)} />
      </div>
      <label className="respiraPracticeTried">
        <input type="checkbox" checked={draft.tried ?? false} onChange={(event) => change('tried', event.target.checked)} />
        Ho provato {title}
      </label>
    </section>
  )
}

export function RespiraPractice({ data, onSave, loadCalma, previousHref, previousLabel, nextHref, nextLabel }) {
  const [lastSaved, setLastSaved] = useState(() => initialPractice(data))
  const [draft, setDraft] = useState(lastSaved)
  const [status, setStatus] = useState('idle')
  const dirty = draft !== lastSaved
  const saving = status === 'saving'
  const triedBoth = respiraPracticeTracks.every(({ key }) => draft[key]?.tried)
  const situation = data.thoughtExercise?.[0]?.trim() || data.statePracticeSituation?.trim() || data.controlCircle?.situation

  useEffect(() => {
    if (!dirty) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  function change(update) {
    setDraft((current) => ({ ...current, ...update(current) }))
    setStatus('idle')
  }

  async function submit(event) {
    event.preventDefault()
    if (!dirty || saving) return
    setStatus('saving')
    if (await onSave(draft)) {
      setLastSaved(draft)
      setStatus('saved')
    } else {
      setStatus('error')
    }
  }

  return (
    <article className="imagineWishes imagineVision imagineCourse respiraIntro respiraExercise respiraPracticePage" aria-labelledby="respira-practice-title">
      <img className="imagineIntroArt" src={courseImage('respira-calma-grinta.webp')} width="2172" height="724"
        alt="In Calma la ragazza è seduta con pollice e indice che si toccano. In Grinta è in piedi, a gambe leggermente divaricate, con il braccio destro lungo il corpo e il pugno chiuso." />
      <form className="imagineWishesForm" onSubmit={submit}>
        <h1 id="respira-practice-title">Metti in pratica</h1><CourseMedia />
        <p>Ti guiderò a provare due stati, la calma e la grinta. Dopo ciascuna prova fermati un momento per riconoscere come ti senti. Quando avrai imparato a ritrovare entrambe le sensazioni, sarai tu a scegliere quella che ti serve.</p>
        <p className="respiraPracticeNotice"><Headphones size={20} aria-hidden="true" /> Trova un momento tranquillo. Per l’ascolto puoi usare le cuffie. Ascolta quando puoi dedicare attenzione all’esercizio.</p>
        {typeof situation === 'string' && situation.trim() && <div className="imaginePreviousAnswer"><strong>La situazione di lavoro che hai appena scritto</strong><p>{situation}</p></div>}
        <fieldset className="respiraPracticeEditor" disabled={saving} aria-label="Le due prove">
          <div className="respiraPracticeTracks">
            {respiraPracticeTracks.map((track) => (
              <TrackPractice key={track.key} track={track} draft={draft[track.key] ?? {}} loadCalma={loadCalma}
                change={(name, value) => change((current) => ({ [track.key]: { ...current[track.key], [name]: value } }))} />
            ))}
          </div>
          <details className="imagineVisionRecall">
            <summary>Come richiamare una sensazione</summary>
            <p>Quando ripensi a un momento, nota ciò che vedevi, che cosa sentivi o ti dicevi e le sensazioni che percepivi nel corpo. Parti dal dettaglio che ti viene più naturale.</p>
          </details>
          <section className="respiraIntroPractice respiraPracticeChoice" aria-labelledby="respira-choose-state">
            <h2 id="respira-choose-state">Quando hai provato entrambi, scegli tu</h2>
            {triedBoth ? (
              <>
                <div className="imagineWishesField">
                  <label className="imagineWishesLabel" htmlFor="respira-chosen-state">Quale stato vuoi richiamare per la tua situazione?</label>
                  <select id="respira-chosen-state" value={draft.chosen ?? ''} onChange={(event) => change(() => ({ chosen: event.target.value }))}>
                    <option value="">Scegli uno stato</option>
                    {respiraPracticeTracks.map(({ key, title }) => <option key={key} value={key}>{title}</option>)}
                  </select>
                </div>
                <div className="imagineWishesField">
                  <label className="imagineWishesLabel" htmlFor="respira-chosen-cue">In quale momento della settimana ti servirà? Da che cosa ti accorgerai che è il momento?</label>
                  <textarea id="respira-chosen-cue" rows={3} value={draft.cue ?? ''} onChange={(event) => change(() => ({ cue: event.target.value }))} />
                </div>
              </>
            ) : <p>Dopo ogni esercizio, indica che l’hai provato. Qui potrai scegliere quale stato richiamare.</p>}
          </section>
        </fieldset>
        <div className="imagineWishesActions">
          <button type="submit" disabled={!dirty || saving}>{saving ? 'Salvataggio…' : 'Salva le risposte'}</button>
          {!dirty && <p>Adesso hai uno strumento per ritrovare calma o grinta quando serve. Portalo con te: in Immagina ti servirà per guardare al futuro senza farti frenare dalla paura.</p>}
          {!dirty && <a className="imagineWishesContinue" href={nextHref}>{nextLabel} <ArrowRight size={18} aria-hidden="true" /></a>}
          <p className="imagineWishesStatus" role="status">
            {status === 'saved' ? 'Risposte salvate.' : status === 'error' ? 'Salvataggio non riuscito. Riprova.' : dirty && !saving ? 'Modifiche da salvare.' : ''}
          </p>
        </div>
      </form>
      <div className="imagineVisionFooter"><a className="imagineWorkBack" href={previousHref}>Torna a «{previousLabel}»</a></div>
    </article>
  )
}
