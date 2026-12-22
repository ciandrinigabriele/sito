import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { allValuePairs, comparisonResult, compassPairKey, reorderValues, similarValuePairs } from './compass-logic.js'

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function ValueRanking({ values, onOrder, announce }) {
  const list = useRef(null)
  const rows = useRef(new Map())
  const interaction = useRef(null)
  const positions = useRef(null)
  const focusAfterMove = useRef(null)
  const [preview, setPreview] = useState(null)
  const [held, setHeld] = useState(null)
  const savedOrder = values.map(({ id }) => id)
  const order = preview ?? savedOrder
  const byId = new Map(values.map((value) => [value.id, value]))

  function recordPositions() {
    positions.current = reducedMotion() ? null : new Map([...rows.current].map(([id, row]) => [id, row.getBoundingClientRect().top]))
  }

  useLayoutEffect(() => {
    const previous = positions.current
    positions.current = null
    if (previous) {
      for (const [id, row] of rows.current) {
        const offset = (previous.get(id) ?? row.getBoundingClientRect().top) - row.getBoundingClientRect().top
        if (offset && id !== held) row.animate([{ translate: `0 ${offset}px` }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' })
      }
    }
    if (focusAfterMove.current) {
      const row = rows.current.get(focusAfterMove.current)
      focusAfterMove.current = null
      row?.focus({ preventScroll: true })
      row?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    }
  })

  useEffect(() => {
    const element = list.current
    function preventDragScroll(event) {
      if (interaction.current?.type === 'pointer' && interaction.current.active && event.cancelable) event.preventDefault()
    }
    element.addEventListener('touchmove', preventDragScroll, { passive: false })
    return () => {
      element.removeEventListener('touchmove', preventDragScroll)
      clearTimeout(interaction.current?.timer)
      cancelAnimationFrame(interaction.current?.frame)
    }
  }, [])

  function announcePosition(id, next) {
    announce(`${byId.get(id).label} al posto ${next.indexOf(id) + 1} di ${next.length} dopo lo spostamento.`)
  }

  function saveOrder(id, next) {
    onOrder(next)
    announcePosition(id, next)
    if (!reducedMotion()) {
      requestAnimationFrame(() => {
        const row = rows.current.get(id)
        if (row) row.animate([{ backgroundColor: '#cbff45' }, { backgroundColor: getComputedStyle(row).backgroundColor }],
          { duration: 360, easing: 'ease-out' })
      })
    }
  }

  function moveByButton(id, offset) {
    const from = order.indexOf(id)
    const next = reorderValues(order, from, from + offset)
    if (next === order) return
    recordPositions()
    focusAfterMove.current = id
    saveOrder(id, next)
  }

  function moveHeld(to) {
    const active = interaction.current
    const from = active.order.indexOf(active.id)
    const next = reorderValues(active.order, from, to)
    if (next === active.order) return
    recordPositions()
    active.order = next
    if (active.type === 'keyboard') {
      focusAfterMove.current = active.id
      announcePosition(active.id, next)
    }
    setPreview(next)
  }

  function finish(cancel = false, restoreFocus = true) {
    const active = interaction.current
    if (!active) return
    interaction.current = null
    clearTimeout(active.timer)
    cancelAnimationFrame(active.frame)
    if (active.pointer != null && list.current.hasPointerCapture(active.pointer)) list.current.releasePointerCapture(active.pointer)
    if (!active.active) return
    recordPositions()
    setHeld(null)
    setPreview(null)
    if (active.type === 'keyboard' && restoreFocus) focusAfterMove.current = active.id
    if (cancel) announce(`Spostamento annullato. ${byId.get(active.id).label} torna al posto ${savedOrder.indexOf(active.id) + 1}.`)
    else if (active.order.some((id, index) => id !== savedOrder[index])) saveOrder(active.id, active.order)
    else announce(`${byId.get(active.id).label} al posto ${savedOrder.indexOf(active.id) + 1} di ${savedOrder.length}.`)
  }

  function keyMove(event, id) {
    if (event.target !== event.currentTarget || event.repeat && event.key === ' ') return
    const active = interaction.current
    if (event.key === ' ' && !active) {
      event.preventDefault()
      interaction.current = { id, order, type: 'keyboard', active: true }
      setHeld(id)
      announce(`Hai preso ${byId.get(id).label}. Usa le frecce per spostare la scheda.`)
    } else if (active?.type === 'keyboard' && active.id === id) {
      switch (event.key) {
        case 'Escape': event.preventDefault(); finish(true); break
        case ' ':
        case 'Enter': event.preventDefault(); finish(); break
        case 'ArrowUp':
        case 'ArrowDown':
          event.preventDefault()
          moveHeld(active.order.indexOf(id) + (event.key === 'ArrowUp' ? -1 : 1))
          break
        case 'Tab': finish(true, false); break
      }
    }
  }

  function hoverPosition(y) {
    const active = interaction.current
    const top = list.current.getBoundingClientRect().top
    const target = active.order.filter((id) => {
      if (id === active.id) return false
      const row = rows.current.get(id)
      return y > top + row.offsetTop + row.offsetHeight / 2
    }).length
    moveHeld(target)
  }

  function trackEdge() {
    const active = interaction.current
    if (!active?.active || active.type !== 'pointer') return
    const area = list.current.getBoundingClientRect()
    const edge = 56
    const speed = active.y < edge && area.top < 0 ? -9 : active.y > innerHeight - edge && area.bottom > innerHeight ? 9 : 0
    if (speed) {
      window.scrollBy({ top: speed, behavior: 'instant' })
      hoverPosition(active.y)
    }
    active.frame = requestAnimationFrame(trackEdge)
  }

  function pointerStart(event, id) {
    if (event.button !== 0 || !event.isPrimary || interaction.current || event.target.closest('button')) return
    const session = { id, order, type: 'pointer', pointer: event.pointerId, x: event.clientX, y: event.clientY }
    interaction.current = session
    const start = () => {
      if (interaction.current !== session) return
      list.current.setPointerCapture(session.pointer)
      session.active = true
      setHeld(id)
      trackEdge()
    }
    if (event.pointerType === 'touch' && !event.target.closest('.pvGrip')) session.timer = setTimeout(start, 250)
    else start()
  }

  function pointerMove(event) {
    const active = interaction.current
    if (!active || active.pointer !== event.pointerId) return
    if (!active.active) {
      if (Math.hypot(active.x - event.clientX, active.y - event.clientY) > 8) finish(true)
      return
    }
    active.y = event.clientY
    hoverPosition(event.clientY)
  }

  return <>
    {!!order.length && <p className="pvTopRankLabel">I tuoi primi tre valori</p>}
    <ol className="pvRanking" ref={list} aria-label="Ordine dei tuoi valori"
      onPointerMove={pointerMove}
      onPointerUp={(event) => { if (interaction.current?.pointer === event.pointerId) finish() }}
      onPointerCancel={(event) => { if (interaction.current?.pointer === event.pointerId) finish(true) }}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget && interaction.current?.pointer === event.pointerId) finish(true)
      }}>
      {order.map((id, index) => {
        const { label, origins } = byId.get(id)
        const name = `${label}, posto ${index + 1} di ${order.length}`
        return <li key={id} tabIndex={0} aria-label={name} aria-describedby="pv-rank-keys"
          ref={(row) => { if (row) rows.current.set(id, row); else rows.current.delete(id) }}
          data-top={index < 3 || undefined} data-held={held === id || undefined}
          onKeyDown={(event) => keyMove(event, id)}
          onBlur={() => {
            const active = interaction.current
            if (active?.type !== 'keyboard' || active.id !== id) return
            requestAnimationFrame(() => {
              if (interaction.current === active && document.activeElement !== rows.current.get(id)) finish(true, false)
            })
          }}
          onPointerDown={(event) => pointerStart(event, id)}>
          <span className="pvRankNumber" aria-hidden="true">{index + 1}</span>
          <div className="pvRankName"><strong>{label}</strong><small className="pvOrigins">Nato da: {[...new Set(origins)].join(', ')}</small></div>
          <div className="pvRankControls">
            <button type="button" disabled={index === 0 || Boolean(held)} aria-label={`Sposta ${label} su`} onClick={() => moveByButton(id, -1)}>↑</button>
            <button type="button" disabled={index === order.length - 1 || Boolean(held)} aria-label={`Sposta ${label} giù`} onClick={() => moveByButton(id, 1)}>↓</button>
            <span className="pvGrip" aria-hidden="true">⠿</span>
          </div>
        </li>
      })}
    </ol>
    <p className="pvVisuallyHidden" id="pv-rank-keys">Premi Spazio per prendere la scheda. Spostala con le frecce, lasciala con Spazio o Invio, oppure annulla con Esc.</p>
  </>
}

