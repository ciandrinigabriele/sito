import { CourseMedia } from './CourseMedia'
import React, { useState } from 'react'
import { ImagineForm, ImaginePossibilitiesRecall, ImagineWishes, ImagineWork } from './ImagineWishes'
import { AgisciIncome } from './AgisciIncome'
import { AgisciOrdinary } from './AgisciOrdinary'
import { AgisciBridge } from './AgisciBridge'
import { AgisciTimeline } from './AgisciTimeline'
import { AgisciRecap } from './AgisciRecap'
import { AgendaList, AgendaReview, actionPlanForTrack, agendaForTrack, agendaWhen, currentWeek, localDateKey, orderedAgenda } from './AgisciAgenda'
import { initialPractice, respiraPracticeTracks } from './RespiraPractice'
import { agisciBalanceLabels, agisciPlanLabels, agisciReviewLabels, agisciTracks, courseConditions, formatCourseDay, weekOfLabel, imagineIdentityPage, imagineObjective, imagineObjectivePage, imaginePages } from './imagine-course-data'
import { balanceFields, saveBalanceFields } from './course-answers'
import { courseImage } from './imagine-course-images'
import { AgisciBase, AgisciCapacity, BridgeResume, BridgeWeek, CourseFooter } from './AgisciHybrid'
import { ImagineValues, ValueComparisonSummary } from './ImagineValues'
import { courseMap, coursePage, coursePagePath, previousPage, nextPage } from './course-map'

const introText = [
  'Ti do il benvenuto in Immagina. Prima di cominciare, prenditi un momento per te. Se puoi, metti da parte le notifiche e quello che ti distrae. Fai un respiro e concediti qualche minuto tranquillo.',
  'Magari ti viene da pensare «Ormai è tardi», «Alla mia età…», «Sì, ma come faccio?». Se succede, lascia quei pensieri in sospeso. Al come e al perché torneremo più avanti.',
  'Adesso pensa al lavoro. C’è qualcosa che hai sempre sognato di fare? O qualcosa che ti piacerebbe vivere nelle tue giornate, anche se finora ti è sembrato fuori portata?',
  'Immagina che Aladino ti passi la sua lampada. Il Genio ti offre tre desideri, tutti legati alla tua vita lavorativa.',
]

function Intro({ following, audioSrc }) {
  return (
    <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="imagine-intro-title">
      <img className="imagineIntroArt" src={courseImage('immagina-leonardo-futuro.webp')} width="2160" height="720"
        alt="Una ragazza e Leonardo da Vinci, di spalle, guardano una città futuristica dalla stessa finestra. Intorno a loro, disegni di macchine volanti e studi rinascimentali." />
      <div className="imagineWishesForm imagineIntro">
        <h1 id="imagine-intro-title">Prima di immaginare</h1><CourseMedia />
        <p>Prenditi un momento per fare spazio a quello che desideri davvero dal tuo lavoro.</p>
        <details className="imagineVisionRecall imagineIntroTranscript" open={!audioSrc || undefined}>
          <summary>{audioSrc ? 'Leggi la trascrizione' : 'Leggi il testo'}</summary>
          {introText.map((text) => <p key={text}>{text}</p>)}
        </details>
        <div className="imagineWishesActions">
          <a className="imagineWishesContinue" href={following.path}>{following.nextLabel}</a>
        </div>
      </div>
    </article>
  )
}

function SavedAnswer({ label, text }) {
  if (typeof text !== 'string' || !text.trim()) return null
  return <div className="imaginePreviousAnswer"><strong>{label}</strong><p>{text}</p></div>
}

function CompassRecap({ compass }) {
  if (!compass?.values?.length) {
    return <p className="imagineCourseNote">Se vuoi partire dai tuoi valori, <a href="/area-clienti/bussola/">apri la Bussola</a> e poi torna qui per ritrovare quelli che hai salvato. Puoi anche continuare con l’esercizio.</p>
  }
  return (
    <details className="imagineVisionRecall imagineCompassRecap">
      <summary>Rileggi la tua Bussola dei Valori</summary>
      <ol>
        {compass.values.map(({ label, presence, life, work, currentFit, currentFriction, futureFit, futureCheck }) => (
          <li key={label}>
            <h2>{label}</h2>
            {presence && <p>Spazio nella mia vita oggi · {presence}/10</p>}
            <SavedAnswer label="Quando lo vivo nella vita personale" text={life} />
            <SavedAnswer label="Quando lo vivo al lavoro" text={work} />
            <SavedAnswer label="Dove lo vivo nel mio lavoro attuale" text={currentFit} />
            <SavedAnswer label="Dove faccio fatica nel mio lavoro attuale" text={currentFriction} />
            <SavedAnswer label="Cosa cerco nel mio prossimo lavoro" text={futureFit} />
            <SavedAnswer label="Cosa voglio ancora verificare" text={futureCheck} />
          </li>
        ))}
      </ol>
      <SavedAnswer label="Possibilità professionale" text={compass.futureRole} />
      <SavedAnswer label="Il valore a cui voglio dare più spazio" text={compass.reflection} />
    </details>
  )
}

