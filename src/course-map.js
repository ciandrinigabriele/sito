export const courseRoot = '/area-clienti/'
const respira = `${courseRoot}respira/`
const immagina = `${courseRoot}immagina/`
const agisci = `${courseRoot}agisci/`
export const generalRecapPath = `${agisci}il-tuo-percorso/`
const trackNames = ['dipendente', 'indipendente']

const has = (value) => typeof value === 'string' ? Boolean(value.trim()) : Array.isArray(value)
  ? value.some(has) : value && typeof value === 'object' ? Object.values(value).some(has) : value === true || typeof value === 'number'

export function trackForJourney(journey, path = '') {
  const { workTrack, ...answers } = journey?.agisci ?? {}
  if (trackNames.includes(workTrack)) return workTrack
  const saved = trackNames.filter((track) => ['roadEndpointsByTrack', 'timelineStepsByTrack', 'agendaByTrack', 'actionPlanByTrack', 'reviewsByTrack', 'balanceByTrack', 'milestonesByTrack']
    .some((key) => has(answers[key]?.[track])) || (track === 'dipendente' && has(answers.employeePreparation)))
  const pathTrack = trackNames.find((track) => path.startsWith(`${agisci}${track}/`))
  if (!answers.baseSituation && answers.startingRoute === 'ready') return pathTrack || (saved.length === 1 ? saved[0] : null)
  return null
}

export function migrateCourseJourney(journey, hint = '') {
  const original = journey?.agisci ?? {}
  const baseSituation = original.baseSituation ?? ({ ready: 'stabile', bridge: 'senza-base' })[original.startingRoute]
  const workTrack = trackForJourney(journey, hint)
  return { ...journey, agisci: { ...original, ...(baseSituation && { baseSituation }), ...(workTrack && { workTrack }) } }
}

const isBridge = (journey) => journey.agisci?.startingRoute === 'bridge'
const hasBridge = (journey) => isBridge(journey) || Boolean(journey.agisci?.bridgeJob?.foundOn)
const ready = (journey) => journey.agisci?.startingRoute === 'ready'
const timeReady = (journey) => ready(journey) && (has(journey.agisci?.capacity?.hoursPerWeek) || Boolean(journey.agisci?.workTrack))
const returning = (journey) => ready(journey) && Boolean(journey.agisci?.bridgeJob?.foundOn) && !journey.agisci?.bridgeConfirmedOn
const afterReturn = (journey) => ready(journey) && !returning(journey)
const row = (environment, id, suffix, label, nextLabel, options = {}) => ({
  id, path: `${courseRoot}${environment}/${suffix ? `${suffix}/` : ''}`, environment, label, nextLabel,
  isAvailable: () => true, ...options,
})

const respiraPages = [
  row('respira', 'respira-intro', '', 'Respira', 'Entra in Respira', { reading: true }),
  row('respira', 'il-passato', 'il-passato', 'Facciamo il punto sul passato', 'Vai al passato', { keys: ['pastReflection'] }),
  row('respira', 'performance', 'performance', 'La performance', 'Vai alla performance', { keys: ['performanceInterferences'] }),
  row('respira', 'gestire-lo-stato', 'come-si-gestisce-uno-stato', 'Come si gestisce uno stato', 'Vai a come si gestisce uno stato', { keys: ['statePracticeTarget', 'statePracticeRecall'] }),
  row('respira', 'cambia-cio-che-pensi', 'cambia-cio-che-pensi', 'Cambia ciò che pensi', 'Vai a «Cambia ciò che pensi»', { keys: ['thoughtExercise'] }),
  row('respira', 'pratica', 'pratica', 'Metti in pratica', 'Metti in pratica', { keys: ['practice'] }),
]

