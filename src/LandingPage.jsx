import React, { useEffect } from 'react'
import {
  ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, MessageCircle,
} from 'lucide-react'
import { WORKBOOK_PATH } from './workbookQuestions'
import { bookingUrl as BOOKING_URL, meeting, workbookLink } from './lead-meeting'
import './landing.css'
import './meeting-page.css'

export const THANK_YOU_URL = '/grazie-per-il-workbook/'
export { BOOKING_URL }
export const WHATSAPP = 'https://wa.me/393497759350'
export const PRIVACY_URL = '/privacy-policy/'

export function useLandingMeta({ title, description, robots = null, canonicalPath, imagePath = '/media/gabriele-social-preview-v2.jpg' }) {
  useEffect(() => {
    document.title = title
    const canonical = `https://gabrieleciandrini.com${canonicalPath || window.location.pathname}`
    const setMeta = (selector, key, value) => {
      let element = document.head.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        element.setAttribute(key[0], key[1])
        document.head.appendChild(element)
      }
      element.content = value
    }
    setMeta('meta[name="description"]', ['name', 'description'], description)
    if (robots) setMeta('meta[name="robots"]', ['name', 'robots'], robots)
    setMeta('meta[property="og:title"]', ['property', 'og:title'], title)
    setMeta('meta[property="og:description"]', ['property', 'og:description'], description)
    setMeta('meta[property="og:url"]', ['property', 'og:url'], canonical)
    setMeta('meta[property="og:image"]', ['property', 'og:image'], `${window.location.origin}${imagePath}`)
    setMeta('meta[name="twitter:image"]', ['name', 'twitter:image'], `${window.location.origin}${imagePath}`)
    let link = document.head.querySelector('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = canonical
  }, [canonicalPath, description, imagePath, robots, title])
}

export function LandingBrand({ inverse = false, homeHref = '/' }) {
  return (
    <a className={`leadBrand ${inverse ? 'isInverse' : ''}`} href={homeHref} aria-label="Gabriele Ciandrini, torna alla home">
      <span className="leadBrandMark"><i /><i /><i /></span>
      <span>Gabriele <strong>Ciandrini</strong><small>Respira. Immagina. Agisci.</small></span>
    </a>
  )
}