function IdentityPage({ data, respira, compass, onSave, previous, following }) {
  const { fields, image, alt, label } = imagineIdentityPage
  const [valuesNote, setValuesNote] = useState(data.workAlignmentCheck ?? '')
  const hasSavedValuesNote = Boolean(data.workAlignmentCheck?.trim())
  const supportiveThought = respira?.thoughtExercise?.[2]
  const values = compass?.values?.map(({ label }) => label).filter(Boolean).join(' · ')

  function saveIdentity(entries) {
    return onSave({
      ...Object.fromEntries(fields.map(({ key }, index) => [key, entries[index]])),
      ...(hasSavedValuesNote && { workAlignmentCheck: valuesNote }),
    })
  }

  return (
    <article className="imagineWishes imagineVision imagineCourse imagineIdentity" aria-labelledby="imagine-exercise-title">
      <img className="imagineIntroArt" src={courseImage(image)} width="2172" height="724" alt={alt} />
      <ImagineForm
        heading="h1"
        title={label}
        labels={fields.map(({ label }) => label)}
        fieldHelp={fields.map(({ help }) => help)}
        fieldContext={fields.map(({ key }) => key === 'workAlignment' ? (
          <div className="imagineIdentityReferences">
            <SavedAnswer label="Il pensiero che hai trovato in Respira" text={supportiveThought} />
            <SavedAnswer label="I valori della tua Bussola" text={values} />
            <CompassRecap compass={compass} />
            {hasSavedValuesNote && (
              <details className="imagineVisionRecall">
                <summary>Il tuo appunto già salvato sui valori</summary>
                <label className="imagineWishesLabel" htmlFor="imagine-identity-values-note">Che cosa vuoi ancora verificare?</label>
                <textarea id="imagine-identity-values-note" rows={3} value={valuesNote} onChange={(event) => setValuesNote(event.target.value)} />
              </details>
            )}
          </div>
        ) : null)}
        placeholder={fields.map(({ placeholder }) => placeholder)}
        savedEntries={fields.map(({ key }) => data[key])}
        onSave={saveIdentity}
        extraDirty={hasSavedValuesNote && valuesNote !== data.workAlignmentCheck}
        saveLabel="Salva le risposte"
        savedLabel="Risposte salvate."
        next={{ href: following.path, label: following.nextLabel }}
      >
        <SavedAnswer label="Il lavoro che hai immaginato" text={data.workVision} />
        <SavedAnswer label="Il risultato che vuoi ottenere" text={data.workResult || data.goal?.positiveGoal} />
        <p className="imagineIdentityGuide">Se ti va, chiudi gli occhi. Immagina di trovarti in una giornata normale del lavoro che hai appena scelto. Guardati intorno. Nota chi c’è, che cosa stai facendo e come ti senti. Quando hai la scena in mente, riapri gli occhi e raccontala nei sei passaggi qui sotto.</p>
      </ImagineForm>
      <CourseFooter previous={previous} />
    </article>
  )
}

// Il risultato sotto il proprio controllo diventa l’obiettivo che Agisci usa per la timeline.
function UseAsObjective({ data, onSave }) {
  const [status, setStatus] = useState('')
  const controllable = data.workGoalControllable?.trim()
  if (!controllable) return <p className="imagineCourseNote">Quando hai scritto e salvato il risultato sotto il tuo controllo, potrai usarlo come tuo obiettivo.</p>
  if (controllable === data.workResult?.trim()) return <p className="imagineCourseNote">Questo risultato è già il tuo obiettivo. Lo ritroverai in Agisci.</p>
  async function use() {
    if (data.workResult?.trim() && !window.confirm('Il tuo obiettivo attuale verrà sostituito da questo risultato. Vuoi continuare?')) return
    setStatus('Salvataggio…')
    const saved = await onSave({ workResult: controllable, ...(data.workResult?.trim() && { workResultBefore: data.workResult }) })
    setStatus(saved ? 'Fatto: questo è il tuo nuovo obiettivo.' : 'Non sono riuscito a salvare. Riprova.')
  }
  return <div className="imagineCourseNote">
    <p>Se il risultato che hai scritto qui è più realistico, puoi farlo diventare il tuo obiettivo. Agisci costruirà la timeline su questo.</p>
    <div className="imagineWishesActions"><button type="button" className="imagineWishesContinue" disabled={status === 'Salvataggio…'} onClick={use}>Usa questo come mio obiettivo</button>
      <span role="status">{status}</span></div>
  </div>
}