const imaginePages = [
  row('immagina', 'immagina-intro', '', 'Prima di immaginare', 'Entra in Immagina', { key: 'intro', reading: true }),
  row('immagina', 'tre-desideri', 'i-tre-desideri', 'I tre desideri della lampada', 'Vai ai tre desideri', { key: 'wishes', keys: ['wishes'] }),
  row('immagina', 'lavoro-possibile', 'il-lavoro-possibile', 'Il lavoro possibile', 'Vai alle possibilità di lavoro', { key: 'work', keys: ['workOptions'] }),
  row('immagina', 'i-tuoi-valori', 'i-tuoi-valori', 'I tuoi valori', 'Vai ai tuoi valori', { key: 'values', keys: ['valuesCheck', 'valuesSkipped', 'valuesMust', 'valuesRefuse'] }),
  row('immagina', 'obiettivo', 'il-lavoro-che-desidero', 'Dal lavoro che desideri al tuo obiettivo', 'Vai al tuo obiettivo', { key: 'vision', keys: ['workVision', 'workResult', 'workMeasure', 'workDeadline', 'goal'] }),
  row('immagina', 'cerchio-del-controllo', 'cerchio-del-controllo', 'Il cerchio del controllo', 'Verifica il tuo obiettivo', { key: 'goalControl', keys: ['workGoalDirect', 'workGoalInfluence', 'workGoalOutside', 'workGoalControllable'] }),
  row('immagina', 'nuovo-ruolo', 'il-nuovo-ruolo', 'Chi vuoi essere in questo nuovo ruolo?', 'Immagina il tuo nuovo ruolo', { key: 'identity', keys: ['workScene', 'workBehaviors', 'workSkillsInUse', 'workAlignment', 'workProfessionalIdentity', 'workContribution'] }),
  row('immagina', 'impatto', 'impatto-sulla-tua-vita', 'Che impatto avrebbe sulla tua vita?', 'Vai all’impatto sulla tua vita', { key: 'impact', keys: ['workImpact', 'workProtect', 'workLoss'] }),
  row('immagina', 'legami', 'chi-o-che-cosa-ti-tiene-legato', 'Che cosa ti trattiene?', 'Esplora che cosa ti trattiene', { key: 'tethers', keys: ['workTether', 'workTetherProtects', 'workTetherStep'] }),
  row('immagina', 'risorse', 'le-risorse-necessarie', 'Quali risorse ti servono?', 'Vai alle risorse', { key: 'resources', keys: ['workResourcesHave', 'workResourcesNeed'] }),
]

