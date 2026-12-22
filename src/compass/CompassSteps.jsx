import React, { useRef, useState } from 'react'
import { conditionFields, valueContexts, valueSuggestions } from './compass-data.js'
import { editValueChain } from './compass-logic.js'
import { CompassGapChart, CompassRose, downloadCompassPng } from './CompassChart.jsx'
export { OrderValues } from './CompassOrdering.jsx'

export function ImportantThings({ entries, onEntry }) {
  return <>
    <p className="pvPrompt">Per esempio: la famiglia, il mio lavoro, la casa, la palestra, gli amici, i soldi, il tempo libero.</p>
    <p role="status">{entries.filter(({ source }) => source.trim()).length} di 7</p>
    {entries.map((entry, index) => <label key={index}>Cosa importante {index + 1}
      <input maxLength={80} value={entry.source} onChange={(event) => onEntry(index, { ...entry, source: event.target.value })} />
    </label>)}
  </>
}

export function ValueChains({ entries, onEntry }) {
  const active = useRef(null)
  const fields = useRef(new Map())
  const usable = entries.map((entry, index) => ({ entry, index })).filter(({ entry }) => entry.source.trim())
  function chooseSuggestion(suggestion) {
    const target = active.current || (usable[0] && { index: usable[0].index, level: 0 })
    if (!target) return
    onEntry(target.index, editValueChain(entries[target.index], target.level, suggestion))
    fields.current.get(`${target.index}-${target.level}`)?.focus()
  }
  return <>
    <div className="pvPrompt"><p><strong>Valori-mezzo.</strong> Le cose a cui dai importanza per quello che ti permettono di vivere. Una casa, per esempio, può darti sicurezza.</p>
      <p><strong>Valori-fine.</strong> Quello che conta per te di per sé, come sicurezza, libertà o serenità.</p></div>
    {usable.map(({ entry, index }) => {
      const chain = entry.chain?.length ? entry.chain.slice(0, 3) : [entry.value]
      return <fieldset className="pvValue" key={index}><legend>{entry.source}</legend>
        {chain.map((answer, level) => <label key={level}>{level ? `E «${chain[level - 1]?.trim() || 'quello che hai scritto'}» che cosa ti dà?` : `Che cosa ti dà «${entry.source}»?`}
          <input ref={(node) => fields.current.set(`${index}-${level}`, node)} maxLength={80} value={answer || ''}
            onFocus={() => { active.current = { index, level } }} onChange={(event) => onEntry(index, editValueChain(entry, level, event.target.value))} />
        </label>)}
        {chain.length < 3 && chain.at(-1)?.trim() && <button type="button" onClick={() => {
          onEntry(index, editValueChain(entry, chain.length, ''))
          requestAnimationFrame(() => fields.current.get(`${index}-${chain.length}`)?.focus())
        }}>Vai più a fondo</button>}
        {!!entry.value && <p className="pvChain">{[entry.source, ...chain.filter((answer) => answer?.trim())].join(' → ')}</p>}
      </fieldset>
    })}
    {!!usable.length && <details className="pvValue"><summary>Ti serve uno spunto?</summary><div className="pvButtons">
      {valueSuggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => chooseSuggestion(suggestion)}>{suggestion}</button>)}
    </div></details>}
  </>
}

function Answer({ label, value, onChange, maxLength = 500 }) {
  return <label>{label}<textarea rows="2" maxLength={maxLength} value={value || ''} onChange={(event) => onChange(event.target.value)} /></label>
}

function PriorityValues({ values, children }) {
  return <>{values.slice(0, 3).map((value) => <section className="pvValue" key={value.id}><h2>{value.label}</h2>{children(value)}</section>)}
    {values.length > 3 && <details className="pvValue"><summary>Vuoi lavorare anche sugli altri valori? (facoltativo)</summary>{values.slice(3).map((value) => <section className="pvValue" key={value.id}><h2>{value.label}</h2>{children(value)}</section>)}</details>}
  </>
}