function PlanningPage({ page, previous, following, data, onSave, compass }) {
  const isVision = page.key === 'vision'
  const isResources = page.key === 'resources'
  const isTethers = page.key === 'tethers'
  const isGoalControl = page.key === 'goalControl'
  const objective = imagineObjective(data)
  return (
    <article className="imagineWishes imagineVision imagineCourse" data-imagine-page={page.key} aria-labelledby="imagine-exercise-title">
      <img className="imagineWorkArt" src={courseImage(page.image)} alt={page.alt} />
      <ImagineForm
        heading="h1"
        title={page.label}
        labels={page.fields.map(({ label }) => label)}
        placeholder={page.fields.map(({ placeholder }) => placeholder)}
        fieldHelp={page.fields.map(({ help }) => help)}
        numberFields={isGoalControl ? false : undefined}
        savedEntries={page.fields.map(({ key }) => data[key])}
        onSave={(entries) => onSave(Object.fromEntries(page.fields.map(({ key }, index) => [key, entries[index]])))}
        saveLabel={isVision ? 'Salva il lavoro e l’obiettivo' : 'Salva le risposte'}
        savedLabel="Risposte salvate."
        next={{ href: following.path, label: following.nextLabel }}
        closing={isGoalControl && <UseAsObjective data={data} onSave={onSave} />}
      >
        {page.paragraphs.map((text) => <p key={text}>{text}</p>)}
        {isVision
          ? <><ValueComparisonSummary data={data} compass={compass} /><ImaginePossibilitiesRecall wishes={data.wishes} workOptions={data.workOptions} /></>
          : <SavedAnswer label="Il risultato che vuoi ottenere" text={objective} />}
        {isGoalControl && !objective && <p>Se vuoi partire dal tuo risultato, puoi <a href={previous.path}>scrivere il tuo obiettivo</a> nella pagina precedente.</p>}
        {isTethers && <SavedAnswer label="Quello che vuoi proteggere" text={data.workProtect} />}
        {page.example && <aside className="imagineVisionExample" aria-label="Esempio"><strong>Un esempio</strong><p>{page.example}</p></aside>}
        {isResources && <p className="imagineCourseNote">Porterai il risultato e questa lista in Agisci, dove potrai mettere in agenda le tue azioni.</p>}
      </ImagineForm>
      <CourseFooter previous={previous} />
    </article>
  )
}

export function ImagineCourse({ current, data, onSave, compass, respira, audioSrc, journey }) {
  const page = imaginePages.find(({ path }) => path === coursePagePath(current)) || imaginePages[0]
  const previous = previousPage(journey, page.id)
  const returnReview = page.key === "vision" && new URLSearchParams(window.location.search).get("ritorno") === "agisci"
  const following = returnReview ? coursePage("riprendi") : nextPage(journey, page.id)
  switch (page.key) {
    case "intro": return <Intro following={following} audioSrc={audioSrc} />
    case "wishes": return <ImagineWishes savedWishes={data.wishes} nextHref={following.path} nextLabel={following.nextLabel} previous={previous} onSave={(wishes) => onSave({ wishes })} />
    case "work": return <ImagineWork wishes={data.wishes} savedOptions={data.workOptions} previousHref={previous.path} previousLabel={previous.label} nextHref={following.path} nextLabel={following.nextLabel} onSave={(workOptions) => onSave({ workOptions })} />
    case "values": return <ImagineValues data={data} compass={compass} onSave={onSave} navigation={{ previous, following }} />
    case "identity": return <IdentityPage data={data} respira={respira} compass={compass} onSave={onSave} previous={previous} following={following} />
    default: return <PlanningPage key={page.key} page={page} previous={previous} following={following} data={data} onSave={onSave} compass={compass} />
  }
}
function AgisciIntro({ navigation }) {
  return (
    <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="agisci-intro-title">
      <img className="agisciIntroArt" src={courseImage('agisci-il-primo-passo.webp')} width="1944" height="809"
        alt="Una ragazza con un quaderno varca la soglia del laboratorio all’alba. Leonardo, seduto fuori, le indica la strada verso la città futuristica." />
      <div className="imagineWishesForm imagineIntro agisciIntroCopy">
        <h1 id="agisci-intro-title">È il momento di agire</h1><CourseMedia />
        <p>Hai immaginato il lavoro che vorresti. Qui cominci a trasformare quella visione in realtà.</p>
        <p>Sceglierai da dove partire, capirai che cosa ti serve e deciderai quale azione puoi fare per prima. Quel primo passo ti darà qualcosa di concreto su cui costruire il successivo.</p>
        <div className="imagineWishesActions">
          <a className="imagineWishesContinue" href={navigation.following.path}>{navigation.following.nextLabel}</a>
        </div>
      </div>
    </article>
  )
}

