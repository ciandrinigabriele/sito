import React, { createContext, useContext, useEffect, useRef, useState } from 'react'
import { courseMedia } from './course-media'
import { coursePage } from './course-map'
import { courseImage } from './imagine-course-images'

export const CourseMediaContext = createContext(null)

export function CourseMedia({ welcome = false }) {
  const context = useContext(CourseMediaContext)
  const track = welcome ? 'respira-intro' : context?.id
  const request = context?.request
  const media = courseMedia[track]
  const legacyAudio = context?.legacyAudio
  const pending = useRef(new Map())
  const [available, setAvailable] = useState({})
  const [sources, setSources] = useState({})
  const [status, setStatus] = useState('')
  useEffect(() => {
    if (!media || !request) return undefined
    let active = true
    const kinds = [...(!welcome ? ['audio'] : []), ...(media.video ? ['video', 'captions'] : [])]
    for (const kind of kinds) {
      const key = `${kind}:${track}`
      if (!pending.current.has(key)) pending.current.set(key, request(kind, track, true))
      pending.current.get(key).then(() => { if (active) setAvailable((old) => ({ ...old, [kind]: true })) }).catch(() => {})
    }
    return () => { active = false }
  }, [media, request, track, welcome])

  async function load(kind) {
    setStatus('Caricamento…')
    try {
      const result = await request(kind, track, false)
      const caption = kind === 'video' && available.captions ? await request('captions', track, false).catch(() => null) : null
      setSources((old) => ({ ...old, [kind]: result.url, ...(caption ? { captions: caption.url } : {}) }))
      setStatus('')
    } catch (error) {
      if (error.status === 404) setAvailable((old) => ({ ...old, [kind]: false }))
      setStatus(error.status === 404 ? '' : 'Caricamento interrotto. Riprova.')
    }
  }
  if (welcome) return available.video ? <a href={coursePage(track).path}>Guarda il video di benvenuto</a> : null
  if (!available.audio && !available.video && !legacyAudio) return null
  return <section className="riaMedia" aria-label="Audio e video di Gabriele">
    {available.video && (sources.video ? <video preload="none" crossOrigin="anonymous" controls poster={courseImage(media.poster)} src={sources.video}>
      {sources.captions && <track kind="captions" src={sources.captions} srcLang="it" label="Italiano" />}
    </video> : <button type="button" className="imagineWishesContinue" disabled={status === 'Caricamento…'} onClick={() => load('video')}>Guarda il video di Gabriele</button>)}
    {available.audio || legacyAudio ? sources.audio || (!available.audio && legacyAudio)
      ? <audio controls preload="none" src={sources.audio || legacyAudio} />
      : <button type="button" className="imagineWishesContinue" disabled={status === 'Caricamento…'} onClick={() => load('audio')}>Ascolta Gabriele{media.durationLabel && ` · ${media.durationLabel}`}</button> : null}
    {media?.transcript && <details><summary>Leggi la trascrizione</summary><p>{media.transcript}</p></details>}
    {status && <p role="status">{status}</p>}
  </section>
}
