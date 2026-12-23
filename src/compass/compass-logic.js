import { compassSteps, legacyStepIds, welcomeStepId } from './compass-data.js'

export const compassStepIds = compassSteps.map(({ id }) => id)
export const normalize = (value = '') => String(value ?? '').trim().normalize('NFC').toLocaleLowerCase('it')
const text = (value) => typeof value === 'string' ? value : ''
const retiredSteps = new Map([
  ['stesso-valore', 'ordine'],
  ['condizioni', 'bussola'],
])

function activeCompassStep(id) {
  const step = retiredSteps.get(id) ?? id
  return step === welcomeStepId || compassStepIds.includes(step) ? step : undefined
}

export function migrateCompassDraft(draft) {
  const saved = draft && typeof draft === 'object' ? draft : {}
  const step = Number.isInteger(saved.step) ? saved.step : 0
  const untouched = !saved.stepId && step === 0 && !saved.entries?.some((entry) => text(entry?.source).trim())
  const stepId = activeCompassStep(saved.stepId) ?? (untouched ? welcomeStepId : activeCompassStep(legacyStepIds[step]) ?? 'importanti')
  const earlier = saved.stepId ? [] : [...new Set(legacyStepIds.slice(0, Math.max(0, step)))].filter((id) => id !== stepId)
  return {
    ...saved, step, stepId,
    entries: Array.from({ length: Math.max(7, saved.entries?.length || 0) }, (_, index) => {
      const entry = saved.entries?.[index]
      return { ...entry, source: text(entry?.source), value: text(entry?.value) }
    }),
    order: Array.isArray(saved.order) ? saved.order : [],
    details: saved.details ?? {},
    visitedSteps: Array.isArray(saved.visitedSteps) ? saved.visitedSteps : [...earlier, stepId],
    completedSteps: Array.isArray(saved.completedSteps) ? saved.completedSteps : earlier,
  }
}

export function editValueChain(entry, level, value) {
  const chain = Array.isArray(entry.chain) ? [...entry.chain] : [entry.value]
  chain[level] = value
  return { ...entry, chain, value: chain.findLast((item) => text(item).trim())?.trim() || '' }
}

function resolveMerge(id, merges, available) {
  const visited = new Set([id])
  let current = id
  while (Object.hasOwn(merges, current) && available.has(merges[current])) {
    current = merges[current]
    if (visited.has(current)) return id
    visited.add(current)
  }
  return current
}

export function rankedCompass(draft) {
  const raw = new Map()
  for (const { source, value } of draft.entries || []) {
    if (!text(source).trim() || !text(value).trim()) continue
    const id = normalize(value)
    const item = raw.get(id) || { label: value.trim(), origins: [] }
    item.origins.push(source.trim())
    raw.set(id, item)
  }
  const merges = draft.merges || {}
  const canonical = new Map([...raw.keys()].map((id) => [id, resolveMerge(id, merges, raw)]))
  const groups = new Map()
  for (const [id, item] of raw) {
    const target = canonical.get(id)
    const group = groups.get(target) || { id: target, label: raw.get(target).label, members: [], origins: [], points: 0 }
    group.members.push(id)
    group.origins.push(...item.origins)
    group.points += item.origins.length
    groups.set(target, group)
  }
  const defaults = [...groups.values()]
  if ([...groups.values()].some(({ members }) => members.length > 1)) defaults.sort((a, b) => b.points - a.points)
  const ordered = [...new Set([...(draft.order || []).map((id) => canonical.get(id)).filter(Boolean), ...defaults.map(({ id }) => id)])]
  return ordered.map((id) => groups.get(id))
}

export function detailsForValue(details, { id, members }) {
  const result = { ...Object.getOwnPropertyDescriptor(details || {}, id)?.value }
  for (const member of members.filter((value) => value !== id)) {
    const other = Object.getOwnPropertyDescriptor(details || {}, member)?.value || {}
    for (const [key, value] of Object.entries(other)) {
      if (key === 'life' || key === 'work') {
        const items = [...(result[key] || []), ...(value || [])]
        result[key] = [...new Map(items.map((item) => [JSON.stringify(item), item])).values()]
      } else if (result[key] == null || result[key] === '') result[key] = value
    }
  }
  return result
}

export function compassPairKey(a, b) { return JSON.stringify([a, b].sort()) }

const disjoint = (a, b) => !a || a.every((id) => !b.includes(id))

export function allValuePairs(ids) {
  const sorted = [...new Set(ids)].sort()
  const pairs = sorted.flatMap((id, index) => sorted.slice(index + 1).map((other) => [id, other]))

  function uninterrupted(remaining, last) {
    if (!remaining.length) return []
    const candidates = remaining.filter((pair) => disjoint(last, pair))
    const degree = (pair) => remaining.filter((other) => disjoint(pair, other)).length
    candidates.sort((a, b) => degree(a) - degree(b))
    for (const pair of candidates) {
      const rest = uninterrupted(remaining.filter((other) => other !== pair), pair)
      if (rest) return [pair, ...rest]
    }
    return null
  }

  // With five to seven values a complete sequence can avoid adjacent repeats.
  const schedule = sorted.length >= 5 && sorted.length <= 7 ? uninterrupted(pairs, null) : null
  const sides = new Map()
  let previous
  return Array.from({ length: pairs.length }, (_, index) => {
    const free = schedule ? index : pairs.findIndex((pair) => disjoint(previous, pair))
    const [a, b] = schedule ? schedule[free] : pairs.splice(Math.max(0, free), 1)[0]
    const preferred = Number(sides.get(a) === 0) + Number(sides.get(b) === 1)
    const reversed = Number(sides.get(b) === 0) + Number(sides.get(a) === 1)
    previous = reversed < preferred || (preferred === reversed && index % 2) ? [b, a] : [a, b]
    previous.forEach((id, side) => sides.set(id, side))
    return previous
  })
}