const agisciPages = [
  row('agisci', 'agisci-intro', '', 'È il momento di agire', 'Entra in Agisci', { phase: 'A', reading: true }),
  row('agisci', 'la-tua-base', 'la-tua-base', 'La tua base', 'Vai alla tua base', { phase: 'A', keys: ['startingRoute'] }),
  row('agisci', 'lavoro-ponte', 'lavoro-ponte', 'Il tuo lavoro ponte', 'Vai al lavoro ponte', { phase: 'B', isAvailable: hasBridge, keys: ['bridgeSearch', 'bridgePlan'] }),
  row('agisci', 'settimana-ponte', 'lavoro-ponte/settimana', 'La settimana di ricerca', 'Vai alla settimana di ricerca', { phase: 'B', isAvailable: hasBridge, keys: ['agendaByTrack.ponte', 'reviewsByTrack.ponte'] }),
  row('agisci', 'riprendi', 'riprendi', 'Riprendi il tuo percorso', 'Riprendi il tuo obiettivo', { phase: 'B', keys: ['bridgeConfirmedOn'], isAvailable: (journey) => Boolean(journey.agisci?.bridgeJob?.foundOn) }),
  row('agisci', 'tempo-e-margine', 'tempo-e-margine', 'Il tuo tempo e il tuo margine', 'Vai a tempo e margine', { phase: 'C', isAvailable: afterReturn, keys: ['capacity'] }),
  row('agisci', 'scelta-strada', 'scegli-il-tuo-percorso', 'Come vuoi lavorare?', 'Scegli come vuoi lavorare', { phase: 'D', isAvailable: (journey) => afterReturn(journey) && timeReady(journey), keys: ['workTrack'] }),
  ...trackNames.flatMap((track) => {
    const industry = track === 'indipendente'
    const available = (journey) => afterReturn(journey) && timeReady(journey) && journey.agisci?.workTrack === track
    const branch = (id, suffix, label, nextLabel, options = {}) => row('agisci', `${id}-${track}`, `${track}/${suffix}`, label, nextLabel, { phase: 'E', track, isAvailable: available, ...options })
    return [
      ...(industry ? [
        branch('conti', 'facciamo-due-conti', 'Facciamo due conti', 'Vai ai conti', { reading: true, step: 'income-choice' }),
        branch('forfettario', 'quanto-ti-resta', 'Conti in regime forfettario', 'Apri il forfettario', { choice: 'forfettario', keys: ['serviceEstimate'], step: 'prep' }),
        branch('ordinario', 'regime-ordinario', 'Conti in regime ordinario', 'Apri l’ordinario', { choice: 'ordinario', keys: ['ordinaryEstimate'], step: 'ordinary' }),
      ] : [branch('preparazione', 'preparati-e-proponiti', 'Scegli dove vuoi portare il tuo lavoro', 'Vai alla preparazione', { keys: ['employeePreparationV2', 'employeePreparation'], step: 'prep' })]),
      branch('timeline', 'partenza-e-arrivo', 'La tua timeline', 'Vai alla timeline', { keys: ['timelineStepsByTrack', 'roadEndpointsByTrack'], step: 'road' }),
      branch('piano', 'piano-d-azione', 'Il tuo piano d’azione', 'Vai al piano d’azione', { keys: ['actionPlanByTrack'], step: 'plan' }),
      branch('verifica', 'verifica-settimanale', 'Verifica la tua settimana', 'Vai alla verifica settimanale', { keys: ['reviewsByTrack'], step: 'review' }),
      branch('bilancio', 'dove-sei-arrivato', 'A che punto sei?', 'Vai al bilancio', { keys: ['balanceByTrack'], step: 'balance' }),
      branch('riepilogo', 'il-tuo-percorso', 'Il tuo percorso, fin qui', 'Apri il riepilogo stampabile', { phase: 'F', reading: true, step: 'recap' }),
    ]
  }),
  row('agisci', 'riepilogo', 'il-tuo-percorso', 'Il tuo percorso, fin qui', 'Apri il riepilogo stampabile', { phase: 'F', reading: true, isAvailable: (journey) => !afterReturn(journey) || !journey.agisci?.workTrack }),
]

export const courseMap = [...respiraPages, ...imaginePages, ...agisciPages]
export const coursePage = (id) => courseMap.find((page) => page.id === id)

const aliases = {
  [`${immagina}il-risultato/`]: `${immagina}il-lavoro-che-desidero/`,
  [`${immagina}allineamento-con-i-valori/`]: `${immagina}il-nuovo-ruolo/`,
  [`${immagina}cio-che-dipende-da-te/`]: `${immagina}le-risorse-necessarie/`,
  [`${respira}cerchio-del-controllo/`]: `${immagina}cerchio-del-controllo/`,
  ...Object.fromEntries(trackNames.flatMap((track) => [
    [`${agisci}${track}/`, `${agisci}la-tua-base/`],
    [`${agisci}${track}/il-bivio/`, `${agisci}la-tua-base/`],
    [`${agisci}${track}/lavoro-ponte/`, `${agisci}lavoro-ponte/`],
  ])),
}

export function courseSequence(input) {
  const journey = migrateCourseJourney(input)
  const chosen = journey.agisci?.incomeMode
  return courseMap.filter((page) => page.isAvailable(journey) && (!page.choice || page.choice === chosen))
}

