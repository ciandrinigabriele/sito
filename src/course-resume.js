import { useEffect } from 'react'
import { courseMap, coursePagePath, courseSequence, pageStatus } from './course-map'

export function useCourseResume(profileId, current, journey) {
  const key = profileId && `ria-last-page-${profileId}`
  const canonical = coursePagePath(current, journey)
  useEffect(() => {
    if (!key || !courseMap.some((page) => page.path === canonical)) return
    try { localStorage.setItem(key, canonical) } catch { /* Il percorso funziona anche senza memoria locale. */ }
  }, [key, canonical])
  if (!key) return null
  const pages = courseSequence(journey)
  try {
    const saved = coursePagePath(localStorage.getItem(key), journey)
    const page = courseMap.find(({ path }) => path === saved)
    if (page) return page
  } catch { /* La mappa resta disponibile. */ }
  return pages.find((page) => pageStatus(journey, page) !== 'completed') ?? pages.at(-1) ?? null
}
