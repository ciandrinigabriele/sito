import React from 'react'
import { ArrowRight } from 'lucide-react'
import { bridgeWeek, courseSequence, generalRecapPath, pageStatus } from './course-map'
import { CourseMedia } from './CourseMedia'
import { localDateKey } from './AgisciAgenda'
import { agisciBalanceLabels, agisciPlanLabels, agisciReviewLabels, imaginePages } from './imagine-course-data'
import { thoughtFields } from './course-answers'

const environments = [['respira', 'Respira'], ['immagina', 'Immagina'], ['agisci', 'Agisci']]
const phases = { A: 'Partenza', B: 'Lavoro ponte', C: 'Tempo e margine', D: 'Scelta della strada', E: 'Costruisci il cambiamento', F: 'Riepilogo' }
const states = { todo: 'Da fare', doing: 'In corso', completed: 'Completata' }

export function CourseDashboard({ journey, resume }) {
  const sequence = courseSequence(journey)
  const completed = sequence.filter((page) => pageStatus(journey, page) === 'completed').length
  const date = journey.agisci.baseReviewDate
  return <section className="caAdminPanel riaDashboard" aria-labelledby="ria-map-heading">
    <h2 id="ria-map-heading">La mappa del tuo percorso</h2>
    <p>{completed} pagine completate su {sequence.length}</p>
    <progress max={sequence.length} value={completed} aria-label="Pagine completate" />
    {resume && <section className="agisciAgendaPanel"><h3>Dove sei adesso</h3><p>{resume.phase ? `${phases[resume.phase]} · ` : ''}{resume.label}</p>
      <a className="caPrimary" href={resume.path}>Riprendi da qui <ArrowRight size={18} aria-hidden="true" /></a></section>}
    {journey.agisci.startingRoute === 'bridge' && <p><strong>Fase ponte · settimana {bridgeWeek(journey.agisci, localDateKey())}</strong> · il tuo obiettivo ti aspetta</p>}
    {date && <p>Verifica del margine il <time dateTime={date}>{new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(date))}</time></p>}
    <CourseMedia welcome />
    <div className="riaMapGrid">{environments.map(([key, title]) => {
      const entries = sequence.filter((page) => page.environment === key)
      return <section key={key}><h3>{title}</h3><ol>{entries.map((page, index) => <li key={page.id}>
        {page.phase && entries[index - 1]?.phase !== page.phase && <strong className="riaMapPhase">{phases[page.phase]}</strong>}
        <a href={page.path}>{page.label}</a><span>{states[pageStatus(journey, page)]}</span>
      </li>)}</ol></section>
    })}</div>
    <p><a className="imagineWorkBack" href={generalRecapPath}>Apri il riepilogo stampabile</a></p>
  </section>
}

const questionLabels = {
  pastReflection: ['Un’esperienza che ti ha fatto sentire capace', 'L’insegnamento di un’esperienza difficile', 'Che cosa vuoi lasciare andare?'],
  performanceInterferences: ['Interferenze interne', 'Interferenze esterne', 'La frase che pesa di più'],
  thoughtExercise: ['La situazione', 'La frase che ti è passata per la testa', 'Che cosa hai provato', 'La lettura alternativa', 'Che cosa provi con la nuova lettura'],
  statePracticeTarget: 'Lo stato che vorresti richiamare', statePracticeRecall: 'Quando hai già vissuto quello stato?',
  practice: { chosen: 'Stato scelto', cue: 'Quando ti servirà', action: 'L’azione associata' },
  wishes: ['Primo desiderio', 'Secondo desiderio', 'Terzo desiderio'], workOptions: ['Prima possibilità', 'Seconda possibilità'],
  valuesCheck: 'Confronto con i tuoi valori', valuesSkipped: 'Bussola rimandata', valuesMust: 'Irrinunciabile nel prossimo lavoro', valuesRefuse: 'Che cosa non accetta più',
  startingRoute: 'Scelta economica', baseSituation: 'La situazione di partenza', baseMonths: 'Mesi disponibili', baseAfter: 'Che cosa succede dopo?', baseReviewDate: 'Data per verificare il margine',
  bridgeSearch: { minIncome: 'Entrata mensile minima', hours: 'Orari compatibili', closer: 'Il ponte che ti avvicina', skills: 'Capacità disponibili', sectors: 'Settore', channels: 'Canali di ricerca', search: 'Dove e come cercare', missing: 'Risorse da trovare', today: 'Azione di oggi', time: 'A che ora' },
  bridgePlan: ['Settore di ricerca', 'Azione di oggi'], bridgeJob: { role: 'Il lavoro ponte', since: 'Data di inizio', hours: 'Orari', foundOn: 'Data di conferma' },
  bridgeConfirmedOn: 'Obiettivo confermato il', capacity: { hoursPerWeek: 'Ore a settimana', slots: 'Momenti disponibili', monthlyBudget: 'Budget mensile', minimumIncome: 'Entrata minima', protect: 'Cosa proteggere', limitSignal: 'Segnale per rallentare' },
  workTrack: 'Strada scelta', employeePreparation: ['Risorsa', 'Realtà da contattare', 'Competenza', 'Compenso'], employeePreparationV2: ['Realtà e motivazione', 'Condizioni da verificare', 'Competenza ed esempio', 'Compenso minimo'],
  timelineStepsByTrack: 'Azioni della timeline', roadEndpointsByTrack: 'Risorse e obiettivo della timeline', actionPlanByTrack: 'Piano d’azione', reviewsByTrack: 'Verifiche settimanali', reviewProtectionByTrack: 'Rispetto di ciò che vuoi proteggere', agendaByTrack: 'Azioni in agenda', balanceByTrack: 'Bilancio', incomeEstimate: 'Simulazione forfettario', ordinaryEstimate: 'Simulazione ordinario',
  ...Object.fromEntries(imaginePages.flatMap(({ fields }) => (fields || []).map(({ key, label }) => [key, label]))),
}

