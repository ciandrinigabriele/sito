import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bridgeWeek, capacityOverages, courseMap, coursePage, coursePagePath, courseSequence, migrateCourseJourney, nextPage, pageStatus, previousPage, trackForJourney, valueComparison } from '../src/course-map.js'
import { courseMedia, courseMediaFile } from '../src/course-media.js'
import { serveCourseVideo } from '../api/client-video.js'

const journey = (agisci, rest = {}) => ({ respira: {}, immagina: {}, progress: {}, agisci, ...rest })
const stable = (workTrack, extra = {}) => journey({ baseSituation: 'stabile', startingRoute: 'ready', capacity: { hoursPerWeek: 3 }, workTrack, ...extra })
const ids = (data) => courseSequence(data).map(({ id }) => id)
const phases = (data) => ids(data).slice(ids(data).indexOf('agisci-intro'))

test('base e tempo precedono la scelta e la preparazione del dipendente precede la timeline', () => {
  assert.deepEqual(phases(stable('dipendente')), ['agisci-intro','la-tua-base','tempo-e-margine','scelta-strada','preparazione-dipendente','timeline-dipendente','piano-dipendente','verifica-dipendente','bilancio-dipendente','riepilogo-dipendente'])
})

test('il ramo indipendente segue la simulazione scelta oppure salta ai passi operativi', () => {
  assert.deepEqual(phases(stable('indipendente', { incomeMode: 'ordinario' })), ['agisci-intro','la-tua-base','tempo-e-margine','scelta-strada','conti-indipendente','ordinario-indipendente','timeline-indipendente','piano-indipendente','verifica-indipendente','bilancio-indipendente','riepilogo-indipendente'])
  assert.equal(nextPage(stable('indipendente',{ incomeMode: 'salta' }), 'conti-indipendente').id, 'timeline-indipendente')
  assert.equal(previousPage(stable('indipendente'), 'forfettario-indipendente').id, 'conti-indipendente')
})

test('il percorso con ponte conserva la ricerca, mostra il rientro e riprende dopo la conferma', () => {
  const search = journey({ startingRoute: 'bridge', baseSituation: 'senza-base', bridgeSearch: { sectors: 'Restauro' } })
  assert.deepEqual(phases(search), ['agisci-intro','la-tua-base','lavoro-ponte','settimana-ponte','riepilogo'])
  const found = journey({ ...search.agisci, startingRoute: 'ready', baseSituation: 'stabile', bridgeJob: { foundOn: '2026-12-14' } })
  assert.equal(coursePagePath(coursePage('timeline-indipendente').path, found), coursePage('riprendi').path)
  assert.ok(!ids(found).includes('tempo-e-margine'))
  const returned = journey({ ...found.agisci, bridgeConfirmedOn: '2026-12-14' })
  assert.equal(nextPage(returned, 'riprendi').id, 'tempo-e-margine')
  assert.equal(returned.agisci.bridgeSearch.sectors, 'Restauro')
})

test('la base a termine offre la ricerca e una verifica del margine senza cancellare la data', () => {
  const short = journey({ baseSituation: 'a-scadenza', baseMonths: 2, startingRoute: 'bridge' })
  assert.equal(nextPage(short, 'la-tua-base').id, 'lavoro-ponte')
  const longer = journey({ baseSituation: 'a-scadenza', baseMonths: 5, startingRoute: 'ready', baseReviewDate: '2027-01-14' })
  assert.equal(nextPage(longer, 'la-tua-base').id, 'tempo-e-margine')
  assert.equal(migrateCourseJourney(longer).agisci.baseReviewDate, '2027-01-14')
})

test('la migrazione preserva dati precedenti e usa la strada nota per riprendere', () => {
  const legacy = journey({ startingRoute: 'bridge', bridgeSearch: { today: 'Cerco due realtà' }, coursePlan: ['Primo passo'], agendaByTrack: { dipendente: { a: { action: 'Primo incontro' } } } })
  const result = migrateCourseJourney(legacy)
  assert.equal(result.agisci.baseSituation, 'senza-base')
  for (const [key, value] of Object.entries(legacy.agisci)) assert.deepEqual(result.agisci[key], value)
  assert.equal(trackForJourney(journey({ startingRoute: 'ready' }), '/area-clienti/agisci/indipendente/partenza-e-arrivo/'), 'indipendente')
  assert.equal(coursePagePath('/area-clienti/agisci/dipendente/lavoro-ponte/'), coursePage('lavoro-ponte').path)
})