const agisciChoiceText = [
  'In Immagina hai dato forma al lavoro che desideri. Ora chiediti come vuoi farlo. Ti vedi in un’azienda, con un ruolo preciso e persone con cui lavorare? Oppure preferisci costruire un’attività tua e scegliere come proporre il tuo lavoro?',
  'Scegli la strada che vuoi esplorare per prima. In entrambi i percorsi partiamo da ciò che hai già e da quello che ti serve per fare il primo passo.',
]

function AgisciChoice({ imagine, compass, audioSrc, data, onSave, navigation }) {
  const [status, setStatus] = useState("")
  async function choose(track) {
    setStatus("Salvataggio…")
    const changes = { workTrack: track }
    if (await onSave(changes)) window.location.assign(nextPage({ agisci: { ...data, ...changes } }, "scelta-strada").path)
    else setStatus("Scelta non salvata. Riprova.")
  }
  return (
    <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="agisci-choice-title">
      <img className="agisciRoadArt" src={courseImage('agisci-bivio-lavoro.webp')} width="1600" height="800" alt="Un bivio futuristico. Il cartello Lavoro dipendente indica la strada verso un’azienda. Il cartello Lavoro indipendente indica la strada verso uno studio." />
      <div className="imagineWishesForm imagineIntro agisciChoice">
        <h1 id="agisci-choice-title">Come vuoi lavorare?</h1><CourseMedia />
        <p>Riparti da quello che hai scritto in Immagina e scegli la strada che vuoi esplorare.</p>
        <details className="imagineVisionRecall imagineIntroTranscript" open={!audioSrc || undefined}>
          <summary>{audioSrc ? 'Leggi la trascrizione' : 'Leggi il testo'}</summary>
          {agisciChoiceText.map((text) => <p key={text}>{text}</p>)}
        </details>
        <SavedAnswer label="Il tuo obiettivo da Immagina" text={imagineObjective(imagine)} />
        <ValueComparisonSummary data={imagine} compass={compass} />
        <div className="agisciForkOptions">
          {agisciTracks.map((track) => (
            <section className="agisciForkOption" data-option={track.slug} key={track.slug}>
              <h2>{track.label}</h2>
              <p>{track.summary}</p>
              <button type="button" className="imagineWishesContinue" disabled={status === "Salvataggio…"} onClick={() => choose(track.slug)}>Scegli {track.label.toLowerCase()}</button>
            </section>
          ))}
        </div>
      </div>
      <p className="imagineWishesStatus" role="status">{status}</p>
      <CourseFooter previous={navigation.previous} />
    </article>
  )
}