export function comparisonResult(values, comparisons = {}) {
  const ids = values.map((value) => typeof value === 'string' ? value : value.id)
  const canonical = new Map(values.flatMap((value) => typeof value === 'string'
    ? [[value, value]]
    : [[value.id, value.id], ...(value.members || []).map((member) => [member, value.id])]))
  const inherited = new Map()
  const decisions = new Map()

  for (const [key, winner] of Object.entries(comparisons || {})) {
    let pair
    try { pair = JSON.parse(key) } catch { continue }
    if (!Array.isArray(pair) || pair.length !== 2 || !pair.includes(winner)) continue
    const [a, b] = pair.map((id) => canonical.get(id))
    if (!a || !b || a === b) continue
    const canonicalKey = compassPairKey(a, b)
    const chosen = canonical.get(winner)
    if (canonicalKey === key) decisions.set(canonicalKey, chosen)
    else {
      const picks = inherited.get(canonicalKey) ?? new Set()
      picks.add(chosen)
      inherited.set(canonicalKey, picks)
    }
  }
  for (const [key, picks] of inherited) {
    if (!decisions.has(key) && picks.size === 1) decisions.set(key, [...picks][0])
  }

  const wins = new Map(ids.map((id) => [id, 0]))
  for (const winner of decisions.values()) wins.set(winner, wins.get(winner) + 1)
  const scores = [...new Set(wins.values())].sort((a, b) => b - a)
  const beats = (a, b) => decisions.get(compassPairKey(a, b)) === a
  const circularGroups = []
  const order = scores.flatMap((score) => {
    const tied = ids.filter((id) => wins.get(id) === score)
    function reachable(id, seen = new Set()) {
      seen.add(id)
      for (const other of tied) {
        if (!seen.has(other) && beats(id, other)) reachable(other, seen)
      }
      return seen
    }
    const reach = new Map(tied.map((id) => [id, reachable(id)]))
    const groups = []
    for (const id of tied) {
      if (groups.some((group) => group.includes(id))) continue
      const group = tied.filter((other) => reach.get(id).has(other) && reach.get(other).has(id))
      groups.push(group)
      if (group.length > 1) circularGroups.push(group)
    }
    return groups
      .sort(([a], [b]) => Number(reach.get(b).has(a)) - Number(reach.get(a).has(b)))
      .flat()
  })
  return {
    points: Object.fromEntries(wins), order, circularGroups,
    choices: Object.fromEntries(decisions),
    completed: decisions.size, missing: Math.max(0, ids.length * (ids.length - 1) / 2 - decisions.size),
  }
}

const similarStopwords = new Set(['ed', 'del', 'della', 'dello', 'dei', 'delle', 'gli', 'una', 'uno', 'mio', 'mia', 'miei', 'mie', 'per', 'con', 'che', 'non', 'ho', 'sono', 'essere', 'avere', 'fare', 'poter', 'poter'])
function similarWords(label) {
  return new Set(String(label ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('it').split(/[^a-z]+/).filter((word) => word.length > 2 && !similarStopwords.has(word)))
}
// Coppie di valori che si somigliano per le parole usate (non per il significato), salvo quelle già valutate.
export function similarValuePairs(values, seen = []) {
  const done = new Set(seen)
  const words = values.map(({ id, label }) => [id, label, similarWords(label)])
  const pairs = []
  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j < words.length; j++) {
      const [idA, labelA, a] = words[i]
      const [idB, labelB, b] = words[j]
      if (!a.size || !b.size || done.has(compassPairKey(idA, idB))) continue
      const shared = [...a].filter((word) => b.has(word)).length
      if (shared && (shared === a.size || shared === b.size || shared / (a.size + b.size - shared) >= 0.5)) pairs.push([{ id: idA, label: labelA }, { id: idB, label: labelB }])
    }
  }
  return pairs
}

export function reorderValues(order, from, to) {
  if (![from, to].every((index) => Number.isInteger(index) && index >= 0 && index < order.length) || from === to) return order
  const next = [...order]
  next.splice(to, 0, next.splice(from, 1)[0])
  return next
}

export function valueGaps(values, details) {
  return values.map((value, index) => {
    const detail = detailsForValue(details, value)
    const score = (input) => { const number = input === '' || input == null ? NaN : Number(input); return Number.isInteger(number) && number >= 0 && number <= 10 ? number : null }
    const rated = score(detail.importance)
    const importance = rated ?? (values.length < 2 ? 10 : Math.round((10 - (5 * index) / (values.length - 1)) * 10) / 10)
    const presence = score(detail.presence)
    const gap = presence === null ? null : Math.round((importance - presence) * 10) / 10
    return { id: value.id, label: value.label, rank: index + 1, importance, presence, gap }
  })
}

export function summarizeCompass(draft) {
  if (!Array.isArray(draft?.entries) || !Array.isArray(draft?.order)) return { values: [] }
  const ranked = rankedCompass(draft)
  const describe = (items) => Array.isArray(items) ? items.flatMap((item) => [item?.event, item?.feeling]).filter(Boolean).join('\n') : ''
  return {
    futureRole: draft.futureRole, reflection: draft.reflection, conditions: draft.conditions, gapReflection: draft.gapReflection,
    gaps: valueGaps(ranked, draft.details),
    values: ranked.map((value) => {
      const { life, work, presence, currentFit, currentFriction, futureFit, futureCheck } = detailsForValue(draft.details, value)
      return { label: value.label, life: describe(life), work: describe(work), presence, currentFit, currentFriction, futureFit, futureCheck }
    }),
  }
}