export function coursePagePath(oldPath, input) {
  if (!oldPath) return oldPath
  const full = `${oldPath.replace(/\/+$/, '')}/`
  const canonical = aliases[full] ?? full
  if (canonical !== full || !input || !canonical.startsWith(agisci)) return canonical
  const journey = migrateCourseJourney(input, canonical)
  if (canonical === generalRecapPath) return afterReturn(journey) && journey.agisci?.workTrack ? coursePage(`riepilogo-${journey.agisci.workTrack}`).path : canonical
  const page = courseMap.find(({ path }) => path === canonical)
  if (page?.isAvailable(journey)) return canonical
  if (page?.step === 'recap') return generalRecapPath
  if (isBridge(journey)) return coursePage('lavoro-ponte').path
  if (returning(journey)) return coursePage('riprendi').path
  if (!ready(journey)) return coursePage('la-tua-base').path
  if (!timeReady(journey) || canonical === coursePage('lavoro-ponte').path || canonical === coursePage('settimana-ponte').path) return coursePage('tempo-e-margine').path
  return coursePage('scelta-strada').path
}

function adjacent(journey, id, offset) {
  const pages = courseSequence(journey)
  const index = pages.findIndex((page) => page.id === id)
  if (index >= 0) return pages[index + offset] ?? null
  if (coursePage(id)?.choice) return coursePage(offset < 0 ? 'conti-indipendente' : 'timeline-indipendente')
  return null
}

export const previousPage = (journey, id) => adjacent(journey, id, -1)
export const nextPage = (journey, id) => adjacent(journey, id, 1)

export function pageStatus(journey, page) {
  const visited = journey.progress?.visited?.includes(page.id)
  if (page.reading) return visited ? 'completed' : 'todo'
  const scope = journey[page.environment] || {}
  const answered = page.keys?.some((key) => {
    const fields = key.split('.')
    const value = fields.reduce((item, field) => item?.[field], scope)
    return has(page.track && key.endsWith('ByTrack') ? value?.[page.track] : value)
  })
  if (answered) return 'completed'
  return visited ? 'doing' : 'todo'
}

export function bridgeWeek(agisci, today) {
  const date = agisci.bridgeStartedOn || Object.keys(agisci.reviewsByTrack?.ponte || {}).sort()[0]
  if (!date) return 1
  return Math.max(1, Math.floor((Date.parse(today) - Date.parse(date)) / 604800000) + 1 || 1)
}

export function valueComparison(imagine, compass) {
  const values = compass?.values?.slice(0, 3) || []
  const options = (imagine.workOptions || []).flatMap((label, index) => has(label) ? [{ label, index }] : [])
  const scores = options.map((option) => {
    const choices = values.map(({ label }) => ({ si: 1, forse: 0, no: -1 })[imagine.valuesCheck?.[option.index]?.[label]])
    return { ...option, score: choices.every(Number.isFinite) ? choices.reduce((sum, choice) => sum + choice, 0) : null }
  })
  const complete = values.length && scores.length && scores.every(({ score }) => score !== null)
  const best = complete ? scores.filter(({ score }) => score === Math.max(...scores.map((item) => item.score))) : []
  return { values, options, best }
}

export function capacityOverages(agenda, hours) {
  if (hours === '' || hours == null || !Number.isFinite(Number(hours))) return []
  const totals = new Map()
  for (const { date, minutes, doneOn } of Object.values(agenda || {})) {
    if (doneOn || !date || !minutes) continue
    const monday = new Date(`${date}T00:00:00Z`)
    if (!Number.isFinite(monday.getTime())) continue
    monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7)
    const key = monday.toISOString().slice(0, 10)
    totals.set(key, (totals.get(key) || 0) + Number(minutes))
  }
  const limit = Number(hours) * 60
  return [...totals].filter(([, minutes]) => minutes > limit + Math.max(15, limit * .1)).sort().map(([date, minutes]) => ({ date, minutes }))
}
