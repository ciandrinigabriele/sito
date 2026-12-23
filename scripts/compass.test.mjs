import assert from 'node:assert/strict'
import { test } from 'node:test'
import { allValuePairs, comparisonResult, compassPairKey, detailsForValue, editValueChain, migrateCompassDraft, normalize, rankedCompass, reorderValues, similarValuePairs, summarizeCompass, valueGaps } from '../src/compass/compass-logic.js'
import { compassPrice, compassSaleDescription, compassSaleHref } from '../src/compass/compass-sales-copy.js'
import { compassSteps } from '../src/compass/compass-data.js'
import { serveClientAudio } from '../api/client-audio.js'

const legacy = {
  step: 7, entries: [{ source: 'Tempi di scelta', value: 'Libertà' }, { source: 'Casa', value: 'Sicurezza' }, { source: 'Orari', value: 'Autonomia' }],
  order: ['libertà', 'sicurezza', 'autonomia'], futureRole: 'Nuovo incarico', reflection: 'Una nota sul futuro',
  details: { libertà: { presence: '3', currentFit: 'Scelgo le priorità', life: [{ event: 'Tempo per me', feeling: 'Calma' }] },
    sicurezza: { presence: '9', futureCheck: 'Verificare il contratto' }, autonomia: { work: [{ event: 'Scelgo come lavorare' }] } },
}

test('migrazione dei nove passaggi senza cancellare dati o chiavi esistenti', () => {
  const targets = ['importanti', 'mezzi-fini', 'ordine', 'criteri', 'spazio', 'lavoro-attuale', 'lavoro-attuale', 'lavoro-immaginato', 'bussola']
  targets.forEach((id, step) => assert.equal(migrateCompassDraft({ ...legacy, step }).stepId, id))
  const copy = migrateCompassDraft(legacy)
  assert.equal(copy.step, 7)
  assert.deepEqual(copy.details, legacy.details)
  assert.deepEqual(copy.entries.slice(0, 3), legacy.entries)
  assert.equal(copy.entries.length, 7)
  assert.equal(migrateCompassDraft({ ...copy, stepId: 'scarto' }).stepId, 'scarto')
  assert.equal(migrateCompassDraft({ step: 50 }).stepId, 'importanti')
  assert.equal(migrateCompassDraft(null).entries.length, 7)
})

test('il passaggio rimosso riprende dall’ordine e il lavoro futuro conserva le risposte storiche', () => {
  const prior = { ...legacy, merges: { autonomia: 'libertà' }, reviewedPairs: [compassPairKey('autonomia', 'libertà')] }
  const order = migrateCompassDraft({ ...prior, stepId: 'stesso-valore' })
  const work = migrateCompassDraft({ ...prior, stepId: 'lavoro-immaginato' })
  assert.equal(order.stepId, 'ordine')
  assert.equal(work.stepId, 'lavoro-immaginato')
  assert.deepEqual(order.merges, prior.merges)
  assert.deepEqual(order.reviewedPairs, prior.reviewedPairs)
  assert.deepEqual(work.details, prior.details)
  assert.equal(work.futureRole, prior.futureRole)
  assert.deepEqual(compassSteps.slice(0, 3).map(({ id }) => id), ['importanti', 'mezzi-fini', 'ordine'])
  assert.deepEqual(compassSteps.slice(-4).map(({ id }) => id), ['lavoro-attuale', 'lavoro-immaginato', 'bussola', 'prossimo-passo'])
})

test('una bozza sulle condizioni si riapre nel riepilogo con le risposte storiche', () => {
  const conditions = { must: 'Orari chiari', refuse: 'Turni senza preavviso' }
  const draft = migrateCompassDraft({ ...legacy, stepId: 'condizioni', conditions })
  assert.equal(draft.stepId, 'bussola')
  assert.deepEqual(draft.conditions, conditions)
  assert.deepEqual(summarizeCompass(draft).conditions, conditions)
  assert.equal(compassSteps.some(({ id }) => id === 'condizioni'), false)
  assert.deepEqual(compassSteps.slice(-2).map(({ id }) => id), ['bussola', 'prossimo-passo'])
})

