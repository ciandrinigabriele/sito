import { CourseFooter } from "./AgisciHybrid"
import { CourseMedia } from './CourseMedia'
import React, { useEffect, useState } from 'react'
import { amount, calculateOrdinaryEstimate } from './agisci-income'
import { courseImage } from './imagine-course-images'

const money = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', useGrouping: 'always' })
const format = (value) => value === null ? '—' : money.format(value || 0)
const expenseFields = [
  ['rent', 'Affitto dei locali'],
  ['equipment', 'Noleggio di macchinari e attrezzature'],
  ['utilities', 'Utenze'],
  ['materials', 'Materiali e merci'],
  ['management', 'Spese di gestione'],
  ['otherExpenses', 'Spese varie'],
]

export const addizionaliChoices = [
  ['unknown', 'Da verificare'],
  ['amount', 'Conosco l’importo annuo'],
  ['none', 'Nessuna addizionale dovuta, già verificato'],
]

export const otherGsChoices = [
  ['none', 'Nessun altro imponibile'],
  ['amount', 'Ho un altro imponibile'],
  ['unknown', 'Da verificare'],
]

function savedAmountMode(mode, value) {
  if (mode) return mode
  const saved = amount(value)
  if (saved === null) return 'unknown'
  return saved === 0 ? 'none' : 'amount'
}

function estimateAmount(mode, value) {
  if (mode === 'none') return 0
  return mode === 'amount' ? amount(value) : null
}

export function ordinaryProjection(values) {
  const lines = expenseFields.map(([key, label]) => ({ key, label, value: amount(values[key]) ?? 0 }))
  const expenses = lines.reduce((total, { value }) => total + value, 0)
  const usingGs = values.pension?.startsWith('gs-')
  const otherGsMode = savedAmountMode(values.otherGsMode, values.otherGsBase)
  const localTaxMode = savedAmountMode(values.localTaxMode, values.localTax)
  const otherGsBase = estimateAmount(otherGsMode, values.otherGsBase)
  const pendingGs = usingGs && otherGsBase === null
  const estimate = calculateOrdinaryEstimate({
    ...values,
    pension: pendingGs ? undefined : values.pension,
    otherGsBase,
    localTax: estimateAmount(localTaxMode, values.localTax),
  }, expenses)
  const missingCosts = [
    estimate.contribution === null && 'contributi previdenziali',
    estimate.localTax === null && 'addizionali locali',
  ].filter(Boolean).join(' e ')
  return { lines, expenses, usingGs, otherGsMode, localTaxMode, pendingGs, estimate, missingCosts }
}

function AmountField({ name, label, values, onChange, max }) {
  return (
    <label className="imagineWishesField">
      <strong className="imagineWishesLabel">{label}</strong>
      <input type="number" inputMode="decimal" min="0" max={max} step="any" name={name}
        value={values[name] ?? ''} onChange={(event) => onChange(name, event.target.value)} />
    </label>
  )
}

function AmountChoice({ name, label, choices, mode, onChange }) {
  return (
    <label className="imagineWishesField">
      <strong className="imagineWishesLabel" id={`${name}-label`}>{label}</strong>
      <select aria-labelledby={`${name}-label`} name={name} value={mode} onChange={(event) => onChange(name, event.target.value)}>
        {choices.map(([value, title]) => <option key={value} value={value}>{title}</option>)}
      </select>
    </label>
  )
}

