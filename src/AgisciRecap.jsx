import { CourseMedia } from './CourseMedia'
import React from 'react'
import { Pencil, Printer } from 'lucide-react'
import { agisciBalanceLabels, agisciEmployeeLabels, agisciPlanLabels, agisciReviewLabels, courseConditions, formatCourseDay, imagineObjective, imaginePages, weekOfLabel } from './imagine-course-data'
import { thoughtFields } from './course-answers'
import { courseImage } from './imagine-course-images'
import { activities, initialServiceEstimate, pensionOptions, serviceProjection } from './AgisciIncome'
import { addizionaliChoices, ordinaryProjection, otherGsChoices } from './AgisciOrdinary'
import { amount } from './agisci-income'
import { timelineEndpoints, timelineRecapItems } from './AgisciTimeline'
import { actionPlanForTrack, agendaForTrack, agendaWhen, currentWeek, orderedAgenda } from './AgisciAgenda'
import { bridgeChannels } from './AgisciBridge'
import { initialPractice } from './RespiraPractice'
import { coursePage, valueComparison } from './course-map'
import { CourseFooter } from './AgisciHybrid'

const pages = Object.fromEntries(imaginePages.map((page) => [page.key, page]))
const money = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', useGrouping: 'always' })
const decimal = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 })
const hasAnswer = (value) => (typeof value === 'string' && value.trim().length > 0) || Number.isFinite(value)
const hasRows = (rows) => rows.some(([, value]) => hasAnswer(value))
const labeledRows = (labels, entries) => labels.map((label, index) => [label, entries?.[index]])
const respiraPath = '/area-clienti/respira/'
const euros = (value) => Number.isFinite(value) ? money.format(value) : ''
const numberText = (value) => amount(value) === null ? '' : decimal.format(amount(value))
const percentText = (value) => amount(value) === null ? '' : `${decimal.format(amount(value))}%`
const optionText = (options, value) => options.find(([key]) => key === value)?.[1]

function EditLink({ href, label }) {
  return (
    <a className="agisciRecapEdit agisciRecapScreen" href={href} aria-label={`Modifica: ${label}`}>
      <Pencil size={16} aria-hidden="true" /> Modifica
    </a>
  )
}

function RecapBlock({ title, href, rows, children }) {
  if (rows && !hasRows(rows)) return null
  return (
    <section className="agisciRecapBlock">
      <div className="agisciRecapBlockHeading">
        <h3>{title}</h3>
        {href && <EditLink href={href} label={title} />}
      </div>
      {rows ? <Answers rows={rows} /> : children}
    </section>
  )
}

function RespiraRecap({ data }) {
  const control = data.controlCircle ?? {}
  const circleLabels = { direct: 'Dipende da me', influence: 'Posso influenzare', outside: 'È fuori dal mio controllo' }
  const practice = initialPractice(data)
  const stateSituation = data.statePracticeSituation?.trim()
  const controlSituation = control.situation?.trim()
  const [thoughtSituation, firstThought, firstFeeling, alternative, newFeeling] = thoughtFields(data.thoughtExercise)
  const distinctThought = [stateSituation, controlSituation].includes(thoughtSituation?.trim()) ? '' : thoughtSituation
  const stateNames = { calma: 'Calma', grinta: 'Grinta' }
  const score = (value) => value === '' || value == null ? '' : `${value}/10`
  const sections = [
    { title: 'Facciamo il punto sul passato', slug: 'il-passato/', rows: labeledRows([
      'Un’esperienza che ti ha fatto sentire capace', 'L’insegnamento di un’esperienza difficile', 'Che cosa vuoi lasciare andare',
    ], data.pastReflection) },
    { title: 'La performance', slug: 'performance/', rows: labeledRows([
      'Interferenze interne', 'Interferenze esterne', 'La frase che pesa di più',
    ], data.performanceInterferences) },
    { title: 'Il cerchio del controllo in Respira · risposte precedenti', rows: [
      ['La situazione', control.situation],
      ['Il cerchio che hai scelto', circleLabels[control.circle]],
      ['Che cosa puoi fare adesso', control.action],
    ] },
    { title: 'Come si gestisce uno stato', slug: 'come-si-gestisce-uno-stato/', rows: [
      ['Situazione in cui vuoi provare la sequenza', stateSituation !== controlSituation ? data.statePracticeSituation : ''],
      ['Lo stato che vuoi ritrovare quando le cose cambiano', data.statePracticeTarget],
      ['Un momento in cui hai vissuto quello stato', data.statePracticeRecall],
    ] },
    { title: 'Cambia ciò che pensi', slug: 'cambia-cio-che-pensi/', rows: [
      ['La situazione di lavoro', distinctThought],
      ['La frase che ti è passata per la testa', firstThought],
      ['Che cosa hai provato', firstFeeling],
      ['La tua lettura alternativa', alternative],
      ['Che cosa provi con la nuova lettura', newFeeling],
    ] },
    { title: 'Metti in pratica', slug: 'pratica/', rows: [
      ...Object.entries(stateNames).flatMap(([key, title]) => [
        [`${title} prima della prova`, score(practice[key]?.before)],
        [`${title} dopo la prova`, score(practice[key]?.after)],
        [`Che cosa è cambiato dopo la prova di ${title.toLowerCase()}`, practice[key]?.notes],
        [`Ho provato ${title.toLowerCase()}`, practice[key]?.tried ? 'Sì' : ''],
      ]),
      ['Lo stato che vuoi richiamare', stateNames[practice.chosen]],
      ['Quando ti servirà e da che cosa te ne accorgerai', practice.cue],
      ['Il primo passo che avevi annotato in Respira', practice.action],
    ] },
  ].filter(({ rows }) => hasRows(rows))

  if (!sections.length) return null
  return (
    <section className="agisciRecapPanel" aria-labelledby="agisci-recap-respira">
      <h2 id="agisci-recap-respira">Respira</h2>
      {sections.map(({ title, slug, rows }) => <RecapBlock key={title} title={title} href={slug ? respiraPath + slug : undefined} rows={rows} />)}
    </section>
  )
}

