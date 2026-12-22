import { coursePrice, coursePurchaseLink } from '../course-offers.js'
import { compassSteps } from './compass-data.js'
import { COMPASS_AUDIO_READY } from './compass-media.js'

export const compassPrice = coursePrice('bussola')
export const compassSalePath = '/bussola-dei-valori/'
export const compassSaleTitle = 'La Bussola dei Valori'
export const compassSaleImage = '/media/bussola-valori-faro-v2.jpg'
export const compassSaleDescription = `Scopri quali valori contano davvero, mettili in ordine e riconosci quanto spazio hanno oggi. Percorso guidato nell’Area Clienti, ${compassPrice}.`
export const compassLead = 'Scopri che cosa conta davvero per te e quanto spazio ha nella tua vita oggi.'
export const compassTime = 'Ti servono circa 45–60 minuti. Puoi farla in più volte: le risposte restano salvate nel tuo account.'
export const compassSaleHref = (checkoutEnabled) => checkoutEnabled ? coursePurchaseLink('bussola') : 'https://wa.me/393497759350?text=' + encodeURIComponent(`Ciao Gabriele, vorrei acquistare La Bussola dei Valori a ${compassPrice}.`)

export const compassContactHref = (aboutUpgrade = false) => 'https://wa.me/393497759350?text=' + encodeURIComponent(aboutUpgrade
  ? `Ciao Gabriele, ho acquistato La Bussola dei Valori e vorrei informazioni sul passaggio a Respira · Immagina · Agisci a ${coursePrice('ria-upgrade')}.`
  : 'Ciao Gabriele, vorrei informazioni sulla disponibilità della Bussola dei Valori.')

export const compassSaleMethod = [
  ['Scopri che cosa conta', 'Parti dalle cose importanti per te e chiediti che cosa ti danno. La palestra può darti tempo per te, e quel tempo può farti sentire in equilibrio. «Equilibrio» è il valore che hai riconosciuto.'],
  ['Metti in ordine i valori', 'Confronta i tuoi valori a due a due e chiediti: tra questi due, quale è più importante per me? Poi sposta le schede finché l’ordine ti sembra vero.'],
  ['Guarda quanto spazio hanno', 'Se la libertà è al primo posto e oggi ha 3 su 10, puoi chiederti in quali situazioni ne senti la mancanza e che cosa vorresti verificare prima di scegliere un altro lavoro.'],
]

export const compassIncluded = [
  `Percorso guidato in ${compassSteps.length} passaggi, da riprendere quando vuoi`,
  'Esercizi per capire che cosa conta dietro a quello che hai scritto',
  'La tua classifica personale dei valori',
  'Il grafico che mostra dove oggi ti manca spazio',
  'La tua Bussola grafica da scaricare e il riepilogo da stampare o salvare in PDF',
  ...(COMPASS_AUDIO_READY ? ['Gli audio di Gabriele nei passaggi principali'] : []),
]

export const compassSalesCopy = { gabrieleStory: '' }

export const compassFaq = [
  ['Devo già sapere quale lavoro voglio fare?', 'Puoi partire dalle cose che per te hanno già importanza. Gli esercizi ti aiutano a trovare criteri con cui valutare le prossime possibilità.'],
  ['Quanto tempo serve?', compassTime],
  ['Che cosa posso tenere alla fine?', 'Puoi scaricare l’immagine della tua Bussola e stampare o salvare in PDF il riepilogo con i tuoi valori e le tue riflessioni.'],
  ['Mi aiuta a trovare lavoro?', 'La Bussola è uno strumento di orientamento. Ti aiuta a capire che cosa deve rispettare la tua prossima scelta, così puoi valutare con più chiarezza le possibilità che hai.'],
  ['E dopo la Bussola?', `Se vuoi trasformare i tuoi valori in un obiettivo e in passi concreti, puoi continuare con Respira · Immagina · Agisci. Per chi ha già acquistato la Bussola il passaggio costa ${coursePrice('ria-upgrade')}. Il costo della Bussola viene scalato per intero.`],
]