function AgisciIncomeChoice({ track, onSave, navigation }) {
  const [status, setStatus] = useState("")
  async function choose(incomeMode, destination) {
    setStatus("Salvataggio…")
    if (await onSave({ incomeMode })) window.location.assign(destination)
    else setStatus("Scelta non salvata. Riprova.")
  }
  return (
    <article className="imagineWishes imagineVision imagineCourse agisciChoice" aria-labelledby="agisci-income-choice-title">
      <img className="agisciRoadArt" src={courseImage('agisci-bivio-regimi-futuro.webp')} width="1600" height="800"
        alt="Due passerelle futuristiche si separano sotto i cartelli Forfettario, in turchese, e Ordinario, in viola e rame." />
      <div className="imagineWishesForm">
        <h1 id="agisci-income-choice-title">{track.incomeChoiceTitle}</h1><CourseMedia />
        <p>Scegli una simulazione per farti un’idea di quanto potrebbe rendere la tua attività.</p>
        <div className="agisciForkOptions">
          <section className="agisciForkOption">
            <h2>Regime forfettario</h2>
            <p>Parti da una tariffa a ore, dalle ore che puoi fatturare e dalle settimane di lavoro. Se vendi pezzi finiti, ricava la tariffa dividendo il prezzo per le ore che ti servono a farli.</p>
            <button type="button" className="imagineWishesContinue" onClick={() => choose("forfettario", track.prepPath)}>Apri il forfettario</button>
          </section>
          <section className="agisciForkOption" data-option="ordinario">
            <h2>Regime ordinario</h2>
            <p>Per beni o servizi. Parti dal fatturato previsto e dalle spese di un anno.</p>
            <button type="button" className="imagineWishesContinue" onClick={() => choose("ordinario", track.ordinaryPath)}>Apri l’ordinario</button>
          </section>
        </div>
        <div className="imagineWishesActions">
          <button type="button" className="imagineWorkBack" onClick={() => choose("salta", track.roadPath)}>Vai direttamente alla timeline</button>
          <span role="status">{status}</span>
        </div>
      </div>
      <CourseFooter previous={navigation.previous} />
    </article>
  )
}

function AgisciEmployee({ data, onSave, imagine, compass, navigation }) {
  const legacy = data.employeePreparation ?? []
  const answers = data.employeePreparationV2 ?? [legacy[1], "", legacy[2], data.capacity?.minimumIncome]
  return <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="imagine-exercise-title">
    <img className="imagineWorkArt" src={courseImage('agisci-candidatura-futuro.webp')} alt="Una persona mostra il proprio portfolio durante un incontro in uno studio." />
    <ImagineForm heading="h1" title="Scegli dove vuoi portare il tuo lavoro"
      labels={["In quali realtà vorresti lavorare e perché?", "Quali delle tue condizioni vuoi verificare?","Quale competenza vuoi far conoscere e con quale esempio concreto?", "Quale compenso minimo rispetta la tua base?"]}
      savedEntries={answers} onSave={(entries) => onSave({ employeePreparationV2: entries })}
      saveLabel="Salva la preparazione" savedLabel="Preparazione salvata."
      next={{ href: navigation.following.path, label: navigation.following.nextLabel }}>
      <SavedAnswer label="Risorse che hai già" text={imagine.workResourcesHave} />
      <SavedAnswer label="Risorse da trovare" text={imagine.workResourcesNeed} />
      <SavedAnswer label="La risorsa che avevi già scelto" text={legacy[0]} />
      <SavedAnswer label="Le tue condizioni" text={(({ must, refuse, verify }) => [must && `Irrinunciabile: ${must}`, refuse && `Non accetto più: ${refuse}`, verify && `Da verificare: ${verify}`].filter(Boolean).join("\n"))(courseConditions(imagine, compass))} />
      <SavedAnswer label="Il minimo che hai indicato per la tua base" text={/^\d+([.,]\d+)?$/.test(String(data.capacity?.minimumIncome ?? '').trim()) ? `${String(data.capacity.minimumIncome).trim()} € al mese` : data.capacity?.minimumIncome} />
      <SavedAnswer label="Il tuo appunto precedente sul compenso" text={legacy[3]} />
    </ImagineForm><CourseFooter previous={navigation.previous} />
  </article>
}
function FirstStepPractice({ entry, respira, roadPath, draft, onChange }) {
  const { chosen } = initialPractice(respira)
  const state = respiraPracticeTracks.find(({ key }) => key === chosen)
  const thought = respira.thoughtExercise?.[2]?.trim()

  return (
    <section className="agisciAgendaPanel agisciFirstStepPractice" aria-labelledby="agisci-first-step-practice">
      <img className="agisciFirstStepPracticeArt" src={courseImage('agisci-prova-primo-passo.webp')} width="1935" height="812"
        alt="Una persona prova la prima frase della telefonata con pollice e indice uniti, davanti a un telefono e a un quaderno." loading="lazy" decoding="async" />
      <h2 id="agisci-first-step-practice">Prova il tuo primo passo</h2>
      {entry
        ? <SavedAnswer label="La tua prima azione in agenda" text={`${entry.action}\n${agendaWhen(entry)}`} />
        : <p><a href={roadPath}>Metti un’azione in agenda dalla timeline</a> per ritrovarla qui.</p>}
      {state
        ? <SavedAnswer label={`Lo stato che hai scelto in Respira · ${state.title}`} text={state.pose} />
        : <p><a href="/area-clienti/respira/pratica/">Scegli Calma o Grinta in Respira</a> per ritrovare qui il gesto che hai provato.</p>}
      {thought
        ? <SavedAnswer label="La nuova lettura che hai scelto in Respira" text={thought} />
        : <p><a href="/area-clienti/respira/cambia-cio-che-pensi/">Rivedi «Cambia ciò che pensi»</a> per formulare la frase che vuoi portare con te.</p>}
      <p>
        Mettiti per un momento nella situazione in cui farai il primo passo.{' '}
        {state && 'Richiama lo stato che hai scelto con il gesto che hai provato. '}
        {thought && 'Ripeti la tua nuova lettura. '}
        Immagina i primi trenta secondi.
      </p>
      {entry && (
        <label className="imagineWishesField">
          <span className="imagineWishesLabel">Che cosa farai concretamente nei primi trenta secondi?</span>
          <textarea rows={3} value={draft} onChange={(event) => onChange(event.target.value)} />
        </label>
      )}
    </section>
  )
}