function BridgeRecap({ data }) {
  const search = data.bridgeSearch ?? { sectors: data.bridgePlan?.[0], today: data.bridgePlan?.[1] }
  const channels = bridgeChannels.filter(([key]) => search.channels?.includes(key)).map(([, label]) => label)
  return <RecapBlock title="Il tuo lavoro ponte" href={coursePage('lavoro-ponte').path} rows={[
    ['Entrata mensile minima', search.minIncome], ['Orari compatibili', search.hours], ['Un ponte verso il tuo obiettivo', search.closer],
    ['Che cosa sai già fare', search.skills],
    ['Settori in cui cerchi', search.sectors],
    ['Canali di ricerca', channels.join(', ')],
    ['Dove e come cercherai', search.search],
    ['Che cosa ti manca', search.missing],
    ['Che cosa puoi fare oggi', search.today],
    ['A che ora', search.time],
    ['Lavoro trovato', data.bridgeJob?.role], ['Data di inizio', data.bridgeJob?.since], ['Orari del lavoro ponte', data.bridgeJob?.hours],
    ['Data di conferma', formatCourseDay(data.bridgeJob?.foundOn)],
    ...orderedAgenda(agendaForTrack(data, { slug: 'ponte' })).map((entry) => [`Azione in agenda · ${entry.id}`, `${entry.action} · ${agendaWhen(entry)}${entry.doneOn ? ' · Completata' : ''}`]),
    ...Object.entries(data.reviewsByTrack?.ponte || {}).map(([week, notes]) => [`Settimana ${weekOfLabel(week)}`, notes?.[0]]),
    ...labeledRows(['Settore di ricerca già annotato', 'Azione di ricerca già annotata'], data.bridgeSearch && data.bridgePlan),
  ]} />
}