test('l’ultima risposta non vuota identifica il valore-fine', () => {
  const second = editValueChain({ source: 'Casa', value: 'Protezione' }, 1, ' Sicurezza ')
  const third = editValueChain(second, 2, 'Serenità')
  assert.equal(second.value, 'Sicurezza')
  assert.equal(third.value, 'Serenità')
  assert.equal(editValueChain(third, 2, '').value, 'Sicurezza')
})

test('normalizzazione, chiave simmetrica e riordino', () => {
  assert.equal(normalize('  LIBERTA\u0300  '), 'libertà')
  assert.equal(compassPairKey('uno', 'due'), compassPairKey('due', 'uno'))
  const order = ['a', 'b', 'c']
  assert.deepEqual(reorderValues(order, 2, 0), ['c', 'a', 'b'])
  assert.equal(reorderValues(order, 0, 3), order)
})

test('le unioni sommano le origini e preservano dettagli e ordine del salvataggio', () => {
  const merged = { ...legacy, merges: { autonomia: 'libertà' } }
  const values = rankedCompass(merged)
  assert.deepEqual(values.map(({ id }) => id), ['libertà', 'sicurezza'])
  assert.equal(values[0].points, 2)
  assert.deepEqual(values[0].origins, ['Tempi di scelta', 'Orari'])
  assert.equal(detailsForValue(merged.details, values[0]).work[0].event, 'Scelgo come lavorare')
  assert.equal(merged.details.autonomia.work[0].event, 'Scelgo come lavorare')
  assert.equal(rankedCompass({ ...legacy, merges: { autonomia: 'libertà', libertà: 'autonomia' } }).length, 3)
})

test('la sequenza presenta tutte le coppie una volta, senza ripetizioni consecutive evitabili', () => {
  for (let count = 0; count <= 7; count += 1) {
    const ids = 'abcdefg'.slice(0, count).split('')
    const pairs = allValuePairs(ids)
    const keys = pairs.map(([a, b]) => compassPairKey(a, b))
    assert.equal(pairs.length, count * Math.max(0, count - 1) / 2)
    assert.equal(new Set(keys).size, pairs.length)
    assert.deepEqual(pairs, allValuePairs([...ids].reverse()))
    for (const [index, pair] of pairs.entries()) {
      if (!index || !pair.some((id) => pairs[index - 1].includes(id))) continue
      assert.equal(count < 5, true)
      assert.equal(pairs.slice(index).some((remaining) => remaining.every((id) => !pairs[index - 1].includes(id))), false)
    }
  }
})

test('le scelte coerenti ordinano i valori, senza contare coppie eliminate o risposte invalide', () => {
  const strongest = ['c', 'a', 'd', 'b']
  const choose = (a, b) => [a, b].sort((first, second) => strongest.indexOf(first) - strongest.indexOf(second))[0]
  const choices = Object.fromEntries(allValuePairs(strongest).map(([a, b]) => [compassPairKey(a, b), choose(a, b)]))
  const result = comparisonResult(['a', 'b', 'c', 'd'], { ...choices, '["a","x"]': 'a', '["b","b"]': 'b', nonValida: 'a' })
  assert.deepEqual(result.order, strongest)
  assert.deepEqual(result.points, { a: 2, b: 0, c: 3, d: 1 })
  assert.equal(result.completed, 6)
  assert.equal(result.missing, 0)
  assert.equal(comparisonResult([...strongest, 'e'], choices).missing, 4)
  assert.equal(comparisonResult(['a', 'b'], { '["a","b"]': 'x' }).missing, 1)
})

test('lo scontro diretto scioglie un pareggio a due, il ciclo a tre segue la lista', () => {
  // A e B hanno due punti, C e D uno. A ha vinto contro B.
  const picks = { '["a","b"]': 'a', '["a","c"]': 'c', '["a","d"]': 'a', '["b","c"]': 'b', '["b","d"]': 'b', '["c","d"]': 'd' }
  const tied = comparisonResult(['b', 'a', 'c', 'd'], picks)
  assert.deepEqual(tied.order, ['a', 'b', 'd', 'c'])
  assert.deepEqual(tied.circularGroups, [])
  const cycle = comparisonResult(['c', 'b', 'a'], { '["a","b"]': 'a', '["a","c"]': 'c', '["b","c"]': 'b' })
  assert.deepEqual(cycle.order, ['c', 'b', 'a'])
  assert.deepEqual(cycle.circularGroups, [['c', 'b', 'a']])
})