function AgisciPlan({ data, onSave, respira = {}, track, navigation }) {
  const plan = actionPlanForTrack(data, track)
  const agenda = agendaForTrack(data, track)
  const entries = orderedAgenda(agenda)
  const hasAgenda = entries.length > 0
  const [firstAgendaId, setFirstAgendaId] = useState(plan.firstAgendaId ?? '')
  const [rehearsals, setRehearsals] = useState(() => plan.rehearsals ?? {})
  const practiceEntry = agenda[firstAgendaId] ?? entries.find(({ doneOn }) => !doneOn) ?? entries[0]
  const practiceDraft = rehearsals[practiceEntry?.id]?.text ?? ''
  const rehearsalDirty = Object.entries(rehearsals).some(([id, { text }]) => text !== (plan.rehearsals?.[id]?.text ?? ''))
  const notes = [plan.notes, plan.fallback]
  const savedEntries = hasAgenda ? notes : [plan.firstStep, ...notes]
  const help = [
    'Indica che cosa vuoi preparare o tenere a portata di mano.',
    'Pensa anche a una versione più semplice del primo passo.',
  ]
  const placeholders = ['Prima di partire mi preparo…', 'Potrebbe fermarmi… Se succede, allora farò…']

  function savePlan(answers) {
    const [firstStep, notes, fallback] = hasAgenda ? [plan.firstStep, ...answers] : answers
    return onSave({
      actionPlanByTrack: {
        ...data.actionPlanByTrack,
        [track.slug]: { ...plan, firstStep, notes, fallback, firstAgendaId, rehearsals },
      },
    })
  }

  return (
    <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="imagine-exercise-title">
      <img className="imagineWorkArt" src={courseImage('agisci-piano.webp')} alt="Un’agenda aperta e una penna pronte per mettere in ordine le prossime azioni." />
      <ImagineForm
        heading="h1"
        title="Il tuo piano d’azione"
        labels={hasAgenda ? agisciPlanLabels.slice(1) : agisciPlanLabels}
        placeholder={hasAgenda ? placeholders : ['La prima azione che farò è…', ...placeholders]}
        fieldHelp={hasAgenda ? help : ['Se devi ancora pianificarla, annota qui un primo passo concreto.', ...help]}
        savedEntries={savedEntries}
        onSave={savePlan}
        extraDirty={firstAgendaId !== (plan.firstAgendaId ?? '') || rehearsalDirty}
        saveLabel="Salva il piano"
        savedLabel="Piano salvato."
        next={{ href: navigation.following.path, label: navigation.following.nextLabel }}
        closing={
          <FirstStepPractice entry={practiceEntry} respira={respira} roadPath={track.roadPath} draft={practiceDraft}
            onChange={(text) => setRehearsals((previous) => ({
              ...previous,
              [practiceEntry.id]: { action: practiceEntry.action, text },
            }))} />
        }
      >
        <p>Scegli un primo passo che puoi fare, se possibile, entro 24 ore.</p>
        <SavedAnswer label="Verifica del margine in agenda" text={formatCourseDay(data.baseReviewDate)} />
        <AgendaList agenda={agenda} roadPath={track.roadPath} firstId={firstAgendaId} />
        {hasAgenda && (
          <label className="imagineWishesField agisciAgendaSelection">
            <span className="imagineWishesLabel">{agisciPlanLabels[0]}</span>
            <select value={agenda[firstAgendaId] ? firstAgendaId : ''} onChange={(event) => setFirstAgendaId(event.target.value)}>
              <option value="">Scegli dall’agenda</option>
              {entries.map((entry) => <option value={entry.id} key={entry.id}>{entry.action} · {agendaWhen(entry)}</option>)}
            </select>
          </label>
        )}
        {hasAgenda && !entries.some(({ action }) => action === plan.firstStep) && <SavedAnswer label="Primo passo già annotato" text={plan.firstStep} />}
        <SavedAnswer label="Azioni che avevi già salvato" text={Array.isArray(data.coursePlan) ? data.coursePlan.filter(Boolean).join('\n') : ''} />
        <aside className="imagineVisionExample"><strong>Un esempio</strong><p>{track.firstStepExample}</p></aside>
      </ImagineForm>
      <CourseFooter previous={navigation.previous} />
    </article>
  )
}

