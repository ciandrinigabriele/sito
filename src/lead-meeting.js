export const bookingUrl = 'https://calendar.google.com/calendar/u/0/appointments/schedules/AcZssZ0RpPOjZ7iDHZ1Cziw6Yupx9ZwoUyPZKkTimmUey-A7dbADL6_VEzW47qiCLiDIkqxpGR9XAmu8'

export const meeting = {
  path: '/cambia-direzione/',
  title: 'Incontro gratuito per cambiare lavoro | Gabriele Ciandrini',
  description: 'Un incontro online di 30 minuti con Gabriele Ciandrini per capire cosa vuoi cambiare nel lavoro e individuare il primo passo. Gratuito, senza impegno.',
  heading: 'Vuoi cambiare lavoro?',
  accent: 'Facciamo il punto.',
  intro: 'In 30 minuti guardiamo insieme che cosa ti pesa oggi e quale primo passo puoi fare per cambiare direzione.',
  action: 'Prenota l’incontro gratuito',
  portrait: '/media/gabriele-landing-editorial-v1.webp',
  video: '/media/video-benvenuto-incontro-gratuito.mp4',
  poster: '/media/video-benvenuto-incontro-gratuito-poster.jpg',
  steps: [
    { title: 'Partiamo dalla tua situazione', text: 'Mi racconti che cosa sta succedendo al lavoro e che cosa ti ha fatto pensare di cambiare.' },
    { title: 'Capiamo il dubbio principale', text: 'Mettiamo a fuoco che cosa vorresti cambiare e che cosa rende difficile prendere una decisione.' },
    { title: 'Scegliamo un primo passo', text: 'Individuiamo qualcosa che puoi fare nella tua situazione attuale. Se posso accompagnarti ancora, ti spiego come.' },
  ],
}

export function workbookLink(path, query) {
  const source = new URLSearchParams(query)
  const tracking = new URLSearchParams()
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
    const value = source.get(key)
    if (value) tracking.set(key, value)
  }
  return tracking.size ? `${path}?${tracking}` : path
}