test('i valori uniti ereditano le scelte concordi e ripropongono quelle in conflitto', () => {
  const values = rankedCompass({ ...legacy, merges: { autonomia: 'libertà' } })
  const direct = compassPairKey('libertà', 'sicurezza')
  const inherited = compassPairKey('autonomia', 'sicurezza')
  const merged = comparisonResult(values, { [inherited]: 'autonomia' })
  assert.equal(merged.completed, 1)
  assert.equal(merged.choices[direct], 'libertà')
  assert.equal(comparisonResult(values, { [inherited]: 'autonomia', [direct]: 'sicurezza' }).choices[direct], 'sicurezza')
  const conflicting = [{ id: 'a', members: ['a', 'c', 'd'] }, { id: 'b', members: ['b'] }]
  assert.equal(comparisonResult(conflicting, { '["b","c"]': 'c', '["b","d"]': 'b' }).missing, 1)
})

test('una Bussola senza confronti riapre nell’ordine già salvato', () => {
  const draft = migrateCompassDraft({ ...legacy, order: ['autonomia', 'libertà', 'sicurezza'] })
  const values = rankedCompass(draft)
  assert.deepEqual(values.map(({ id }) => id), draft.order)
  assert.deepEqual(comparisonResult(values, draft.comparisons).order, draft.order)
  assert.equal(comparisonResult(values, draft.comparisons).completed, 0)
})

test('lo zero è un voto, i valori mancanti restano distinti e gli scarti partono da 10', () => {
  const values = rankedCompass(legacy)
  const gaps = valueGaps(values, { libertà: { presence: '0' }, sicurezza: { presence: '10' } })
  assert.deepEqual(gaps.map(({ importance, presence, gap }) => [importance, presence, gap]), [[10, 0, 10], [7.5, 10, -2.5], [5, null, null]])
  assert.equal(valueGaps(values.slice(0, 1), legacy.details)[0].importance, 10)
})

test('l’importanza indicata dal cliente sostituisce quella calcolata dalla posizione', () => {
  const values = rankedCompass(legacy)
  const gaps = valueGaps(values, { libertà: { importance: '6', presence: '2' }, sicurezza: { importance: '0', presence: '3' }, autonomia: { importance: '' } })
  assert.deepEqual(gaps.map(({ importance, presence, gap }) => [importance, presence, gap]), [[6, 2, 4], [0, 3, -3], [5, null, null]])
})

test('il riepilogo di Immagina mantiene il contratto precedente', () => {
  const result = summarizeCompass({ ...legacy, conditions: { must: 'Orari chiari' }, gapReflection: 'Serve più tempo' })
  assert.equal(result.futureRole, 'Nuovo incarico')
  assert.equal(result.reflection, 'Una nota sul futuro')
  assert.deepEqual(result.values[0], { label: 'Libertà', life: 'Tempo per me\nCalma', work: '', presence: '3', currentFit: 'Scelgo le priorità', currentFriction: undefined, futureFit: undefined, futureCheck: undefined })
  assert.equal(result.values[1].futureCheck, 'Verificare il contratto')
  assert.equal(result.conditions.must, 'Orari chiari')
  assert.equal(result.gapReflection, 'Serve più tempo')
  assert.equal(result.gaps[0].gap, 7)
  assert.deepEqual(summarizeCompass(null), { values: [] })
})

test('prezzo unico per pagina, descrizione, WhatsApp e destinazione Stripe', () => {
  assert.equal(compassPrice.replace(/\s/g, ' '), '47 €')
  assert.ok(compassSaleDescription.includes(compassPrice))
  assert.equal(compassSaleHref(true), '/area-clienti/acquista/?offerta=bussola')
  assert.ok(new URL(compassSaleHref(false)).searchParams.get('text').includes(compassPrice))
})

