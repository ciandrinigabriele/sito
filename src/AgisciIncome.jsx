import { CourseFooter } from "./AgisciHybrid"
import { CourseMedia } from './CourseMedia'
import React, { useEffect, useState } from 'react'
import { amount, calculateIncome, flatLimit, profitabilityRates } from './agisci-income'
import { courseImage } from './imagine-course-images'

const money = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', useGrouping: 'always' })
const hours = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 2 })
export const activities = [
  ['professional', 'Consulenza e attività tecniche o professionali · ATECO 69–75', 78],
  ['training', 'Insegnamento e formazione · ATECO 85', 78],
  ['health', 'Sanità e assistenza sociale · ATECO 86–88', 78],
  ['software', 'Servizi di informatica e programmazione · ATECO 62', 67],
  ['support', 'Servizi di supporto alle imprese · ATECO 77–82', 67],
  ['personal', 'Servizi alla persona · ATECO 96', 67],
  ['repair', 'Riparazione e restauro di beni, mobili e oggetti · ATECO 95', 67],
  ['construction', 'Edilizia e installazione di impianti · ATECO 41–43', 86],
  ['other', 'Servizi non elencati', null],
]
export const pensionOptions = [
  ['gs-full', 'INPS Gestione Separata · 26,07%'],
  ['gs-reduced', 'INPS Gestione Separata · 24% con pensione o altra copertura obbligatoria'],
  ['artisan', 'INPS Artigiani'],
  ['merchant', 'INPS Commercianti'],
  ['manual', 'Cassa professionale o altro caso · importo da inserire'],
]
const expenses = [
  { key: 'rentMonthly', label: 'Affitto', frequency: 'al mese', periods: 12 },
  { key: 'utilitiesMonthly', label: 'Utenze', frequency: 'al mese', periods: 12 },
  { key: 'travelMonthly', label: 'Spostamenti', frequency: 'al mese', periods: 12 },
  { key: 'otherMonthly', label: 'Altre spese correnti', frequency: 'al mese', periods: 12 },
  { key: 'costs', label: 'Altre spese ricorrenti', frequency: 'all’anno', periods: 1 },
  { key: 'initialInvestment', label: 'Spese iniziali una tantum', frequency: '', periods: 1 },
]

export function initialServiceEstimate(data) {
  if (data.serviceEstimate) return data.serviceEstimate
  const scenarios = data.incomeScenarios
  const previous = [scenarios?.Intermedio, ...Object.values(scenarios ?? {})]
    .find((entry) => entry && entry.workKind !== 'product')
  if (!previous) return { weeks: '46' }
  const oldCosts = amount(previous.costs)
  return {
    monthlyGoal: previous.monthlyGoal,
    billedHours: previous.billedHours || previous.workHours,
    weeks: previous.weeks || '46',
    activity: previous.coefficient ? 'other' : '',
    coefficient: previous.coefficient,
    flatTax: previous.flatTax,
    pension: previous.pension,
    pensionHistory: previous.pensionHistory,
    flatPensionDiscount: previous.flatPensionDiscount,
    otherGsBase: previous.otherGsBase,
    flatContributions: previous.flatContributions,
    costs: oldCosts === null ? '' : String(oldCosts + (amount(previous.fixedInputVat) ?? 0)),
    tariff: previous.tariff,
  }
}

export function serviceProjection(values) {
  const activityCoefficient = activities.find(([key]) => key === values.activity)?.[2]
  const coefficient = values.activity === 'other' ? values.coefficient : activityCoefficient
  const lines = expenses.map((item) => ({ ...item, value: (amount(values[item.key]) ?? 0) * item.periods }))
  const totalCosts = lines.reduce((total, { value }) => total + value, 0)
  const estimate = calculateIncome({
    workHours: values.billedHours,
    weeks: values.weeks,
    tariff: values.tariff,
    costs: totalCosts,
    coefficient,
    flatTax: values.flatTax,
    pension: values.pension,
    pensionHistory: values.pensionHistory,
    flatPensionDiscount: values.flatPensionDiscount,
    otherGsBase: values.otherGsBase,
    flatContributions: values.flatContributions,
  })
  const gross = estimate.units !== null && estimate.price !== null ? estimate.units * estimate.price : null
  return { activityCoefficient, lines, totalCosts, estimate, gross, projection: estimate.flat?.projection }
}

function NetSummary({ estimate, gross, totalCosts, projection, oneOff, notice }) {
  const available = projection?.available ?? (gross === null ? null : gross - totalCosts)
  const label = projection
    ? 'Netto medio mensile stimato'
    : 'Disponibile prima di imposte e contributi'
  return (
    <section className="agisciNetSummary" aria-label="Riepilogo del calcolo">
      <p className="agisciNetLabel">{label}</p>
      <output className="agisciNetAmount" aria-live="polite">{available === null ? '—' : money.format(available / 12)}</output>
      {oneOff > 0 && <p>Media del primo anno, spese iniziali incluse.</p>}
      {gross !== null && <p>Ricavi annui <strong>{money.format(gross)}</strong></p>}
      {estimate.units !== null && <p>Ore fatturabili annue <strong>{hours.format(estimate.units)}</strong></p>}
      {notice && <p className="agisciNetNotice">{notice}</p>}
    </section>
  )
}