export function ValueCriteria({ values, getDetails, onDetail }) {
  return <>
    <p className="pvPrompt">Per la libertà: «Posso decidere come organizzare il mio pomeriggio». Per la sicurezza: «So quanto guadagnerò nei prossimi sei mesi».</p>
    <PriorityValues values={values}>{(value) => <>
      {getDetails(value).signal && <p>Nota precedente: {getDetails(value).signal}</p>}
      {valueContexts.map(([context]) => {
        const [first, ...rest] = getDetails(value)[context] || []
        const where = context === 'life' ? 'nella tua vita personale' : 'nel tuo lavoro'
        return <Answer key={context} label={`Che cosa deve accadere perché tu senta di vivere «${value.label}» ${where}?`} value={first?.event}
          onChange={(event) => onDetail(value.id, context, [{ ...first, event }, ...rest])} />
      })}
    </>}</PriorityValues>
  </>
}

function ScoreScale({ name, legend, value, onChange, low, high }) {
  return <fieldset className="pvScaleField"><legend>{legend}</legend>
    <div className="pvScale">{Array.from({ length: 11 }, (_, number) => <label key={number}>
      <input type="radio" name={name} value={number} checked={String(value ?? '') === String(number)} onChange={(event) => onChange(event.target.value)} />
      <span>{number}</span>
    </label>)}</div>
    <div className="pvScaleLimits"><span>{low}</span><span>{high}</span></div>
  </fieldset>
}

export function ValuePresence({ values, getDetails, onDetail }) {
  return values.map((value) => {
    const detail = getDetails(value)
    const criterion = detail.work?.[0]?.event || detail.life?.[0]?.event
    return <div className="pvValue" key={value.id}><h3>{value.label}</h3>
      {criterion && <p><strong>Il tuo criterio.</strong> {criterion}</p>}
      <ScoreScale name={`importanza-${value.id}`} legend={`Quanto è importante per te «${value.label}»?`} value={detail.importance} onChange={(answer) => onDetail(value.id, 'importance', answer)} low="0 · per niente" high="10 · moltissimo" />
      <ScoreScale name={`presenza-${value.id}`} legend={`Quanto spazio ha oggi «${value.label}» nella tua vita?`} value={detail.presence} onChange={(answer) => onDetail(value.id, 'presence', answer)} low="0 · nessuno spazio" high="10 · tutto lo spazio che desideri" />
    </div>
  })
}

function GapReading({ gaps }) {
  const topGap = gaps.filter(({ gap }) => gap >= 4).sort((a, b) => b.gap - a.gap || a.rank - b.rank)[0]
  if (topGap) return <p>Per te «{topGap.label}» vale {topGap.importance.toLocaleString('it-IT')} su 10, ma oggi ha {topGap.presence} su 10 di spazio. Potrebbe essere qui una parte di quello che senti nel lavoro.</p>
  const known = gaps.filter(({ presence }) => presence !== null)
  if (!known.length) return <p>Indica lo spazio che hanno i tuoi valori per vedere il confronto.</p>
  if (known.length < gaps.length) return <p>Il confronto riguarda i valori per cui hai indicato lo spazio di oggi.</p>
  return <p>I valori che contano di più per te hanno già uno spazio buono. La Bussola ti aiuterà a proteggerli nelle prossime scelte.</p>
}

export function ValueGaps({ gaps, draft, onField }) {
  return <><CompassGapChart gaps={gaps} /><GapReading gaps={gaps} />
    <Answer label="Che cosa ti colpisce guardando questo grafico?" value={draft.gapReflection} onChange={(answer) => onField('gapReflection', answer)} />
  </>
}

const workAlignment = new Map([
  ['si', 'Sì'],
  ['in-parte', 'In parte'],
  ['no', 'No'],
])

