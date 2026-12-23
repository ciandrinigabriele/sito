import React, { useEffect, useRef, useState } from 'react'
import { compassAudioTracks, compassVideoSlots } from './compass-media'

// Video già nel sito (public/media). Le variabili VITE_VALUES_VIDEO_n / VITE_VALUES_CAPTIONS_n, se presenti, hanno la precedenza.
const bundledVideos = {
  intro: { video: '/media/video-bussola-1a.mp4', poster: '/media/video-bussola-1a-copertina.jpg' },
  1: { video: '/media/video-bussola-1b.mp4', poster: '/media/video-bussola-1b-copertina.jpg' },
  2: { video: '/media/video-bussola-2.mp4', poster: '/media/video-bussola-2-copertina.jpg' },
}

export function CompassMedia({ stepId, requestAudio }) {
  const track = compassAudioTracks.find((entry) => entry.stepId === stepId)
  const slot = compassVideoSlots[stepId]
  const video = slot && (import.meta.env[`VITE_VALUES_VIDEO_${slot}`] || bundledVideos[slot]?.video)
  const poster = slot && bundledVideos[slot]?.poster
  const captions = slot && import.meta.env[`VITE_VALUES_CAPTIONS_${slot}`] // i video montati hanno già i sottotitoli gialli incisi: niente doppioni
  const [available, setAvailable] = useState(false)
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [videoFailed, setVideoFailed] = useState(false)
  const availability = useRef(null)

  useEffect(() => {
    if (!track || !requestAudio) return
    let active = true
    availability.current ??= requestAudio(track.key, true)
    availability.current.then(() => { if (active) setAvailable(true) }).catch(() => {})
    return () => { active = false }
  }, [track, requestAudio])

  async function load() {
    setBusy(true)
    setMessage('')
    try { setUrl((await requestAudio(track.key, false)).url) }
    catch (error) {
      if (error.message === 'Audio non disponibile.') setAvailable(false)
      else setMessage('Audio non disponibile al momento. Riprova.')
    }
    finally { setBusy(false) }
  }

  return <>
    {video && !videoFailed && <video controls preload="metadata" poster={poster} src={video} onError={() => setVideoFailed(true)}>
      {captions && <track kind="captions" src={captions} srcLang="it" label="Italiano" />}
    </video>}
    {available && <section className="pvAudio pvNoPrint" aria-label="Audio di Gabriele">
      <p className="pvAudioNote">Approfondimento facoltativo: puoi proseguire anche senza ascoltarlo.</p>
      {url ? <audio controls preload="none" src={url} onError={() => { setUrl(''); setMessage('Il collegamento audio è scaduto o non è disponibile. Riprova.') }} />
        : <button type="button" disabled={busy} onClick={load}>{busy ? 'Caricamento…' : `Ascolta Gabriele${track.durationLabel ? ` · ${track.durationLabel}` : ''}`}</button>}
      {message && <p role="status">{message}</p>}
      {track.transcript && <details><summary>Leggi la trascrizione</summary><p className="pvSavedAnswer">{track.transcript}</p></details>}
    </section>}
  </>
}