async function audioFixture(track, { available = true, checkOnly = false, access = { bussola: true }, signedIn = true, active = true } = {}) {
  const calls = []
  const reply = { code: 200, body: null, setHeader(name, value) { calls.push([name, value]) }, status(code) { this.code = code; return this }, json(body) { this.body = body } }
  await serveClientAudio({ method: 'GET', query: { track, disponibile: checkOnly ? '1' : '' }, headers: { authorization: 'Bearer fixture' } }, reply, {
    env: { SUPABASE_URL: 'http://127.0.0.1', SUPABASE_SECRET_KEY: 'test-fixture', STRIPE_COURSE_CHECKOUT_ENABLED: 'true' },
    readCustomer: async () => ({ access }),
    makeClient: () => ({
      auth: { getUser: async () => ({ data: { user: signedIn ? { id: 'fixture' } : null } }) },
      from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: { is_active: active } }) }) }) }),
      storage: { from: (bucket) => ({
        info: async (file) => { calls.push(['info', bucket, file]); return { data: available ? { size: 100 } : null } },
        createSignedUrl: async (file, ttl) => { calls.push(['sign', bucket, file, ttl]); return { data: available ? { signedUrl: 'http://127.0.0.1/audio-finto' } : null } },
      }) },
    }),
  })
  return { ...reply, calls }
}

test('audio Bussola: la verifica di disponibilità non firma, il clic firma per 3600 secondi', async () => {
  const check = await audioFixture('bussola-01', { checkOnly: true })
  assert.deepEqual(check.body, { available: true })
  assert.deepEqual(check.calls, [['Cache-Control', 'no-store'], ['info', 'client-audio', 'bussola/01-che-cosa-conta.mp3']])
  const loaded = await audioFixture('bussola-01', { access: { ria: true } })
  assert.equal(loaded.body.expiresIn, 3600)
  assert.deepEqual(loaded.calls.at(-1), ['sign', 'client-audio', 'bussola/01-che-cosa-conta.mp3', 3600])
  assert.equal((await audioFixture('bussola-02', { available: false, checkOnly: true })).code, 404)
  assert.equal((await audioFixture('bussola-02', { available: false })).code, 404)
})

test('audio: accessi limitati, percorsi arbitrari esclusi e Calma riservata al percorso', async () => {
  assert.equal((await audioFixture('../calma.mp3')).code, 404)
  assert.equal((await audioFixture('bussola-01', { signedIn: false })).code, 401)
  assert.equal((await audioFixture('bussola-01', { active: false })).code, 403)
  assert.equal((await audioFixture('bussola-01', { access: { ria: true, blocked: true } })).code, 403)
  assert.equal((await audioFixture('calma')).code, 403)
  const calma = await audioFixture('calma', { access: { ria: true } })
  assert.deepEqual(calma.calls.at(-1), ['sign', 'client-audio', 'respira/calma.mp3', 3600])
})

test('avviso sui valori che si somigliano per le parole usate', () => {
  const v = (label) => ({ id: normalize(label), label })
  const values = [v('Sicurezza'), v('Sicurezza e un posto mio'), v('Libertà'), v('Amore e appartenenza'), v('Amicizia e leggerezza')]
  const pairs = similarValuePairs(values)
  assert.equal(pairs.length, 1)
  assert.deepEqual(pairs[0].map(({ label }) => label), ['Sicurezza', 'Sicurezza e un posto mio'])
  assert.equal(similarValuePairs(values, [compassPairKey('sicurezza', 'sicurezza e un posto mio')]).length, 0)
  assert.equal(similarValuePairs([v('Serenità e libertà'), v('Stabilità')]).length, 0)
  assert.equal(similarValuePairs([v('Famiglia'), v('La mia famiglia')]).length, 1)
})

test('un cliente nuovo parte dal benvenuto, chi ha già scritto riprende dove era', () => {
  assert.equal(migrateCompassDraft(null).stepId, 'benvenuto')
  assert.equal(migrateCompassDraft({}).stepId, 'benvenuto')
  assert.equal(migrateCompassDraft({ stepId: 'benvenuto' }).stepId, 'benvenuto')
  assert.equal(migrateCompassDraft({ stepId: 'ordine' }).stepId, 'ordine')
  assert.equal(migrateCompassDraft({ step: 0, entries: [{ source: 'la casa' }] }).stepId, 'importanti')
})