function NetBreakdown({ gross, lines, totalCosts, projection }) {
  const rows = [
    { label: 'Ricavi', value: gross },
    ...lines.map(({ label, value }) => ({ label, value: -value })),
    { label: 'Totale spese di lavoro', value: -totalCosts, total: true },
    { label: 'Contributi previdenziali', value: projection ? -projection.contribution : null },
    { label: 'Imposta sostitutiva', value: projection ? -projection.tax : null },
    { label: 'Netto stimato', value: projection?.available ?? null, total: true },
  ]

  return (
    <section className="agisciNetBreakdown" aria-labelledby="agisci-net-breakdown">
      <h2 id="agisci-net-breakdown">Entrate e spese, voce per voce</h2>
      <table>
        <thead><tr><th scope="col">Voce</th><th scope="col">All’anno</th><th scope="col">Al mese</th></tr></thead>
        <tbody>
          {rows.map(({ label, value, total }) => (
            <tr key={label} className={total ? 'agisciNetTotal' : undefined}>
              <th scope="row">{label}</th>
              <td>{value === null ? '—' : money.format(value || 0)}</td>
              <td>{value === null ? '—' : money.format(value / 12 || 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export function AgisciIncome({ data, onSave, track, navigation }) {
  const [values, setValues] = useState(() => initialServiceEstimate(data))
  const [lastSaved, setLastSaved] = useState(values)
  const [status, setStatus] = useState('idle')
  const dirty = values !== lastSaved
  const saving = status === 'saving'
  const { activityCoefficient, lines, totalCosts, estimate, gross, projection } = serviceProjection(values)
  const trade = ['artisan', 'merchant'].includes(values.pension)
  let notice = ''
  if (gross === null) notice = 'Inserisci la tariffa, le ore fatturabili e le settimane.'
  else if (gross > flatLimit + 1e-8) notice = gross > 100_000
    ? 'La stima supera 100.000 € di ricavi. L’uscita dal forfettario avviene nello stesso anno.'
    : 'La stima supera 85.000 € di ricavi. Se sei già nel forfettario, l’uscita dal regime avviene l’anno successivo.'
  else if (!projection) notice = 'Completa i dati fiscali e previdenziali qui sotto per calcolare il netto.'

  const change = (name, value) => {
    setValues({ ...values, [name]: value })
    if (status !== 'idle') setStatus('idle')
  }
  const input = (name, label, max) => (
    <label className="imagineWishesField">
      <strong className="imagineWishesLabel">{label}</strong>
      <input type="number" min="0" max={max} step="any" name={name} value={values[name] ?? ''} onChange={(event) => change(name, event.target.value)} />
    </label>
  )
  const select = (name, label, options, start) => (
    <label className="imagineWishesField">
      <span className="imagineWishesLabel">{label}</span>
      <select value={values[name] ?? (start ? '' : options[0][0])} onChange={(event) => change(name, event.target.value)}>
        {start && <option value="">{start}</option>}
        {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
      </select>
    </label>
  )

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
    if (await onSave({ serviceEstimate: values })) {
      setLastSaved(values)
      setStatus('saved')
    } else {
      setStatus('error')
    }
  }

  return (
    <article className="imagineWishes imagineVision imagineCourse" aria-labelledby="agisci-income-title">
      <img className="agisciRoadArt" src={courseImage('agisci-netto-futuro.webp')} width="1600" height="800" alt="Grafici luminosi ricoprono le pareti di una sala con una grande finestra su una città futuristica." />
      <div className="imagineWishesForm">
        <div className="agisciNetHeading">
          <h1 id="agisci-income-title">{track.prepTitle}</h1><CourseMedia />
          <p className="agisciNetDisclaimer"><strong>Simulazione indicativa, senza valore fiscale.</strong> Ti aiuta a capire a grandi linee quanto potresti guadagnare. Il commercialista farà i conti per il tuo caso e ti consiglierà come procedere.</p>
        </div>
        <p>Prova la tariffa che ritieni giusta per il tuo servizio. Modifica le ore o le settimane e guarda come cambia il tuo netto stimato in regime forfettario.</p>
        <form className="agisciIncomeForm agisciServiceForm agisciNetForm" onSubmit={submit}>
          <fieldset className="agisciNetWork" disabled={saving}>
            <legend>Tariffa e tempo</legend>
            <div className="agisciNetInputs">
              {input('billedHours', 'Ore fatturabili a settimana', 168)}
              {input('tariff', 'Tariffa oraria (€)')}
              {input('weeks', 'Settimane lavorate all’anno', 52)}
            </div>
            <p>Conta le ore che puoi addebitare ai clienti.</p>
          </fieldset>
          <NetSummary estimate={estimate} gross={gross} totalCosts={totalCosts} projection={projection}
            oneOff={amount(values.initialInvestment)} notice={notice} />
          <fieldset className="agisciNetCosts" disabled={saving}>
            <legend>Spese di lavoro</legend>
            <div className="agisciIncomeGrid">
              {expenses.map(({ key, label, frequency }) => <React.Fragment key={key}>{input(key, `${label}${frequency ? ` ${frequency}` : ''} (€)`)}</React.Fragment>)}
            </div>
            <p>Inserisci la spesa effettiva, compresa l’IVA che resta a tuo carico. Usa le spese annue per le voci che paghi con un’altra frequenza.</p>
            <p>Totale spese nell’anno <strong>{money.format(totalCosts)}</strong>.</p>
          </fieldset>
          <fieldset className="agisciNetTaxes" disabled={saving}>
            <legend>Imposte e contributi in forfettario</legend>
            <div className="agisciIncomeGrid">
              {select('pension', 'Contributi previdenziali', pensionOptions, 'Scegli la tua gestione')}
              {values.pension === 'manual' && input('flatContributions', 'Contributi annui stimati (€)')}
              {select('activity', 'Che attività svolgi?', activities.map(([key, label]) => [key, label]), 'Scegli un’attività')}
              {select('flatTax', 'Imposta sostitutiva', [[5, '5% · nuova attività con i requisiti'], [15, '15% · aliquota standard del forfettario']], 'Scegli l’aliquota')}
            </div>
            {activityCoefficient && <p>Coefficiente di redditività per questo gruppo <strong>{activityCoefficient}%</strong>. Verifica che il tuo codice rientri nel gruppo.</p>}
            {values.activity === 'other' && (
              <>
                <p className="agisciSourceLinks">
                  <a href="https://www.istat.it/classificazione/ateco-2025/" target="_blank" rel="noreferrer">Cerca il tuo ATECO su Istat</a>
                  <a href="https://infoprecompilata.agenziaentrate.gov.it/portale/documents/d/guest/pf3_istruzioni_2026.pdf#page=44" target="_blank" rel="noreferrer">Verifica il coefficiente</a>
                </p>
                {select('coefficient', 'Coefficiente di redditività verificato', profitabilityRates.map(([rate]) => [rate, `${rate}%`]), 'Scegli il coefficiente')}
              </>
            )}
            {(values.pension?.startsWith('gs-') || trade) && (
              <details className="imagineVisionRecall">
                <summary>Dati fiscali e previdenziali aggiuntivi</summary>
                <div className="agisciIncomeGrid">
                  {values.pension?.startsWith('gs-') && input('otherGsBase', 'Altro imponibile annuo in Gestione Separata (€)')}
                  {trade && select('pensionHistory', 'Anzianità contributiva al 31 dicembre 1995', [['post-1995', 'Senza anzianità'], ['pre-1996', 'Con anzianità']])}
                  {trade && select('flatPensionDiscount', 'Agevolazione contributiva', [['none', 'Contribuzione standard'], ['35', 'Riduzione del 35%, se riconosciuta']])}
                </div>
              </details>
            )}
          </fieldset>
          <NetBreakdown gross={gross} lines={lines} totalCosts={totalCosts} projection={projection} />
          <details className="imagineVisionRecall agisciNetNotes">
            <summary>Come leggiamo questi conti?</summary>
            <p>I ricavi sono la tariffa per le ore fatturabili e le settimane di lavoro. Per il netto togliamo le spese, i contributi e l’imposta stimata. Il dato mensile è una media su 12 mesi.</p>
            <p>La simulazione usa parametri italiani 2026. Il coefficiente di redditività serve a stimare la base dell’imposta. Le spese effettive riducono quello che ti resta e quelle iniziali pesano sull’anno in cui le sostieni.</p>
            <p>Il 5% è previsto per l’anno d’avvio e i quattro successivi, se spettante.</p>
            <p className="agisciSourceLinks">
              <a href="https://infoprecompilata.agenziaentrate.gov.it/portale/web/guest/quadro-lm" target="_blank" rel="noreferrer">Forfettario</a>
              <a href="https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.02.gestione-separata-le-aliquote-contributive-per-il-2026.html" target="_blank" rel="noreferrer">Gestione Separata 2026</a>
              <a href="https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.02.gestioni-artigiani-e-commercianti-i-contributi-per-il-2026.html" target="_blank" rel="noreferrer">Artigiani e commercianti 2026</a>
            </p>
          </details>
          <div className="imagineWishesActions agisciNetActions">
            <button type="submit" disabled={!dirty || saving}>{saving ? 'Salvataggio…' : 'Salva l’ipotesi'}</button>
            <a className="imagineWishesContinue" href={navigation.following.path}>{navigation.following.nextLabel}</a>
            <p className="imagineWishesStatus" role="status">
              {status === 'error' ? 'Salvataggio non riuscito. Riprova.' : status === 'saved' ? 'Ipotesi salvata.' : dirty && !saving ? 'Modifiche da salvare.' : ''}
            </p>
          </div>
        </form>
      </div>
      <CourseFooter previous={navigation.previous} />
    </article>
  )
}