function ValueComparisons({ values, choices, result, change, apply, announce }) {
  const box = useRef(null)
  const summary = useRef(null)
  const heading = useRef(null)
  const advance = useRef(null)
  const focusOnStep = useRef(false)
  const [review, setReview] = useState(null)
  const [picked, setPicked] = useState(null)
  const byId = new Map(values.map(({ id, label }) => [id, label]))
  const pairs = allValuePairs([...byId.keys()])
  const firstMissing = pairs.findIndex(([a, b]) => !Object.hasOwn(result.choices, compassPairKey(a, b)))
  const index = picked?.index ?? review ?? firstMissing
  const current = pairs[index]
  const key = current && compassPairKey(...current)
  const newValue = result.completed > 0 && result.missing === values.length - 1
    && values.some(({ id }) => pairs.filter((pair) => pair.includes(id)).every(([a, b]) => !Object.hasOwn(result.choices, compassPairKey(a, b))))

  useEffect(() => () => clearTimeout(advance.current), [])
  useLayoutEffect(() => {
    if (focusOnStep.current && box.current.open && !picked) heading.current?.focus({ preventScroll: true })
    focusOnStep.current = false
  }, [index, picked])

  function pick(id) {
    if (picked) return
    change((old) => ({ ...old, comparisons: { ...old.comparisons, [key]: id } }))
    announce(`Hai scelto ${byId.get(id)}.`)
    const next = () => { focusOnStep.current = true; setPicked(null); setReview(null) }
    if (reducedMotion()) next()
    else {
      setPicked({ id, index })
      advance.current = setTimeout(next, 180)
    }
  }

  function close() {
    box.current.open = false
    setReview(null)
    summary.current.focus()
  }

  function reset() {
    if (!window.confirm('Vuoi cancellare le scelte dei confronti e rifarli? Il tuo ordine resta salvato.')) return
    clearTimeout(advance.current)
    focusOnStep.current = true
    setReview(null)
    setPicked(null)
    change((old) => ({ ...old, comparisons: {} }))
    announce('Confronti azzerati. Puoi ricominciare.')
  }

  if (!pairs.length) return null
  return <details className="pvValue pvCompare" ref={box} onToggle={(event) => { if (!event.currentTarget.open) setReview(null) }}>
    <summary ref={summary}>Ti aiuto a confrontarli? Ti mostro i valori a due a due (facoltativo)</summary>
    {newValue && <p>Hai un valore nuovo: ti mancano {result.missing} confronti.</p>}
    {current ? <>
      <p className="pvCompareCount">Confronto {index + 1} di {pairs.length}</p>
      <progress aria-label="Confronti completati" value={result.completed} max={pairs.length} />
      <h3 ref={heading} tabIndex={-1}>Tra questi due, quale è più importante per te?</h3>
      <div className="pvCompareChoices">
        {current.map((id) => <button key={id} type="button" aria-disabled={Boolean(picked)} data-picked={picked?.id === id || undefined}
          aria-pressed={(picked?.id ?? result.choices[key]) === id} onClick={() => pick(id)}>
          {byId.get(id)}{picked?.id === id && <span aria-hidden="true">✓</span>}
        </button>)}
      </div>
    </> : <>
      <h3 ref={heading} tabIndex={-1}>Ecco l’ordine che nasce dalle tue scelte</h3>
      <ol className="pvCompareResult">{result.order.map((id) => {
        const count = result.points[id]
        const opportunities = values.length - 1
        return <li key={id}>
          <strong>{byId.get(id)}</strong>
          <span>{count === 1 ? 'Scelto 1 volta' : `Scelto ${count} volte`} su {opportunities}</span>
          <progress aria-hidden="true" value={count} max={opportunities} />
        </li>
      })}</ol>
      {!!result.circularGroups.length && <p>Questi valori per te pesano quasi allo stesso modo. È normale: mettili tu in ordine nella lista. <strong>{result.circularGroups.map((group) => group.map((id) => byId.get(id)).join(', ')).join(' · ')}</strong></p>}
      <div className="pvButtons">
        <button type="button" onClick={() => { apply(result.order); close() }}>Usa questo ordine</button>
        <button type="button" onClick={close}>Tengo il mio ordine</button>
      </div>
    </>}
    <div className="pvButtons">
      <button type="button" disabled={index === 0 || Boolean(picked)} onClick={() => {
        focusOnStep.current = true
        setReview((index < 0 ? pairs.length : index) - 1)
      }}>Torna al confronto precedente</button>
      {current && <button type="button" onClick={close}>Chiudi, continuo da solo</button>}
    </div>
    <button className="pvCompareReset" type="button" disabled={!Object.keys(choices).length || Boolean(picked)} onClick={reset}>Rifai i confronti</button>
  </details>
}

