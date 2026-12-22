import { coursePrice } from './course-offers.js'

export const coursePage = {
  path: '/il-percorso/',
  title: 'Il percorso per cambiare lavoro | Gabriele Ciandrini',
  description: 'Scopri la Bussola dei Valori e Respira. Immagina. Agisci. Due percorsi online per fare chiarezza e preparare un cambiamento professionale.',
  heading: 'Il tuo percorso per',
  accent: 'cambiare lavoro',
  intro: 'Fai chiarezza su quello che conta per te. Poi scegli una direzione professionale e costruisci un piano che tenga conto del lavoro e della vita che hai oggi.',
  image: '/media/agisci-il-primo-passo.webp',
  imageAlt: 'Una donna attraversa la soglia verso una città del futuro mentre Leonardo da Vinci le indica la strada.',
  checkoutOpen: false,
  checkoutNotice: 'Prezzi all’apertura delle iscrizioni. Gli acquisti online sono in preparazione.',
}

export const coursePageOffers = [
  {
    code: 'bussola',
    name: 'Bussola dei Valori',
    summary: 'Per te se vuoi capire che cosa conta davvero prima di scegliere una nuova direzione.',
    results: [
      'Metti in ordine i valori che guidano le tue scelte.',
      'Ottieni un riepilogo personale da rileggere o stampare.',
    ],
    action: 'Acquista la Bussola',
  },
  {
    code: 'ria',
    name: 'Respira. Immagina. Agisci.',
    summary: 'Per te se vuoi passare dai dubbi a un obiettivo professionale e iniziare a costruire il cambiamento.',
    results: [
      'Riconosci le interferenze e impari a gestire il tuo stato.',
      'Definisci un obiettivo e prepari un piano d’azione stampabile.',
      'La Bussola dei Valori è inclusa.',
    ],
    action: 'Acquista il percorso completo',
  },
]

export const coursePagePhases = [
  ['Respira', 'Riconosci quello che ti blocca e ti alleni a ritrovare lo stato con cui vuoi affrontare un momento difficile.'],
  ['Immagina', 'Parti da ciò che desideri, rileggi i tuoi valori e dai forma a un obiettivo che abbia senso per la tua vita.'],
  ['Agisci', 'Costruisci il tuo piano da dipendente o da indipendente. Metti in agenda la prima azione e fai una prova prima di affrontarla.'],
]

export const coursePageQuestions = [
  ['Devo già sapere quale lavoro voglio fare?', 'Puoi partire da quello che desideri dal lavoro e da ciò che per te conta. In Immagina usi queste risposte per esplorare ruoli o attività e mettere a fuoco un obiettivo.'],
  ['Posso seguire il percorso mentre lavoro?', 'Sì. Puoi procedere con i tuoi tempi e costruire un passaggio graduale. In Agisci parti dalla tua situazione economica e organizzi le azioni intorno al tempo e alle risorse che hai.'],
  ['Come accedo dopo l’acquisto?', 'Entri nell’Area Clienti con l’indirizzo e-mail usato per l’acquisto. Dopo la conferma del pagamento trovi lì il tuo percorso e puoi riprendere il lavoro salvato.'],
  ['Ho già acquistato la Bussola. Come passo al percorso completo?', `Usa lo stesso account della Bussola. Il passaggio costa ${coursePrice('ria-upgrade')} e ritrovi in Immagina i valori che hai già salvato.`],
  ['È obbligatorio fare l’incontro gratuito?', 'Puoi acquistare direttamente. L’incontro è a disposizione se vuoi parlarmi della tua situazione e capire da dove partire.'],
]