export function WorkingValues({ values, getDetails, onDetail, draft, onField }) {
  return <>
    <p className="pvPrompt">Se oggi non lavori, pensa al tuo ultimo lavoro o a come passi le tue giornate.</p>
    <PriorityValues values={values}>{(value) => {
      const detail = getDetails(value)
      return <>{detail.work?.[0]?.event && <p><strong>Il tuo criterio nel lavoro.</strong> {detail.work[0].event}</p>}
        <fieldset className="pvWorkFit">
          <legend>Il tuo lavoro di oggi rispecchia «{value.label}»?</legend>
          <div className="pvScale pvWorkOptions">{[...workAlignment].map(([key, label]) => <label key={key}>
            <input type="radio" name={`lavoro-attuale-${value.id}`} value={key} checked={detail.currentAlignment === key}
              onChange={() => onDetail(value.id, 'currentAlignment', key)} />
            <span>{label}</span>
          </label>)}</div>
        </fieldset>
        <Answer label={`Quando riesci a vivere «${value.label}» nel tuo lavoro?`} value={detail.currentFit}
          onChange={(answer) => onDetail(value.id, 'currentFit', answer)} />
        <Answer label={`In quali situazioni «${value.label}» trova poco spazio o entra in contrasto con quello che ti viene chiesto?`}
          value={detail.currentFriction} onChange={(answer) => onDetail(value.id, 'currentFriction', answer)} />
      </>
    }}</PriorityValues>
    {!!values.length && <Answer label="Se senti un contrasto, quale pesa di più sulla tua voglia di cambiare lavoro?"
      value={draft.currentWorkReflection} onChange={(answer) => onField('currentWorkReflection', answer)} />}
  </>
}

function TopValues({ values, getDetails }) {
  return <ol className="pvTopValues">{values.slice(0, 3).map((value) => {
    const detail = getDetails(value)
    const criterion = detail.work?.[0]?.event || detail.life?.[0]?.event
    return <li key={value.id}><strong>{value.label}</strong>{criterion && <p>Lo riconosco quando… {criterion}</p>}</li>
  })}</ol>
}

export function FutureWork({ values, getDetails, draft, onField }) {
  return <>
    {!!values.length && <section className="pvValue">
      <h2>I tuoi primi tre valori</h2>
      <TopValues values={values} getDetails={getDetails} />
    </section>}
    <div className="pvPrompt pvFutureExamples">
      <p><strong>Se al primo posto per me c’è il tempo.</strong> Potrei cercare un lavoro con orari prevedibili o flessibili, che mi lasci tempo per stare con le persone a cui tengo e per fare ciò che mi piace.</p>
      <p><strong>Se per me conta la salute.</strong> Potrei cercare un lavoro con ritmi sostenibili e orari che mi permettano di riposare, muovermi e prendermi cura di me.</p>
    </div>
    <p>Se il nome del lavoro ancora ti sfugge, descrivi che cosa ti piacerebbe fare e in quale ambiente.</p>
    <Answer label="Quale lavoro rispecchierebbe meglio i tuoi valori?" value={draft.futureRole}
      onChange={(answer) => onField('futureRole', answer)} maxLength={700} />
  </>
}