function OrdinaryBreakdown({ lines, expenses, estimate }) {
  const rows = [
    { label: 'Fatturato previsto', value: estimate.revenue },
    ...lines.map(({ label, value }) => ({ label, value: -value })),
    { label: 'Totale spese', value: -expenses, total: true },
    { label: 'Margine prima di imposte e contributi', value: estimate.operatingMargin, total: true },
    { label: 'Contributi previdenziali', value: estimate.contribution === null ? null : -estimate.contribution },
    { label: 'Imponibile IRPEF stimato dell’attività', value: estimate.taxable },
    { label: 'IRPEF lorda stimata', value: estimate.irpef === null ? null : -estimate.irpef },
    { label: 'Addizionali regionali e comunali', value: estimate.localTax === null ? null : -estimate.localTax },
    { label: 'Disponibile stimato', value: estimate.available, total: true },
  ]
  return (
    <section className="agisciNetBreakdown" aria-labelledby="ordinary-breakdown">
      <h2 id="ordinary-breakdown">Entrate e spese, voce per voce</h2>
      <div className="agisciOrdinaryTable"><table>
        <thead><tr><th scope="col">Voce</th><th scope="col">All’anno</th></tr></thead>
        <tbody>
          {rows.map(({ label, value, total }) => (
            <tr key={label} className={total ? 'agisciNetTotal' : undefined}>
              <th scope="row">{label}</th><td>{format(value)}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
      <details className="imagineVisionRecall">
        <summary>Come funziona l’IRPEF per scaglioni?</summary>
        <p>Ogni aliquota si applica alla parte di reddito che rientra nel suo scaglione. La tabella mostra la quota attribuita alla tua attività.</p>
        <div className="agisciOrdinaryTable"><table>
          <thead><tr><th scope="col">Scaglioni 2026</th><th scope="col">Quota imponibile</th><th scope="col">IRPEF lorda</th></tr></thead>
          <tbody>
            {estimate.brackets.map(({ rate, label, taxable, tax }) => (
              <tr key={rate}>
                <th scope="row">{label} · {rate}%</th>
                <td>{format(estimate.taxable === null ? null : taxable)}</td>
                <td>{format(estimate.taxable === null ? null : tax)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <p className="agisciSourceLinks">
          <a href="https://www.normattiva.it/atto/caricaDettaglioAtto?atto.articolo.numero=11&amp;atto.codiceRedazionale=086U0917&amp;atto.dataPubblicazioneGazzetta=1986-12-31&amp;dataVigenza=19%2F06%2F2026&amp;tipoDettaglio=singolavigenza" target="_blank" rel="noreferrer">Scaglioni IRPEF · Art. 11 del TUIR</a>
        </p>
      </details>
    </section>
  )
}

export function AgisciOrdinary({ data, onSave, track, navigation }) {
  const [values, setValues] = useState(() => data.ordinaryEstimate ?? {})
  const [lastSaved, setLastSaved] = useState(values)
  const [status, setStatus] = useState('idle')
  const dirty = values !== lastSaved
  const saving = status === 'saving'
  const { lines, expenses, usingGs, otherGsMode, localTaxMode, pendingGs, estimate, missingCosts } = ordinaryProjection(values)
  const field = (name, label, max) => (
    <AmountField name={name} label={label} values={values} onChange={change} max={max} />
  )
  function change(name, value) {
    setValues((draft) => ({ ...draft, [name]: value }))
    setStatus('idle')
  }

  useEffect(() => {
    if (!dirty) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  async function submit(event) {
    event.preventDefault()
    if (!dirty || saving || !estimate.validDeduction) return
    setStatus('saving')
    if (await onSave({ ordinaryEstimate: values })) {
      setLastSaved(values)
      setStatus('saved')
    } else {
      setStatus('error')
    }
  }

  return (
    <article className="imagineWishes imagineVision imagineCourse agisciOrdinary" aria-labelledby="ordinary-title">
      <img className="agisciRoadArt" src={courseImage('agisci-ordinario-futuro.webp')} width="1600" height="800"
        alt="Uno studio futuristico con grafici color rame sulle pareti e una finestra su una città costiera al tramonto." />
      <div className="imagineWishesForm">
        <div className="agisciNetHeading">
          <h1 id="ordinary-title">Conti in regime ordinario</h1><CourseMedia />
          <p className="agisciNetDisclaimer"><strong>Simulazione indicativa, senza valore fiscale.</strong> Ti aiuta a capire a grandi linee quanto potresti guadagnare. Il commercialista farà i conti per il tuo caso e ti consiglierà come procedere.</p>
        </div>
        <p>Stima quanto puoi fatturare con i tuoi beni o servizi e quali spese dovrai sostenere in un anno. Il calcolo si aggiorna mentre scrivi.</p>
        {!dirty && <p className="imagineCourseNote"><a href={navigation.following.path}>Salta la simulazione e vai alla timeline</a>.</p>}
        <form className="agisciIncomeForm agisciServiceForm agisciNetForm" onSubmit={submit}>
          <fieldset className="agisciNetWork" disabled={saving}>
            <legend>Quanto pensi di fatturare in un anno?</legend>
            {field('revenue', 'Fatturato annuo previsto (€)')}
          </fieldset>
          <section className="agisciNetSummary" aria-label="Riepilogo del calcolo" aria-live="polite">
            <p className="agisciNetLabel">{missingCosts ? 'Disponibile medio mensile stimato' : 'Netto medio mensile stimato'}</p>
            <output className="agisciNetAmount">{format(estimate.available === null ? null : estimate.available / 12)}</output>
            {estimate.available !== null && <p>All’anno <strong>{format(estimate.available)}</strong></p>}
            {estimate.available !== null && missingCosts && <p className="agisciNetNotice">Prima di {missingCosts}. Completa le voci nei dati del calcolo.</p>}
            {pendingGs && <p className="agisciNetNotice">Per stimare i contributi, conferma l’altro imponibile in Gestione Separata.</p>}
            {estimate.revenue === null && <p>Inserisci il fatturato previsto per iniziare.</p>}
            {!estimate.validDeduction && <p className="agisciNetNotice">La quota deducibile deve rientrare nel totale delle spese.</p>}
          </section>
          <fieldset className="agisciNetCosts" disabled={saving}>
            <legend>Quali spese prevedi in un anno?</legend>
            <div className="agisciIncomeGrid">
              {expenseFields.map(([key, label]) => <React.Fragment key={key}>{field(key, `${label} (€)`)}</React.Fragment>)}
            </div>
            <p>Totale spese annue <strong>{format(expenses)}</strong></p>
          </fieldset>
          <fieldset className="agisciNetTaxes" disabled={saving}>
            <legend>Dati per affinare il calcolo</legend>
            <details className="imagineVisionRecall">
              <summary>Spese deducibili, altri redditi e contributi</summary>
              <p>Per la base IRPEF, la stima considera deducibili tutte le spese inserite. Se hai già verificato la quota deducibile, indicala qui.</p>
              <div className="agisciIncomeGrid">
                {field('deductible', 'Spese annue deducibili (€)', expenses)}
                {field('otherIncome', 'Altri redditi imponibili annui (€)')}
                <label className="imagineWishesField">
                  <strong className="imagineWishesLabel">Contributi previdenziali</strong>
                  <select value={values.pension ?? ''} onChange={(event) => change('pension', event.target.value)}>
                    <option value="">Stima da completare</option>
                    <option value="gs-full">INPS Gestione Separata · 26,07%</option>
                    <option value="gs-reduced">INPS Gestione Separata · 24% con altra copertura obbligatoria o pensione</option>
                    <option value="artisan">INPS Artigiani · contribuzione standard</option>
                    <option value="merchant">INPS Commercianti · contribuzione standard</option>
                    <option value="manual">Inserisci un importo annuo</option>
                  </select>
                </label>
                {values.pension === 'manual' && field('ordinaryContributions', 'Contributi annui stimati (€)')}
                {usingGs && (
                  <>
                    <AmountChoice name="otherGsMode" label="Altro imponibile in Gestione Separata"
                      choices={otherGsChoices} mode={otherGsMode} onChange={change} />
                    {otherGsMode === 'amount' && field('otherGsBase', 'Altro imponibile annuo in Gestione Separata (€)')}
                  </>
                )}
                {['artisan', 'merchant'].includes(values.pension) && (
                  <label className="imagineWishesField">
                    <strong className="imagineWishesLabel">Anzianità contributiva al 31 dicembre 1995</strong>
                    <select value={values.pensionHistory ?? 'post-1995'} onChange={(event) => change('pensionHistory', event.target.value)}>
                      <option value="post-1995">Senza anzianità</option><option value="pre-1996">Con anzianità</option>
                    </select>
                  </label>
                )}
                <AmountChoice name="localTaxMode" label="Addizionali regionali e comunali"
                  choices={addizionaliChoices} mode={localTaxMode} onChange={change} />
                {localTaxMode === 'amount' && field('localTax', 'Addizionali regionali e comunali annue (€)')}
              </div>
              <p>Indica eventuali altri redditi imponibili, come quello del lavoro dipendente, per collocare il nuovo guadagno negli scaglioni giusti.</p>
              <p className="agisciSourceLinks">
                <a href="https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2026/02/Circolare_15153/Allegati/16573_Circolare-numero-8-del-03-02-2026.pdf#page=9" target="_blank" rel="noreferrer">Gestione Separata 2026</a>
                <a href="https://www.inps.it/it/it/inps-comunica/notizie/dettaglio-news-page.news.2026.02.gestioni-artigiani-e-commercianti-i-contributi-per-il-2026.html" target="_blank" rel="noreferrer">Artigiani e commercianti 2026</a>
              </p>
            </details>
          </fieldset>
          <OrdinaryBreakdown lines={lines} expenses={expenses} estimate={estimate} />
          <p className="agisciNetNotes agisciOrdinaryNotes">Valori 2026 per un’attività individuale soggetta a IRPEF. La stima usa l’IRPEF lorda, prima delle detrazioni, e divide il risultato annuale per 12.</p>
          <div className="imagineWishesActions agisciNetActions">
            <button type="submit" disabled={!dirty || saving || !estimate.validDeduction}>{saving ? 'Salvataggio…' : 'Salva l’ipotesi'}</button>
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