export function LeadLandingPage({ asset = (path) => path, siteOrigin = '', preview = false }) {
  useLandingMeta({
    title: meeting.title,
    description: meeting.description,
    canonicalPath: meeting.path,
    robots: preview ? 'noindex, nofollow' : null,
  })
  const guide = siteOrigin + workbookLink(WORKBOOK_PATH, window.location.search)
  const booking = <a className="leadPrimary meetingBook" href={BOOKING_URL} target="_blank" rel="noreferrer">
    <CalendarDays size={19} aria-hidden="true" /> {meeting.action} <ArrowRight size={19} aria-hidden="true" />
  </a>

  return (
    <div className="leadLanding meetingPage">
      {preview && <p className="meetingPreview">Anteprima locale. Il pulsante apre il calendario già in uso.</p>}
      <div className="meetingDark">
        <header className="meetingHeader meetingWidth"><LandingBrand inverse homeHref={siteOrigin + '/'} /></header>
        <main className="meetingMain">
          <section className="meetingHero meetingWidth" aria-labelledby="meeting-title">
            <div className="meetingHeroCopy">
              <p className="meetingKicker">Incontro conoscitivo online</p>
              <h1 id="meeting-title">{meeting.heading}<br /><em>{meeting.accent}</em></h1>
              <p className="meetingDeck">{meeting.intro}</p>
              {booking}
              <p className="meetingTerms">30 minuti online <span aria-hidden="true">·</span> Gratuito e senza impegno</p>
            </div>
            <figure className="meetingPortrait">
              <img src={asset(meeting.portrait)} width={1122} height={1402} alt="Gabriele Ciandrini" fetchPriority="high" />
              <figcaption><strong>Gabriele Ciandrini</strong><span>Coach per il cambiamento professionale</span></figcaption>
            </figure>
          </section>

          <section className="meetingPaper" aria-labelledby="meeting-steps">
            <div className="meetingWidth meetingSection">
              <div className="meetingSectionIntro">
                <h2 id="meeting-steps">Come si svolge l’incontro</h2>
                <p>È per chi sente che il lavoro di oggi gli sta stretto. Puoi arrivare con un’idea da valutare o semplicemente con un dubbio da cui partire.</p>
              </div>
              <div className="meetingSteps">
                {meeting.steps.map(({ title, text }) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}
              </div>
            </div>
          </section>

          <section className="meetingVideoSection" id="video" aria-labelledby="meeting-video">
            <div className="meetingWidth meetingVideoGrid">
              <div><h2 id="meeting-video">Prima di incontrarci</h2><p>In questo video ti racconto chi sono, come lavoro e da dove possiamo cominciare insieme.</p></div>
              <video controls playsInline preload="none" lang="it" poster={asset(meeting.poster)} src={asset(meeting.video)} aria-labelledby="meeting-video">
                Il tuo browser non supporta la riproduzione video.
              </video>
            </div>
          </section>

          <section className="meetingPaper" aria-labelledby="meeting-faq">
            <div className="meetingWidth meetingSection meetingFaq">
              <h2 id="meeting-faq">Prima di prenotare</h2>
              <div>
                <details open><summary>Come scelgo l’orario?<ChevronRight size={18} aria-hidden="true" /></summary><p>Apri il calendario e scegli uno degli orari disponibili. Dopo la prenotazione, controlla l’e-mail di conferma per i dettagli dell’incontro.</p></details>
                <details id="guida" open={window.location.hash === '#guida' || undefined}><summary>Devo preparare qualcosa?<ChevronRight size={18} aria-hidden="true" /></summary><p>Puoi partire da quello che stai vivendo ora. Se preferisci arrivare con qualche appunto, puoi <a href={guide}>compilare la guida gratuita di preparazione</a>.</p></details>
                <details><summary>Dopo l’incontro devo acquistare un percorso?<ChevronRight size={18} aria-hidden="true" /></summary><p>L’incontro è gratuito e senza impegno. Alla fine puoi prenderti il tempo per decidere come proseguire.</p></details>
              </div>
            </div>
          </section>

          <section className="meetingClose" aria-labelledby="meeting-close">
            <div className="meetingWidth"><h2 id="meeting-close">Partiamo dalla tua situazione.</h2>{booking}</div>
          </section>
        </main>
        <footer className="meetingWidth meetingFooter">
          <LandingBrand inverse homeHref={siteOrigin + '/'} />
          <div><a href={siteOrigin + PRIVACY_URL}>Privacy</a><a href={siteOrigin + '/cookie-policy/'}>Cookie Policy</a></div>
          <p>Gabriele Ciandrini · P. IVA 02815060423</p>
        </footer>
      </div>
    </div>
  )
}

export function LeadThankYouPage() {
  const params = new URLSearchParams(window.location.search)
  const firstName = (params.get('nome') || '').replace(/[^\p{L}' -]/gu, '').slice(0, 40)
  const hasAccess = params.get('accesso') === '1'
  const isDemo = params.get('demo') === '1'
  useLandingMeta({
    title: 'La tua preparazione è pronta | Gabriele Ciandrini',
    description: 'Ricevi la guida personale e richiedi la sessione gratuita di orientamento professionale.',
    robots: 'noindex, follow',
  })

  return (
    <div className="leadThankYou">
      <header><LandingBrand inverse /></header>
      <main>
        <div className="leadSuccessIcon"><Check /></div>
        {isDemo && <p className="leadDemoNotice">MODALITÀ DI PROVA · I DATI NON SONO STATI INVIATI</p>}
        <p className="leadEyebrow"><span>FATTO</span> La prima azione è compiuta</p>
        <h1>{firstName ? `${firstName}, la tua preparazione` : 'La tua preparazione'} è pronta.</h1>
        <p className="leadThankLead">{isDemo ? 'Hai completato l’intero percorso di prova. In questa anteprima locale nessun dato è stato salvato o inviato via e-mail.' : 'Abbiamo inviato alla tua e-mail la copia personale delle risposte. Rileggila prima della sessione: rende visibile il punto da cui partire, senza assegnarti etichette.'}</p>
        {hasAccess ? (
          <a className="leadDownloadButton" href={isDemo ? WORKBOOK_PATH : BOOKING_URL} target={isDemo ? undefined : '_blank'} rel={isDemo ? undefined : 'noreferrer'}>
            <span>{isDemo ? <BookOpen /> : <CalendarDays />}<small>{isDemo ? 'ANTEPRIMA COMPLETATA' : 'SESSIONE GRATUITA ONLINE · 30 MINUTI'}</small><strong>{isDemo ? 'Riapri la guida' : 'Scegli giorno e orario'}</strong></span><ArrowRight />
          </a>
        ) : (
          <a className="leadDownloadButton" href={WORKBOOK_PATH}><span><BookOpen /><small>GUIDA PERSONALE</small><strong>Prepara la tua sessione</strong></span><ArrowRight /></a>
        )}
        <section className="leadNextStep">
          <div><p className="leadEyebrow dark"><span>DOPO</span> Ora andiamo al punto</p><h2>Porta queste risposte nella sessione.</h2><p>In 30 minuti partiamo dalla tua situazione reale, individuiamo il nodo principale e definiamo il primo lavoro da fare.</p></div>
          <div className="leadBookingActions">
            <a className="leadBookingPrimary" href={BOOKING_URL} target="_blank" rel="noreferrer"><CalendarDays /> Prenota la sessione gratuita <ArrowRight /></a>
            <a className="leadBookingHelp" href={`${WHATSAPP}?text=${encodeURIComponent('Ciao Gabriele, ho completato la guida ma ho bisogno di aiuto per prenotare la sessione gratuita.')}`}><MessageCircle /> Hai difficoltà? Scrivimi su WhatsApp</a>
          </div>
        </section>
      </main>
      <footer><a href="/">Torna al sito principale</a><span>·</span><a href={PRIVACY_URL}>Privacy Policy</a></footer>
    </div>
  )
}
