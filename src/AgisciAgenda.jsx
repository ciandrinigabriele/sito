import React, { useEffect, useRef, useState } from 'react'

const dateLabel = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'UTC' })
const emptyAgenda = {}

export function localDateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function currentWeek() {
  const now = new Date()
  const monday = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()))
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7)
  return monday.toISOString().slice(0, 10)
}

export function agendaForTrack(data, track) {
  return data.agendaByTrack?.[track.slug] ?? emptyAgenda
}

export function actionPlanForTrack(data, track) {
  const saved = data.actionPlanByTrack?.[track.slug]
  if (!Array.isArray(saved)) return saved ?? {}

  const [first, within24h, notes, fallback] = saved
  const firstIdeas = [first, within24h].filter((value) => typeof value === 'string').map((value) => value.trim()).filter(Boolean)
  const firstStep = [...new Set(firstIdeas)].join('\n')
  return { firstStep, notes, fallback }
}

export function orderedAgenda(agenda) {
  return Object.values(agenda).sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
}

export function agendaWhen({ date, time, minutes }) {
  return `${dateLabel.format(new Date(date))} · ${time} · ${minutes} min`
}

function ScheduleFields({ entry, onChange }) {
  return (
    <div className="agisciAgendaFields">
      <label className="imagineWishesField">
        <strong className="imagineWishesLabel">Giorno</strong>
        <input type="date" required value={entry.date} onChange={(event) => onChange('date', event.target.value)} />
      </label>
      <label className="imagineWishesField">
        <strong className="imagineWishesLabel">Ora</strong>
        <input type="time" required value={entry.time} onChange={(event) => onChange('time', event.target.value)} />
      </label>
      <label className="imagineWishesField">
        <strong className="imagineWishesLabel">Durata in minuti</strong>
        <input type="number" min="1" max="1440" step="1" required value={entry.minutes}
          onChange={(event) => onChange('minutes', event.target.value)} />
      </label>
    </div>
  )
}

export function AgendaEditor({ step, entry, saving, onSave, onCancel }) {
  const heading = useRef(null)
  const [draft, setDraft] = useState(() => ({
    date: entry?.date ?? localDateKey(),
    time: entry?.time ?? '',
    minutes: entry?.minutes ?? 30,
  }))

  useEffect(() => { heading.current?.focus() }, [])

  return (
    <form className="imagineWishesForm agisciAgendaEditor" onSubmit={(event) => {
      event.preventDefault()
      if (!saving) onSave({ ...draft, id: step.id, action: step.action?.trim() || step.name?.trim(), doneOn: '' })
    }} aria-labelledby="agisci-agenda-editor">
      <h2 id="agisci-agenda-editor" ref={heading} tabIndex={-1}>Metti in agenda l’azione</h2>
      <p className="agisciAgendaAction">{step.action?.trim() || step.name?.trim()}</p>
      {step.due && <p>Scadenza della timeline · {dateLabel.format(new Date(step.due))}</p>}
      <fieldset disabled={saving} className="agisciAgendaEditorFields" aria-label="Quando farai questa azione">
        <ScheduleFields entry={draft} onChange={(key, value) => setDraft((old) => ({ ...old, [key]: value }))} />
        <div className="imagineWishesActions">
          <button type="submit">{saving ? 'Salvataggio…' : 'Salva in agenda'}</button>
          <button type="button" className="agisciAgendaSecondary" onClick={onCancel}>Annulla</button>
        </div>
      </fieldset>
    </form>
  )
}

export function AgendaList({ agenda, roadPath, firstId }) {
  const entries = orderedAgenda(agenda)
  return (
    <section className="agisciAgendaPanel" aria-labelledby="agisci-agenda-title">
      <h2 id="agisci-agenda-title">La tua agenda</h2>
      {entries.length ? (
        <ul className="agisciAgendaList">
          {entries.map((entry) => (
            <li key={entry.id}>
              <span className="agisciAgendaWhen">{agendaWhen(entry)}</span>
              <strong className="agisciAgendaAction">{entry.action}</strong>
              {entry.id === firstId && <span className="agisciAgendaDone">Prima azione</span>}
              {entry.doneOn && <span className="agisciAgendaDone">Completata</span>}
            </li>
          ))}
        </ul>
      ) : <p>Scegli «Pianifica questa azione» nella timeline per ritrovarla qui con giorno, ora e durata.</p>}
      <a className="imagineWorkBack" href={roadPath}>Vai alla timeline</a>
    </section>
  )
}

export function AgendaReview({ entries, draft, today, onChange }) {
  return (
    <section className="agisciAgendaPanel" aria-labelledby="agisci-agenda-review">
      <h2 id="agisci-agenda-review">Le azioni che avevi in agenda</h2>
      {entries.length ? (
        <ul className="agisciAgendaList">
          {entries.map((entry) => {
            const change = draft[entry.id]
            const status = change?.status ?? (entry.doneOn ? 'done' : 'planned')
            return (
              <li key={entry.id}>
                <span className="agisciAgendaWhen">{agendaWhen(entry)}</span>
                <strong className="agisciAgendaAction">{entry.action}</strong>
                <div className="imagineWishesField">
                  <label className="imagineWishesLabel" htmlFor={`agenda-status-${entry.id}`}>Stato dell’azione</label>
                  <select id={`agenda-status-${entry.id}`} value={status} onChange={(event) => {
                    const value = event.target.value
                    onChange(entry.id, { entry, status: value, doneOn: value === 'done' ? entry.doneOn || today : '' })
                  }}>
                    <option value="planned">In programma</option>
                    <option value="done">Fatta</option>
                    <option value="reschedule">Da riprogrammare</option>
                  </select>
                </div>
                {status === 'reschedule' && (
                  <ScheduleFields entry={change.entry} onChange={(key, value) => onChange(entry.id, {
                    ...change, entry: { ...change.entry, [key]: value },
                  })} />
                )}
              </li>
            )
          })}
        </ul>
      ) : <p>Qui ritroverai le azioni di questa settimana e quelle delle settimane precedenti ancora da fare.</p>}
    </section>
  )
}