export function OrderValues({ values, draft, change }) {
  const [message, setMessage] = useState('')
  const choices = draft.comparisons ?? {}
  const result = comparisonResult(values, choices)
  const orderChanged = values.length > 1 && !result.missing && values.some(({ id }, index) => id !== result.order[index])
  const onOrder = (order) => change((old) => ({ ...old, order }))
  const similar = similarValuePairs(values, draft.similarSeen)[0]
  const markSeen = (old, [a, b]) => [...(old.similarSeen ?? []), compassPairKey(a.id, b.id)]
  function keepBoth() {
    change((old) => ({ ...old, similarSeen: markSeen(old, similar) }))
    setMessage('Va bene: restano due valori.')
  }
  function setAside(value) {
    change((old) => ({ ...old, order: [...values.map(({ id }) => id).filter((id) => id !== value.id), value.id], similarSeen: markSeen(old, similar) }))
    setMessage(`${value.label} è in fondo alla lista. Puoi riportarlo su quando vuoi.`)
  }

  return <div className="pvOrder">
    <section className="pvRankGuide" aria-labelledby="pv-rank-guide">
      <h2 id="pv-rank-guide">Ora hai la tua lista</h2>
      <ol>
        <li>Prendi un valore alla volta.</li>
        <li>Confrontalo con ciascuno degli altri e chiediti: tra questi due, quale è più importante per me?</li>
        <li>Sposta le schede finché l’ordine ti sembra vero.</li>
      </ol>
      <p>Non c’è un ordine giusto. C’è quello che è vero per te oggi.</p>
    </section>
    <ValueRanking values={values} onOrder={onOrder} announce={setMessage} />
    <p className="pvVisuallyHidden" role="status" aria-live="polite" aria-atomic="true">{message}</p>
    {similar && <section className="pvValue pvSimilar" aria-labelledby="pv-similar-title">
      <h3 id="pv-similar-title">«{similar[0].label}» e «{similar[1].label}» si somigliano</h3>
      <p>Per te sono due cose diverse? Se sono quasi la stessa cosa, puoi mettere da parte uno dei due: resta in fondo alla lista e lo puoi riportare su quando vuoi.</p>
      <div className="pvButtons">
        <button type="button" onClick={keepBoth}>Sì, restano due</button>
        {similar.map((value) => <button key={value.id} type="button" onClick={() => setAside(value)}>Metto da parte «{value.label}»</button>)}
      </div>
    </section>}
    <ValueComparisons values={values} choices={choices} result={result} change={change} announce={setMessage}
      apply={(order) => { onOrder(order); setMessage('Ordine dei confronti applicato alla lista.') }} />
    {!!values.length && <p><strong>Questo ordine rappresenta quello che vuoi proteggere nelle tue scelte?</strong></p>}
    {orderChanged && <p className="pvOrderNote">Hai cambiato l’ordine dopo i confronti: va benissimo, conta quello che senti tu.</p>}
  </div>
}
