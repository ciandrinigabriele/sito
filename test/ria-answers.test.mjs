import assert from 'node:assert/strict'
import test from 'node:test'
import { balanceFields, saveBalanceFields, saveBridgeFields, saveThoughtFields, textAnswerFields, thoughtFields } from '../src/course-answers.js'
import { coursePage } from '../src/course-map.js'

test('Cambia ciò che pensi mostra la nuova frase senza spostare le risposte storiche', () => {
  const legacy = ['Situazione', 'Paura', 'Posso prepararmi', 'Calma']
  assert.deepEqual(thoughtFields(legacy), ['Situazione', '', 'Paura', 'Posso prepararmi', 'Calma'])
  const fields = thoughtFields(legacy, { heaviest: 'Non sarò capace' })
  assert.deepEqual(fields, ['Situazione', 'Non sarò capace', 'Paura', 'Posso prepararmi', 'Calma'])
  assert.deepEqual(saveThoughtFields(fields), [...legacy, 'Non sarò capace'])
  assert.equal(thoughtFields([...legacy, ''], { heaviest: 'Non sarò capace' })[1], '')
  assert.equal(thoughtFields(undefined, { situation: 'Una riunione' })[0], 'Una riunione')
})

test('La performance aggiunge una terza risposta vuota e conserva le prime due al salvataggio', () => {
  const legacy = ['Frasi interne', 'Frasi esterne']
  const fields = textAnswerFields(legacy, 3)
  assert.deepEqual(fields, [...legacy, ''])
  fields[2] = 'La frase più pesante'
  assert.deepEqual(fields, [...legacy, 'La frase più pesante'])
  assert.deepEqual(legacy, ['Frasi interne', 'Frasi esterne'])
})

test('Il bilancio conserva l’appunto storico e le risposte dell’altra strada', () => {
  const legacy = { dipendente: ['Appunto storico', 'Confermo', 'Rivedo'], indipendente: ['Altro appunto'] }
  const fields = balanceFields(legacy.dipendente)
  assert.deepEqual(fields, ['Confermo', 'Rivedo', '', ''])
  fields[2] = 'Ho fatto la prima prova'
  fields[3] = 'Un colloquio entro maggio'
  const saved = saveBalanceFields(legacy, 'dipendente', fields)
  assert.deepEqual(saved.dipendente, ['Appunto storico', 'Confermo', 'Rivedo', ...fields.slice(2)])
  assert.deepEqual(saved.indipendente, ['Altro appunto'])
  assert.deepEqual(legacy.dipendente, ['Appunto storico', 'Confermo', 'Rivedo'])
})

test('Il lavoro ponte conserva le risposte facoltative e i canali storici non più mostrati', () => {
  const legacy = {
    minIncome: '900 euro', skills: 'Organizzazione', search: 'Annunci locali', today: 'Leggo gli annunci', time: '10:00',
    hours: 'Mattina', closer: 'Settore vicino', sectors: 'Restauro', missing: 'Una referenza',
    channels: ['linkedin', 'agenzie', 'canale-storico'], legacyNote: 'Appunto precedente',
  }
  const form = new FormData()
  form.set('today', 'Contatto due agenzie')
  form.set('hours', legacy.hours)
  form.set('sectors', legacy.sectors)
  form.append('channels', 'annunci')
  form.append('channels', 'social')

  assert.deepEqual(saveBridgeFields(legacy, form, ['agenzie', 'annunci', 'social']), {
    ...legacy,
    today: 'Contatto due agenzie',
    channels: ['annunci', 'social', 'linkedin', 'canale-storico'],
  })
})

test('Scadenza e possibili perdite appartengono alle rispettive pagine del dettaglio amministratore', () => {
  assert.ok(coursePage('obiettivo').keys.includes('workDeadline'))
  assert.ok(coursePage('impatto').keys.includes('workLoss'))
})