function PlanRecap({ data, track }) {
  const plan = actionPlanForTrack(data, track)
  const agenda = orderedAgenda(agendaForTrack(data, track))
  const firstStep = agenda.some(({ action }) => action === plan.firstStep) ? '' : plan.firstStep
  const notes = labeledRows(['Primo passo annotato', ...agisciPlanLabels.slice(1)], [firstStep, plan.notes, plan.fallback])
  const rehearsals = Object.values(plan.rehearsals ?? {})
    .filter(({ text }) => hasAnswer(text))
    .map(({ action, text }) => [action, text].filter(hasAnswer).join('\n'))
    .join('\n\n')
  if (rehearsals) notes.push(['Prova il tuo primo passo', rehearsals])
  const thisWeek = currentWeek()
  const reviews = Object.entries(data.reviewsByTrack?.[track.slug] ?? {})
    .map(([week, entries]) => [week, [...labeledRows(agisciReviewLabels, entries), ['Hai rispettato ciò che volevi proteggere?', data.reviewProtectionByTrack?.[track.slug]?.[week]]]])
    .filter(([week, rows]) => !Number.isNaN(Date.parse(week)) && hasRows(rows))
    .sort(([a], [b]) => a.localeCompare(b))
  const olderNotes = [
    ['Primo passo', data.firstAction],
    ['Risorse', data.resources],
    ['Ostacoli', data.obstacles],
    ['Impegno', data.commitment],
    ['Data', data.date],
    ['Momento della giornata', data.moment],
    ['Scadenza', data.deadline],
    ['Azioni già salvate', Array.isArray(data.coursePlan) ? data.coursePlan.filter(hasAnswer).join('\n') : ''],
  ]

  if (!hasRows(notes) && !hasRows(olderNotes) && !reviews.length) return null
  return (
    <section className="agisciRecapPanel" aria-labelledby="agisci-recap-plan">
      <h2 id="agisci-recap-plan">Preparazione, piano e verifiche</h2>
      <RecapBlock title="Il tuo piano d’azione" href={track.planPath} rows={notes} />
      <RecapBlock title="Gli appunti di Agisci già salvati" rows={olderNotes} />
      {reviews.map(([week, rows]) => (
        <RecapBlock key={week} title={`Verifica della settimana ${weekOfLabel(week)}`} href={week === thisWeek ? track.reviewPath : undefined} rows={rows} />
      ))}
    </section>
  )
}

