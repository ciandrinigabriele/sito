export const COMPASS_AUDIO_READY = false

// Durata degli audio già registrati; gli altri la avranno quando arrivano.
const audioDurations = { 'bussola-01': '2 min 31 s', 'bussola-02': '1 min 49 s' }

export const compassAudioTracks = [
  ['bussola-01', 'importanti', '01-che-cosa-conta.mp3'],
  ['bussola-02', 'mezzi-fini', '02-mezzi-e-fini.mp3'],
  ['bussola-03', 'ordine', '03-mettere-in-ordine.mp3'],
  ['bussola-04', 'criteri', '04-riconoscere-i-valori.mp3'],
  ['bussola-05', 'spazio', '05-quanto-spazio.mp3'],
  ['bussola-06', 'bussola', '06-la-tua-bussola.mp3'],
].map(([key, stepId, file]) => ({ key, stepId, path: `bussola/${file}`, transcript: '', durationLabel: audioDurations[key] ?? '' }))

export const compassVideoSlots = { benvenuto: 'intro', importanti: 1, 'mezzi-fini': 2, ordine: 3, criteri: 4, spazio: 5, 'lavoro-attuale': 7, 'lavoro-immaginato': 8, bussola: 6 }