test('nessun ciclo e tutti gli indirizzi storici raggiungono una pagina', () => {
  assert.equal(new Set(courseMap.map(({ id }) => id)).size, courseMap.length)
  assert.equal(new Set(courseMap.map(({ path }) => path)).size, courseMap.length)
  for (const data of [stable('dipendente'), stable('indipendente'), journey({ startingRoute: 'bridge' }), journey({ startingRoute: 'ready', baseSituation: 'a-scadenza' }), journey({})]) {
    const sequence = courseSequence(data)
    for (const [index, page] of sequence.entries()) {
      assert.equal(previousPage(data, page.id)?.id, sequence[index - 1]?.id)
      assert.equal(nextPage(data, page.id)?.id, sequence[index + 1]?.id)
    }
  }
  for (const [path, id] of [
    ['immagina/il-risultato/', 'obiettivo'], ['immagina/allineamento-con-i-valori/', 'nuovo-ruolo'],
    ['immagina/cio-che-dipende-da-te/', 'risorse'], ['respira/cerchio-del-controllo/', 'cerchio-del-controllo'],
    ...['dipendente', 'indipendente'].flatMap((track) => [[`agisci/${track}/`, 'la-tua-base'], [`agisci/${track}/il-bivio/`, 'la-tua-base'], [`agisci/${track}/lavoro-ponte/`, 'lavoro-ponte']]),
  ]) assert.equal(coursePagePath(`/area-clienti/${path}`), coursePage(id).path)
})

test('avanzamento, numero della settimana e scadenze rispettano i dati realmente salvati', () => {
  const data = stable('dipendente', { employeePreparation: [''], agendaByTrack: { dipendente: { a: { action: 'Telefonata' } } } })
  assert.equal(pageStatus(data, coursePage('preparazione-dipendente')), 'todo')
  assert.equal(pageStatus({ ...data, progress: { visited: ['respira-intro'] } }, coursePage('respira-intro')), 'completed')
  assert.equal(bridgeWeek({ bridgeStartedOn: '2026-12-01' }, '2026-12-14'), 2)
  assert.deepEqual(capacityOverages({ a: { date: '2026-12-15', minutes: 90 }, b: { date: '2026-12-16', minutes: 90 }, c: { date: '2026-12-16', minutes: 100, doneOn: '2026-12-16' } }, 2), [{ date: '2026-12-14', minutes: 180 }])
})

test('le possibilità restano nelle loro posizioni e il confronto non dichiara un vincitore con risposte mancanti', () => {
  const compass = { values: [{ label: 'Tempo' }, { label: 'Autonomia' }] }
  const workOptions = ['', 'Restauro', 'Ricerca']
  const valuesCheck = { 1: { Tempo: 'si', Autonomia: 'si' }, 2: { Tempo: 'no', Autonomia: 'forse' } }
  assert.equal(valueComparison({ workOptions, valuesCheck }, compass).best[0].index, 1)
  assert.equal(valueComparison({ workOptions, valuesCheck: { 1: valuesCheck[1] } }, compass).best.length, 0)
})

test('una voce audio per pagina, tre video, nessun percorso arbitrario', () => {
  assert.equal(Object.keys(courseMedia).length, courseMap.length)
  assert.equal(new Set(Object.values(courseMedia).map(({ audio }) => audio)).size, courseMap.length)
  assert.equal(Object.values(courseMedia).filter(({ video }) => video).length, 3)
  assert.equal(courseMediaFile('audio','il-passato'), 'ria/respira-02-il-passato.mp3')
  assert.equal(courseMediaFile('video','../respira-intro'), null)
  assert.equal(courseMediaFile('video','lavoro-ponte'), null)
})

async function sampleVideo({ track = 'respira-intro', exists = true, available = false, access = { ria: true }, captions = false } = {}) {
  const reply = { code: 200, json(data) { this.data = data }, status(code) { this.code = code; return this }, setHeader() {} }
  const calls = []
  await serveCourseVideo({ method: 'GET', query: { track, tipo: captions ? 'sottotitoli' : '', disponibile: available ? '1' : '' }, headers: { authorization: 'Bearer fixture' } }, reply, {
    env: { SUPABASE_URL: 'http://127.0.0.1', SUPABASE_SECRET_KEY: 'test-fixture', STRIPE_COURSE_CHECKOUT_ENABLED: 'true' },
    readCustomer: async () => ({ access }),
    makeClient: () => ({ auth: { getUser: async () => ({ data: { user: { id: 'fixture' } } }) },
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { is_active: true } }) }) }) }),
      storage: { from: (bucket) => ({
        info: async (file) => { calls.push(['info', bucket, file]); return { data: exists ? { size: 23 } : null } },
        createSignedUrl: async (file, ttl) => { calls.push(['sign', bucket, file, ttl]); return { data: exists ? { signedUrl: 'http://127.0.0.1/video-fixture' } : null } },
      }) },
    }),
  })
  return { reply, calls }
}

test('il video privato richiede RIA e distingue disponibilità da firma a 3600 secondi', async () => {
  assert.equal((await sampleVideo({ track: '../respira-intro' })).reply.code, 404)
  assert.equal((await sampleVideo({ access: { bussola: true } })).reply.code, 403)
  assert.equal((await sampleVideo({ available: true, exists: false })).reply.code, 404)
  assert.deepEqual((await sampleVideo({ available: true })).calls, [['info','client-video','ria/respira-intro.mp4']])
  const captions = await sampleVideo({ captions: true })
  assert.deepEqual(captions.calls, [['sign','client-video','ria/respira-intro.vtt',3600]])
  assert.equal(captions.reply.data.expiresIn, 3600)
})