function Answers({ rows }) {
  const written = rows.filter(([, value]) => hasAnswer(value))
  if (!written.length) return <p>Da compilare.</p>
  return (
    <dl className="agisciRecapAnswers">
      {written.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function FinancialRecap({ data, track }) {
  const flatValues = initialServiceEstimate(data)
  const ordinaryValues = data.ordinaryEstimate ?? {}
  const flat = serviceProjection(flatValues)
  const ordinary = ordinaryProjection(ordinaryValues)
  const hasFlat = Boolean(data.serviceEstimate || flatValues.billedHours || flatValues.tariff || flatValues.monthlyGoal)
  const hasOrdinary = Boolean(data.ordinaryEstimate)
  if (!hasFlat && !hasOrdinary) return null
  const flatNet = flat.projection?.available
  const ordinaryNet = ordinary.estimate.available
  const flatTrade = ['artisan', 'merchant'].includes(flatValues.pension)
  const ordinaryTrade = ['artisan', 'merchant'].includes(ordinaryValues.pension)
  const historyLabel = { 'pre-1996': 'Con anzianità', 'post-1995': 'Senza anzianità' }
  return (
    <div className="agisciRecapFinancial">
      <h3>La tua stima di guadagno</h3>
      <p>Simulazione indicativa, senza valore fiscale.</p>
      {hasFlat && (
        <RecapBlock title="Forfettario" href={track.prepPath}>
          <Answers rows={[
            ['Ore fatturabili a settimana', numberText(flatValues.billedHours)],
            ['Tariffa oraria', euros(amount(flatValues.tariff))],
            ['Settimane lavorate all’anno', numberText(flatValues.weeks)],
            ['Obiettivo mensile già salvato', euros(amount(flatValues.monthlyGoal))],
            ['Attività', optionText(activities, flatValues.activity)],
            ['Coefficiente di redditività', percentText(flatValues.activity === 'other' ? flatValues.coefficient : flat.activityCoefficient)],
            ['Aliquota impostata', percentText(flatValues.flatTax)],
            ['Gestione previdenziale', optionText(pensionOptions, flatValues.pension)],
            ['Altro imponibile in Gestione Separata', flatValues.pension?.startsWith('gs-') ? euros(amount(flatValues.otherGsBase)) : ''],
            ['Contributi annui indicati', flatValues.pension === 'manual' ? euros(amount(flatValues.flatContributions)) : ''],
            ['Anzianità contributiva al 31 dicembre 1995', flatTrade ? historyLabel[flatValues.pensionHistory] : ''],
            ['Agevolazione contributiva', flatTrade ? { none: 'Contribuzione standard', 35: 'Riduzione del 35%' }[flatValues.flatPensionDiscount] : ''],
            ...flat.lines.map(({ key, label, frequency }) => [`${label} ${frequency}`.trim(), euros(amount(flatValues[key]))]),
            ['Ricavi annui', euros(flat.gross)],
            ['Totale spese annue', euros(flat.totalCosts)],
            ['Contributi previdenziali stimati', euros(flat.projection?.contribution)],
            ['Imposta sostitutiva stimata', euros(flat.projection?.tax)],
            ['Netto stimato all’anno', euros(flatNet)],
            ['Netto medio mensile stimato', euros(flatNet / 12)],
          ]} />
          {flatNet === undefined && <p>Netto da completare nel simulatore.</p>}
        </RecapBlock>
      )}
      {hasOrdinary && (
        <RecapBlock title="Ordinario" href={track.ordinaryPath}>
          <Answers rows={[
            ['Fatturato annuo', euros(ordinary.estimate.revenue)],
            ...ordinary.lines.map(({ key, label }) => [label, euros(amount(ordinaryValues[key]))]),
            ['Totale spese annue', euros(ordinary.expenses)],
            ['Spese annue deducibili indicate', euros(amount(ordinaryValues.deductible))],
            ['Altri redditi imponibili', euros(amount(ordinaryValues.otherIncome))],
            ['Gestione previdenziale', optionText(pensionOptions, ordinaryValues.pension)],
            ['Contributi annui indicati', ordinaryValues.pension === 'manual' ? euros(amount(ordinaryValues.ordinaryContributions)) : ''],
            ['Altro imponibile in Gestione Separata', ordinary.usingGs && optionText(otherGsChoices, ordinary.otherGsMode)],
            ['Importo dell’altro imponibile', ordinary.usingGs && ordinary.otherGsMode === 'amount' ? euros(amount(ordinaryValues.otherGsBase)) : ''],
            ['Anzianità contributiva al 31 dicembre 1995', ordinaryTrade ? historyLabel[ordinaryValues.pensionHistory] : ''],
            ['Situazione addizionali regionali e comunali', optionText(addizionaliChoices, ordinary.localTaxMode)],
            ['Addizionali annue', ordinary.localTaxMode === 'amount' ? euros(amount(ordinaryValues.localTax)) : ''],
            ['Contributi previdenziali stimati', euros(ordinary.estimate.contribution)],
            ['IRPEF lorda stimata', euros(ordinary.estimate.irpef)],
            [ordinary.missingCosts ? 'Disponibile stimato all’anno' : 'Netto stimato all’anno', euros(ordinaryNet)],
            [ordinary.missingCosts ? 'Disponibile medio mensile stimato' : 'Netto medio mensile stimato', ordinaryNet === null ? '' : money.format(ordinaryNet / 12)],
          ]} />
          {ordinaryNet === null && <p>Stima da completare nel simulatore.</p>}
          {ordinaryNet !== null && ordinary.missingCosts && <p>Prima di {ordinary.missingCosts}.</p>}
        </RecapBlock>
      )}
    </div>
  )
}

export function AgisciRecap({ data, imagine, respira = {}, track, compass, navigation }) {
  const { start, finish } = timelineEndpoints(data, imagine, track)
  const objective = imagineObjective(imagine)
  const agenda = agendaForTrack(data, track)
  const { firstAgendaId } = actionPlanForTrack(data, track)
  const timeline = timelineRecapItems(data, track).filter(({ text }) => hasAnswer(text))
  const timelineIds = new Set(timeline.map(({ id }) => id))
  const actions = [...timeline, ...orderedAgenda(agenda)
    .filter(({ id }) => !timelineIds.has(id))
    .map(({ id, action }) => ({ id, text: action }))]
  const balance = data.balanceByTrack?.[track.slug]
  const hasBalance = balance?.some(hasAnswer)
  const { values, options } = valueComparison(imagine, compass)
  const conditions = courseConditions(imagine, compass)
  const oldMilestones = Object.entries(data.milestonesByTrack || {}).flatMap(([strada, entries]) => (Array.isArray(entries) ? entries : Object.values(entries || {}))
    .map((item) => [strada === 'dipendente' ? 'Lavoro dipendente' : 'Lavoro indipendente', typeof item === 'string' ? item : Object.values(item || {}).filter(hasAnswer).join(' · ')]))
  return (
    <article className="imagineWishes imagineVision imagineCourse agisciRecap" aria-labelledby="agisci-recap-title">
      <img className="imagineIntroArt agisciRecapScreen" src={courseImage('agisci-riepilogo-leonardo.webp')} width="2160" height="720"
        alt="Nello studio di Leonardo, la ragazza scrive di spalle sulla lavagna Piano d’azione, davanti alla città futuristica." />
      <div className="imagineWishesForm agisciRecapDocument">
        <header className="agisciRecapHeader">
          <div>
            <p className="agisciRecapTrack">{track.label}</p>
            <h1 id="agisci-recap-title">Il tuo percorso, fin qui</h1><div className="agisciRecapScreen"><CourseMedia /></div>
            <p className="agisciRecapScreen">Rileggi le risposte che hai salvato da Respira fino al bilancio di Agisci. Puoi stamparle o salvarle in PDF.</p>
          </div>
          <button type="button" className="agisciRecapPrint agisciRecapScreen" onClick={() => window.print()}>
            <Printer size={20} aria-hidden="true" /> Stampa o salva in PDF
          </button>
        </header>

        <RespiraRecap data={respira} />
        <section className="agisciRecapPanel"><h2>La Bussola dei Valori</h2>
          <Answers rows={[...values.map(({ label, work, life }) => [label, work || life || label]),
            ['Irrinunciabile', conditions.must], ['Trattabile', conditions.negotiable],
            ['Non accetto più', conditions.refuse], ['Da verificare', conditions.verify]]} />
        </section>

        <section className="agisciRecapPanel" aria-labelledby="agisci-recap-wishes">
          <div className="agisciRecapBlockHeading">
            <h2 id="agisci-recap-wishes">I tuoi tre desideri lavorativi</h2>
            <EditLink href={pages.wishes.path} label="I tuoi tre desideri lavorativi" />
          </div>
          <ol className="agisciRecapList agisciRecapWishes">
            {['Primo desiderio', 'Secondo desiderio', 'Terzo desiderio'].map((label, index) => {
              const wish = imagine.wishes?.[index]
              return <li key={label}><strong>{label}</strong><p>{hasAnswer(wish) ? wish : 'Da compilare.'}</p></li>
            })}
          </ol>
        </section>

        <section className="agisciRecapPanel" aria-labelledby="agisci-recap-work">
          <h2 id="agisci-recap-work">Il lavoro che hai immaginato e il tuo obiettivo</h2>
          <RecapBlock title="Il lavoro possibile" href={pages.work.path}>
            <Answers rows={[
              ['Prima possibilità', imagine.workOptions?.[0]],
              ['Seconda possibilità', imagine.workOptions?.[1]],
            ]} />
          </RecapBlock>
          <RecapBlock title="Confronto con i tuoi valori" href={pages.values.path} rows={options.flatMap(({ index, label }) => values.map(({ label: name }) => [
            `${label} · ${name}`, { si: 'La rispetta', forse: 'Non so', no: 'Non la rispetta' }[imagine.valuesCheck?.[index]?.[name]],
          ]))} />
          <RecapBlock title="Dal lavoro desiderato al risultato" href={pages.vision.path}>
            <Answers rows={[
              ['Il lavoro che desideri', imagine.workVision],
              ['Risultato da ottenere', imagine.workResult?.trim() || imagine.goal?.positiveGoal],
              ['Come saprai di averlo raggiunto', imagine.workMeasure],
              ['Entro quando', imagine.workDeadline],
            ]} />
          </RecapBlock>
          <RecapBlock title={pages.goalControl.label} href={pages.goalControl.path}
            rows={pages.goalControl.fields.map(({ key, label }) => [label, imagine[key]])} />
          <RecapBlock title="Chi vuoi essere in questo nuovo ruolo?" href={pages.identity.path} rows={[
            ...pages.identity.fields.map(({ key, label }) => [label, imagine[key]]),
            ['Che cosa vuoi ancora verificare sui valori?', imagine.workAlignmentCheck],
          ]} />
          <RecapBlock title="L’impatto sulla tua vita" href={pages.impact.path}>
            <Answers rows={pages.impact.fields.map(({ key, label }) => [label, imagine[key]])} />
          </RecapBlock>
          <RecapBlock title={pages.tethers.label} href={pages.tethers.path}
            rows={pages.tethers.fields.map(({ key, label }) => [label, imagine[key]])} />
          <RecapBlock title="Ciò che dipende da te" rows={[
            ['Che cosa puoi decidere o fare direttamente?', imagine.workControl],
            ['Chi o che cosa può influenzare il risultato?', imagine.workExternal],
          ]} />
        </section>

        <section className="agisciRecapPanel" aria-labelledby="agisci-recap-resources">
          <h2 id="agisci-recap-resources">Da dove parti oggi</h2>
          <RecapBlock title="Le risorse da Immagina" href={pages.resources.path}>
            <Answers rows={[
              ['Risorse che hai già', imagine.workResourcesHave],
              ['Risorse da trovare', imagine.workResourcesNeed],
            ]} />
          </RecapBlock>
          {((hasAnswer(start) && start !== imagine.workResourcesHave) || (hasAnswer(finish) && finish !== objective)) && (
            <RecapBlock title="Partenza e arrivo sulla timeline" href={track.roadPath}>
              <Answers rows={[
                ['Le tue risorse e competenze', start !== imagine.workResourcesHave ? start : ''],
                ['Obiettivo della timeline', finish !== objective ? finish : ''],
              ]} />
            </RecapBlock>
          )}
          <RecapBlock title="La tua base" href={coursePage('la-tua-base').path} rows={[
            ['Situazione', { stabile: 'Stabile', 'a-scadenza': 'Con una scadenza', 'senza-base': 'Da costruire' }[data.baseSituation]],
            ['Il primo passo', { ready: 'Posso proseguire con il mio obiettivo', bridge: 'Cerco prima un’entrata' }[data.startingRoute]],
            ['Mesi disponibili', data.baseMonths], ['Che cosa succede dopo', data.baseAfter], ['Data della verifica', formatCourseDay(data.baseReviewDate)],
          ]} />
          <BridgeRecap data={data} />
          <RecapBlock title="Il tuo tempo e il tuo margine" href={coursePage('tempo-e-margine').path} rows={[
            ['Ore a settimana', data.capacity?.hoursPerWeek], ['Momenti disponibili', data.capacity?.slots],
            ['Investimento mensile', data.capacity?.monthlyBudget], ['Entrata mensile minima', data.capacity?.minimumIncome],
            ['Che cosa vuoi proteggere', data.capacity?.protect], ['Il tuo segnale', data.capacity?.limitSignal],
          ]} />
          <RecapBlock title="La strada scelta" href={coursePage('scelta-strada').path} rows={[[ 'Percorso', data.workTrack ? track.label : '' ]]} />
          {track.prepFirst && <FinancialRecap data={data} track={track} />}
          <RecapBlock title="Scegli dove vuoi portare il tuo lavoro" href={coursePage('preparazione-dipendente').path} rows={labeledRows([
            'Le realtà che ti interessano', 'Le condizioni da verificare', 'La competenza e il tuo esempio', 'Il compenso minimo',
          ], data.employeePreparationV2)} />
          <RecapBlock title="Preparazione precedente" rows={labeledRows(['Risorsa già scelta', ...agisciEmployeeLabels], data.employeePreparation)} />
        </section>

        <section className="agisciRecapPanel" aria-labelledby="agisci-recap-actions">
          <div className="agisciRecapBlockHeading">
            <h2 id="agisci-recap-actions">Le tue azioni</h2>
            <EditLink href={track.roadPath} label="Le tue azioni" />
          </div>
          {actions.length ? (
            <ol className="agisciRecapList agisciRecapActionList">
              {actions.map(({ id, text }) => (
                <li key={id}>
                  <p>{text}</p>
                  {agenda[id] && <strong>{id === firstAgendaId && 'Prima azione · '}{agendaWhen(agenda[id])} · {agenda[id].doneOn ? 'Completata' : 'In programma'}</strong>}
                </li>
              ))}
            </ol>
          ) : <p>Aggiungi le tue azioni dalla timeline.</p>}
        </section>

        <PlanRecap data={data} track={track} />
        <RecapBlock title="Tappe salvate nelle versioni precedenti" rows={oldMilestones.map(([title, value], index) => [`${title} · ${index + 1}`, value])} />

        {hasBalance && (
          <section className="agisciRecapPanel" aria-labelledby="agisci-recap-balance">
            <div className="agisciRecapBlockHeading">
              <h2 id="agisci-recap-balance">A che punto sei?</h2>
              <EditLink href={track.balancePath} label="Il tuo bilancio" />
            </div>
            <Answers rows={labeledRows(['Che cosa avevi capito dai primi passi', ...agisciBalanceLabels], balance)} />
          </section>
        )}

        {!hasBalance && (
          <section className="agisciRecapPanel agisciRecapReflection" aria-labelledby="agisci-recap-reflection">
            <h2 id="agisci-recap-reflection">Che cosa vuoi tenere e che cosa vuoi cambiare prima di partire?</h2>
            <div className="agisciRecapWritingLines" aria-hidden="true"><div /><div /><div /><div /></div>
          </section>
        )}

        <div className="agisciRecapScreen"><CourseFooter previous={navigation?.previous} /><div className="imagineWishesActions"><a className="imagineWishesContinue" href={coursePage('respira-intro').path}>Torna all’inizio del percorso</a><a className="imagineWorkBack" href="/area-clienti/">Torna alla mappa</a></div></div>
      </div>
    </article>
  )
}
