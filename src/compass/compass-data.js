export const compassSteps = [
  ['importanti', 'Che cosa conta per te?', 'Prima di parlare di valori, partiamo da quello che hai nella vita di tutti i giorni. Scrivi fino a sette cose importanti per te: persone, attività, luoghi, condizioni. Scrivile di getto, senza pensarci troppo.', 'immagina-allineamento-futuro.webp', 'Una bussola dorata punta verso il sole sul mare.'],
  ['mezzi-fini', 'Dal mezzo al valore', 'Per ogni cosa importante chiediti che cosa ti dà. Ti fermi quando la risposta è qualcosa che vuoi vivere per il valore che ha in sé.', 'bussola-passaggio-mezzi-fini.webp', 'Un ponte collega un arco a una casa illuminata.'],
  ['ordine', 'Metti in ordine i tuoi valori', 'Metti in ordine quello che hai scoperto: al primo posto il valore che conta di più per te.', 'bussola-passaggio-priorita.webp', 'Una mano riordina delle schede colorate.'],
  ['criteri', 'Da che cosa riconosci i tuoi valori?', 'Scrivi che cosa dovrebbe accadere per vivere ogni valore, nella vita personale e nel lavoro.', 'bussola-passaggio-riconoscere.webp', 'Due persone sono sedute a un tavolo e una ascolta l’altra.'],
  ['spazio', 'Quanto contano e quanto spazio hanno oggi?', 'Per ogni valore rispondi a due domande, con una scala da 0 a 10: quanto è importante per te e quanto spazio ha oggi nella tua vita.', 'bussola-passaggio-spazio.webp', 'Un riquadro di luce cade su uno spazio libero dell’agenda.'],
  ['scarto', 'Dove ti manca spazio', 'Confronta l’importanza di ogni valore con lo spazio che gli dai oggi. Osserva dove vedi la differenza maggiore.', 'bussola-passaggio-liberta.webp', 'Una persona sistema un cartoncino nell’agenda accanto alla finestra.'],
  ['lavoro-attuale', 'I tuoi valori nel lavoro di oggi', 'Il tuo lavoro rispecchia ancora quello che conta per te? Ripensa a una giornata recente. Parti dai tuoi primi tre valori e cerca episodi concreti in cui il lavoro li rispetta o entra in contrasto con loro.', 'agisci-ordinario-futuro.webp', 'Una scrivania con un quaderno e un tablet affacciata sulla città.'],
  ['lavoro-immaginato', 'Quale lavoro darebbe più spazio ai tuoi valori?', 'Immagina di cambiare lavoro. Parti dai valori che hai messo ai primi posti e immagina una giornata in cui riesci a viverli. Pensa alle attività, agli orari e all’ambiente che darebbero spazio a ciò che conta per te.', 'immagina-identita-futuro.webp', 'Una persona immagina il suo ruolo professionale in un ambiente di lavoro.'],
  ['bussola', 'La tua Bussola', 'Rileggi quello che è emerso. Puoi tornare su qualsiasi passaggio e aggiornare le risposte.', 'bussola-passaggio-personale.webp', 'Una bussola tascabile accanto a un sentiero sul mare.'],
  ['prossimo-passo', 'Porta i tuoi valori nel tuo prossimo lavoro', 'Con il mio metodo Respira · Immagina · Agisci ti aiuto a usare i valori che hai individuato per scegliere un obiettivo di lavoro e costruire un piano per raggiungerlo.', 'method-gabriele-cinematic.webp', 'Gabriele Ciandrini.'],
].map(([id, title, instructions, image, alt]) => ({ id, title, instructions, image, alt }))

export const welcomeStepId = 'benvenuto'

// Pagina di benvenuto: sta prima dei dieci passaggi e non ha numero. Testi dallo script di Gabriele.
export const compassWelcome = {
  id: welcomeStepId,
  title: 'Benvenuto nella Bussola dei Valori',
  instructions: 'Se sei qui, probabilmente senti che qualcosa nel tuo lavoro non torna. Prima di chiederti «Che lavoro potrei fare?», c’è un’altra domanda: «Che cosa conta davvero per me?». La Bussola serve a questo: a scoprire i tuoi valori, metterli in ordine e capire quanto spazio hanno oggi nella tua vita e nel tuo lavoro.',
  howItWorks: 'Sono dieci pagine. Parti dalle cose concrete che hai nella vita. Poi scopri che cosa ti danno: lì trovi i tuoi valori. Li metti in ordine, capisci da che cosa li riconosci, guardi quanto spazio hanno oggi. Poi li porti nel lavoro: in quello che fai oggi e in quello che immagini. Alla fine hai la tua Bussola: un riepilogo da stampare e un’immagine da tenere con te.',
  practical: [
    'Le risposte si salvano da sole: puoi fermarti e riprendere quando vuoi.',
    'Puoi tornare su qualsiasi pagina e cambiare idea.',
    'Prenditi un’ora tranquilla, anche divisa in due momenti.',
  ],
  closing: 'Non ci sono risposte giuste. C’è quello che è vero per te oggi.',
}

export const legacyStepIds = ['importanti', 'mezzi-fini', 'ordine', 'criteri', 'spazio', 'lavoro-attuale', 'lavoro-attuale', 'lavoro-immaginato', 'bussola']

export const valueSuggestions = ['sicurezza', 'libertà', 'serenità', 'crescita', 'riconoscimento', 'appartenenza', 'amore', 'salute', 'tempo', 'autonomia', 'realizzazione', 'giustizia', 'creatività', 'contributo', 'equilibrio', 'rispetto', 'avventura', 'conoscenza']

export const valueContexts = [['life', 'Nella vita personale'], ['work', 'Nel lavoro']]

export const conditionFields = [
  ['must', 'Irrinunciabile'],
  ['negotiable', 'Trattabile'],
  ['refuse', 'Da rifiutare'],
  ['verify', 'Da verificare'],
]