export function CompassFinal({ values, gaps, getDetails, draft, onField }) {
  const artwork = useRef(null)
  const [imageStatus, setImageStatus] = useState('')
  const savedConditions = conditionFields.filter(([key]) => draft.conditions?.[key]?.trim())
  return <div className="pvFinal">
    <CompassRose gaps={gaps} futureRole={draft.futureRole} artworkRef={artwork} />
    {draft.futureRole?.trim() && <p><strong>Possibilità professionale.</strong> {draft.futureRole}</p>}
    {!!values.length && <section><h2>I tuoi primi tre valori</h2><TopValues values={values} getDetails={getDetails} /></section>}
    <section><h2>Dove ti manca spazio</h2><CompassGapChart gaps={gaps} /><GapReading gaps={gaps} />
      {draft.gapReflection?.trim() && <p className="pvSavedAnswer">{draft.gapReflection}</p>}
    </section>
    {draft.currentWorkReflection?.trim() && <section><h2>Che cosa pesa nel lavoro di oggi</h2>
      <p className="pvSavedAnswer">{draft.currentWorkReflection}</p>
    </section>}
    {!!savedConditions.length && <section><h2>Le tue condizioni</h2><dl className="pvConditions">{savedConditions.map(([key, title]) => <div key={key}>
      <dt>{title}</dt><dd className="pvSavedAnswer">{draft.conditions[key]}</dd></div>)}</dl></section>}
    {!!values.length && <aside className="pvPrompt"><strong>La domanda da portare con te</strong><p>Prima di dire sì a un’opportunità, chiediti: rispetta {new Intl.ListFormat('it').format(values.slice(0, 3).map(({ label }) => label))}?</p></aside>}
    <div className="pvReflection"><Answer label="Quale valore vuoi vivere di più, e da che cosa ti accorgerai che gli stai dando più spazio?" value={draft.reflection} onChange={(answer) => onField('reflection', answer)} maxLength={1000} />
      {draft.reflection?.trim() && <div className="pvReflectionPrint"><h2>Il valore a cui voglio dare più spazio</h2><p>{draft.reflection}</p></div>}
    </div>
    {!!values.length && <section><h2>Il riepilogo completo</h2><ol className="pvSummary">{values.map((value) => {
      const detail = getDetails(value)
      const currentMatch = workAlignment.get(detail.currentAlignment)
      return <li key={value.id}><div className="pvSummaryHeader"><h3>{value.label}</h3><p>Importanza · {detail.importance === '' ? '—' : detail.importance ?? '—'}/10 · Spazio nella mia vita oggi · {detail.presence === '' ? '—' : detail.presence ?? '—'}/10</p></div>
        {valueContexts.map(([key, title]) => {
          const items = (detail[key] || []).filter((item) => item?.event?.trim() || item?.feeling?.trim())
          return !!items.length && <section key={key}><h4>{title}</h4><ol>{items.map(({ event, feeling }, index) => <li key={index}>{event}{feeling?.trim() && <><br /><strong>Cosa provo.</strong> {feeling}</>}</li>)}</ol></section>
        })}
        {currentMatch && <p><strong>Il lavoro di oggi rispecchia questo valore?</strong> {currentMatch}</p>}
        {[['Lavoro di oggi', 'currentFit', 'currentFriction', 'Dove lo vivo', 'Dove fa fatica a trovare spazio'], ['Il lavoro che immagini', 'futureFit', 'futureCheck', 'Cosa so o cerco', 'Da verificare']].map(([title, first, second, firstLabel, secondLabel]) => (detail[first]?.trim() || detail[second]?.trim()) && <section key={title}>
          <h4>{title}</h4>{[[first, firstLabel], [second, secondLabel]].map(([key, label]) => detail[key]?.trim() && <p className="pvSavedAnswer" key={key}><strong>{label}.</strong> {detail[key]}</p>)}
        </section>)}
        {detail.signal?.trim() && <p className="pvSavedAnswer"><strong>Nota precedente.</strong> {detail.signal}</p>}
      </li>
    })}</ol></section>}
    <div className="pvButtons pvNoPrint"><button type="button" onClick={() => window.print()}>Stampa o salva in PDF</button>
      <button type="button" disabled={!values.length} onClick={async () => {
        setImageStatus('Preparo l’immagine…')
        try { await downloadCompassPng(artwork.current); setImageStatus('Immagine pronta.') }
        catch { setImageStatus('Scaricamento interrotto. Riprova.') }
      }}>Scarica l’immagine della tua Bussola</button><span role="status">{imageStatus}</span></div>
  </div>
}
