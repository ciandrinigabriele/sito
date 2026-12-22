export const studioPhotos = [
  { number: 5, height: 1063, alt: 'Panoramica dello studio di Ancona con la scrivania e la libreria' },
  { number: 1, height: 789, alt: 'Scrivania dello studio davanti alla parete degli attestati' },
  { number: 2, height: 731, alt: 'Parete dello studio con la frase sul passato, il presente e il futuro' },
  { number: 3, height: 901, alt: 'Area di lavoro con proiettore e lavagna a fogli mobili' },
  { number: 4, height: 1121, alt: 'Vista della sala con lo specchio e le attrezzature' },
].map((photo) => ({
  ...photo,
  full: `/media/studio-ancona-${photo.number}-1440.webp`,
  small: `/media/studio-ancona-${photo.number}-720.webp`,
}))