const fallbackLabels = { name: 'Nome', title: 'Titolo', action: 'Azione', date: 'Giorno', time: 'Ora', minutes: 'Durata in minuti', doneOn: 'Completata il', notes: 'Appunti', fallback: 'Piano B', firstStep: 'Primo passo', text: 'Risposta', planned: 'In programma', ready: 'Base pronta', bridge: 'Lavoro ponte', ponte: 'Lavoro ponte', dipendente: 'Dipendente', indipendente: 'Indipendente', 'stabile': 'Stabile', 'a-scadenza': 'A scadenza', 'senza-base': 'Da costruire' }

const balanceLabels = ['Che cosa avevi capito dai primi passi', ...agisciBalanceLabels]
const planLabels = { notes: agisciPlanLabels[1], fallback: agisciPlanLabels[2] }

function displayAnswer(value, labels) {
  if (value == null || value === '') return null
  if (Array.isArray(value)) return value.some((entry) => displayAnswer(entry)) && <ul>{value.map((entry, index) => {
    const display = displayAnswer(entry)
    return display && <li key={index}>{labels?.[index] && <strong>{labels[index]} · </strong>}{display}</li>
  })}</ul>
  if (typeof value === 'object') return <dl>{Object.entries(value).map(([key, item]) => {
    if (key === 'id') return null
    const label = labels?.[key]
    const text = displayAnswer(item, label)
    return text && <div key={key}><dt>{(typeof label === 'string' && label) || fallbackLabels[key] || (/^\d{4}-\d{2}-\d{2}$/.test(key) ? key : 'Dettaglio')}</dt><dd>{text}</dd></div>
  })}</dl>
  return typeof value === 'boolean' ? value ? 'Sì' : 'No' : fallbackLabels[value] || String(value)
}

export function CourseAdminAnswers({ journey }) {
  const sequence = courseSequence(journey)
  const phase = [...sequence].reverse().find((page) => pageStatus(journey, page) !== 'todo')
  const keysForPage = (page) => [...(page.keys || []), ...({ 'la-tua-base': ['baseSituation', 'baseMonths', 'baseAfter', 'baseReviewDate'], riprendi: ['bridgeJob'], 'verifica-dipendente': ['reviewProtectionByTrack'], 'verifica-indipendente': ['reviewProtectionByTrack'] }[page.id] || [])]
  return <><p><strong>Fase attuale.</strong> {phase ? [phases[phase.phase], phase.label].filter(Boolean).join(' · ') : 'Da iniziare'}</p>
    {environments.map(([env, title]) => <section key={env} className="caDetailSection"><h2>{title}</h2>
      {sequence.filter((page) => page.environment === env && keysForPage(page).length).map((page) => <section key={page.id}>
        <h3>{page.phase ? `${phases[page.phase]} · ` : ''}{page.label}</h3>
        <dl>{keysForPage(page).map((key) => {
          const [name, subkey] = key.split('.')
          const source = journey[env]?.[name]
          const value = subkey ? source?.[subkey] : page.track && name.endsWith('ByTrack') ? source?.[page.track] : source
          const labels = questionLabels[name]
          const fieldLabels = name === 'balanceByTrack' ? balanceLabels
            : name === 'actionPlanByTrack' ? planLabels
            : name === 'reviewsByTrack' ? Object.fromEntries(Object.keys(value ?? {}).map((week) => [week, agisciReviewLabels]))
            : typeof labels === 'string' ? null : labels
          const answer = displayAnswer(name === 'thoughtExercise' ? thoughtFields(value) : value, fieldLabels)
          return answer && <div key={key}><dt>{typeof labels === 'string' ? labels : 'Risposte'}</dt><dd>{answer}</dd></div>
        })}</dl>
      </section>)}
    </section>)}
  </>
}