function AgisciReview({ data, onSave, track, navigation }) {
  const [agendaDraft, setAgendaDraft] = useState({})
  const today = localDateKey()
  const week = currentWeek()
  const nextMonday = new Date(week)
  nextMonday.setUTCDate(nextMonday.getUTCDate() + 7)
  const endOfWeek = nextMonday.toISOString().slice(0, 10)
  const reviews = data.reviewsByTrack?.[track.slug] ?? {}
  const protection = data.reviewProtectionByTrack?.[track.slug] || {}
  const earlier = Object.keys(reviews).filter((key) => key < week).sort().reverse()
  const agenda = agendaForTrack(data, track)
  const weekEntries = orderedAgenda(agenda).filter(({ date, doneOn }) =>
    doneOn ? doneOn >= week && doneOn < endOfWeek : date < endOfWeek,
  )

  async function saveReview(entries) {
    const updatedAgenda = { ...agenda }
    for (const [id, { entry, doneOn }] of Object.entries(agendaDraft)) {
      updatedAgenda[id] = { ...entry, doneOn }
    }
    const saved = await onSave({
      reviewsByTrack: { ...data.reviewsByTrack, [track.slug]: { ...reviews, [week]: entries.slice(0, 3) } },
      agendaByTrack: { ...data.agendaByTrack, [track.slug]: updatedAgenda },
      reviewProtectionByTrack: { ...data.reviewProtectionByTrack, [track.slug]: { ...protection, [week]: entries[3] } },
    })
    if (saved) setAgendaDraft({})
    return saved
  }

  return (
    <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="imagine-exercise-title">
      <img className="imagineWorkArt" src={courseImage('immagina-risultato-futuro.webp')} alt="Fasci luminosi convergono su un punto preciso." />
      <ImagineForm
        heading="h1"
        title="Verifica la tua settimana"
        labels={[...agisciReviewLabels, "Questa settimana hai rispettato quello che volevi proteggere?"]}
        placeholder={['Fuori agenda ho fatto…', 'È successo… Ho imparato…', 'Il mio prossimo passo sarà… Lo farò…']}
        fieldHelp={['Aggiungi soltanto le azioni che hai fatto fuori agenda.', 'Descrivi che cosa è successo, che cosa hai scoperto e come ti avvicina all’obiettivo.', 'Scrivi quale azione farai e quando.']}
        savedEntries={[...(reviews[week] || ["", "", ""]).slice(0, 3), protection[week]]}
        onSave={saveReview}
        extraDirty={Object.keys(agendaDraft).length > 0}
        saveLabel="Salva la verifica"
        savedLabel="Verifica salvata."
        next={{ href: navigation.following.path, label: navigation.following.nextLabel }}
      >
        <p><strong>Settimana {weekOfLabel(week)}</strong></p>
        <p>Segna come fatte le azioni in agenda che hai completato. {track.prepFirst
          ? 'Per esempio, presentare la tua offerta a tre persone è un’azione. Scoprire che due la userebbero per lo stesso bisogno è un risultato.'
          : 'Per esempio, parlare con due persone che lavorano nel settore è un’azione. Capire quali competenze servono è un risultato.'} Usa ciò che hai imparato per scegliere il passo successivo.</p>
        <SavedAnswer label="Quello che vuoi proteggere" text={data.capacity?.protect} />
        <AgendaReview entries={weekEntries} draft={agendaDraft} today={today}
          onChange={(id, value) => setAgendaDraft((previous) => ({ ...previous, [id]: value }))} />
        {earlier.length > 0 && (
          <details className="imagineVisionRecall">
            <summary>Verifiche precedenti</summary>
            {earlier.map((key) => <SavedAnswer key={key} label={`Settimana ${weekOfLabel(key)}`} text={reviews[key].filter(Boolean).join('\n')} />)}
          </details>
        )}
      </ImagineForm>
      <CourseFooter previous={navigation.previous} />
    </article>
  )
}

