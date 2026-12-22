import { courseMap } from './course-map.js'

const introArt = {
  'respira-intro': 'respira-alba-futuristica.webp',
  'immagina-intro': 'immagina-leonardo-futuro.webp',
  'agisci-intro': 'agisci-il-primo-passo.webp',
}
const counts = { respira: 0, immagina: 0, agisci: 0 }
export const courseMedia = Object.fromEntries(courseMap.map(({ id, environment, label }) => {
  const number = String(++counts[environment]).padStart(2, '0')
  const intro = Boolean(introArt[id])
  return [id, {
    id, environment, label, audio: `ria/${environment}-${number}-${id}.mp3`,
    video: intro ? `ria/${id}.mp4` : null, captions: intro ? `ria/${id}.vtt` : null,
    poster: introArt[id], transcript: '', durationLabel: '',
  }]
}))

export function courseMediaFile(kind, track) {
  if (typeof track !== 'string' || !Object.hasOwn(courseMedia, track)) return null
  if (kind !== 'audio' && kind !== 'video' && kind !== 'captions') return null
  return courseMedia[track][kind] || null
}