function AgisciBalance({ data, onSave, imagine, track, navigation }) {
  const wishes = imagine.wishes?.filter((wish) => wish?.trim()) ?? []
  const saved = data.balanceByTrack?.[track.slug]
  const previousLearning = saved?.[0]
  return (
    <article className="imagineWishes imagineVision imagineCourse agisciBalance" aria-labelledby="imagine-exercise-title">
      <img className="imagineIntroArt" src={courseImage('agisci-bilancio-futuro.webp')}
        alt="Una donna rilegge il proprio percorso in uno studio affacciato su una città futuristica, accanto alla lampada dei desideri." />
      <ImagineForm
        heading="h1"
        title="A che punto sei?"
        labels={agisciBalanceLabels}
        placeholder={['Del mio obiettivo confermo…', 'Quello che è successo mi porta a rivedere…', 'Mi riconosco di aver…', 'Il mio prossimo traguardo è… entro il…']}
        savedEntries={balanceFields(saved)}
        onSave={(entries) => onSave({ balanceByTrack: saveBalanceFields(data.balanceByTrack, track.slug, entries) })}
        saveLabel="Salva il bilancio"
        savedLabel="Bilancio salvato."
        next={{ href: navigation.following.path, label: navigation.following.nextLabel }}
      >
        <p>Dopo le prime settimane, rileggi quello che avevi immaginato e confrontalo con ciò che è successo mentre agivi.</p>
        <section className="agisciAgendaPanel" aria-labelledby="agisci-balance-start">
          <h2 id="agisci-balance-start">Il tuo punto di partenza</h2>
          {wishes.length > 0 && <><strong>I tuoi desideri</strong><ol>{wishes.map((wish, index) => <li key={index}>{wish}</li>)}</ol></>}
          <SavedAnswer label="Il risultato che avevi scelto" text={imagineObjective(imagine)} />
          <SavedAnswer label="Che cosa avevi capito dai primi passi" text={previousLearning} />
          <a className="imagineWorkBack" href={imagineObjectivePage.path}>Rivedi il tuo obiettivo in Immagina</a>
        </section>
      </ImagineForm>
      <CourseFooter previous={navigation.previous} />
      <div className="imagineVisionFooter"><a className="imagineWorkBack" href={coursePage('respira-intro').path}>Torna all’inizio del percorso</a></div>
    </article>
  )
}

export function AgisciCourse({ current, data, onSave, imagine, respira, audioSrc, compass, journey }) {
  const page = courseMap.find(({ path }) => path === current) ?? coursePage("agisci-intro")
  const navigation = { previous: previousPage(journey, page.id), following: nextPage(journey, page.id) }
  const track = agisciTracks.find(({ slug }) => slug === page.track) || agisciTracks.find(({ slug }) => slug === data.workTrack)
  const common = { data, onSave, imagine, respira, compass, navigation, track }
  switch (page.id) {
    case "agisci-intro": return <AgisciIntro navigation={navigation} />
    case "la-tua-base": return <AgisciBase {...common} />
    case "lavoro-ponte": return <AgisciBridge {...common} objective={imagineObjective(imagine)} />
    case "settimana-ponte": return <BridgeWeek {...common} />
    case "riprendi": return <BridgeResume {...common} />
    case "tempo-e-margine": return <AgisciCapacity {...common} />
    case "scelta-strada": return <AgisciChoice {...common} audioSrc={audioSrc} />
    case "riepilogo": return <AgisciRecap {...common} track={track || { slug: "ponte", label: "Percorso in preparazione" }} />
    default: break
  }
  switch (page.step) {
    case "recap": return <AgisciRecap {...common} />
    case "income-choice": return <AgisciIncomeChoice {...common} />
    case "road": return <AgisciTimeline {...common} />
    case "prep": return track.slug === "dipendente" ? <AgisciEmployee {...common} /> : <AgisciIncome {...common} />
    case "ordinary": return <AgisciOrdinary {...common} />
    case "plan": return <AgisciPlan {...common} />
    case "review": return <AgisciReview {...common} />
    case "balance": return <AgisciBalance {...common} />
    default: return null
  }
}
