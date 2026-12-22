import React from 'react'
import { ArrowDown, ArrowRight, CalendarDays, Check, ChevronDown, Compass, Route, Sparkles, Wind } from 'lucide-react'
import { LandingBrand, useLandingMeta } from './LandingPage'
import { coursePrice, coursePurchaseLink } from './course-offers'
import { coursePage, coursePageOffers, coursePagePhases, coursePageQuestions } from './course-page-data'
import './course-page.css'

const phaseIcons = [Wind, Sparkles, Route]

export function CoursePage({ preview = false, asset = (path) => path, siteOrigin = '' }) {
  const checkoutEnabled = coursePage.checkoutOpen && import.meta.env.VITE_CLIENT_CHECKOUT_ENABLED === 'true'
  const purchaseLink = (offer) => preview ? '#nota-anteprima' : coursePurchaseLink(offer)
  const showPurchaseActions = preview || checkoutEnabled

  useLandingMeta({
    title: coursePage.title,
    description: coursePage.description,
    canonicalPath: coursePage.path,
    robots: 'noindex, nofollow',
  })

  return (
    <div className="coursePage">
      {preview && <p className="coursePreviewNotice" id="nota-anteprima">Pagina in lavorazione · Acquisti disattivati</p>}
      <header className="courseHeader courseShell">
        <LandingBrand homeHref={`${siteOrigin}/`} />
        <a className="courseHeaderCta" href={`${siteOrigin}/cambia-direzione/`}><CalendarDays size={18} aria-hidden="true" /> Incontro gratuito</a>
      </header>

      <main>
        <section className="courseHero courseShell" aria-labelledby="course-title">
          <div className="courseHeroCopy">
            <h1 id="course-title">{coursePage.heading} <em>{coursePage.accent}</em></h1>
            <p>{coursePage.intro}</p>
            <a className="courseButton courseButtonDark" href="#offerte">Confronta i percorsi <ArrowDown size={18} aria-hidden="true" /></a>
          </div>
          <img className="courseHeroImage" src={asset(coursePage.image)} alt={coursePage.imageAlt} width="1944" height="809" />
        </section>

        <section className="courseOffers courseShell" id="offerte" aria-labelledby="course-offers-title">
          <h2 id="course-offers-title">Da dove vuoi partire?</h2>
          {!preview && !checkoutEnabled && <p className="courseCheckoutNotice">{coursePage.checkoutNotice}</p>}
          <div className="courseOfferGrid">
            {coursePageOffers.map((offer) => {
              const Icon = offer.code === 'bussola' ? Compass : Route
              return (
                <article key={offer.code} className={`courseOffer courseOffer-${offer.code}`}>
                  <Icon className="courseOfferIcon" size={27} aria-hidden="true" />
                  <h3>{offer.name}</h3>
                  <p>{offer.summary}</p>
                  <ul>{offer.results.map((result) => <li key={result}><Check size={17} aria-hidden="true" />{result}</li>)}</ul>
                  <div className="coursePrice"><strong>{coursePrice(offer.code)}</strong><span>Pagamento unico</span></div>
                  {showPurchaseActions && <a className="courseButton coursePurchase" href={purchaseLink(offer.code)}>{offer.action} <ArrowRight size={18} aria-hidden="true" /></a>}
                </article>
              )
            })}
          </div>
          <aside className="courseUpgrade" aria-labelledby="course-upgrade-title">
            <div>
              <h3 id="course-upgrade-title">Hai già acquistato la Bussola?</h3>
              <p>Passa al percorso completo a <strong>{coursePrice('ria-upgrade')}</strong> con lo stesso account. In Immagina ritrovi i valori che hai già salvato.</p>
            </div>
            {showPurchaseActions && <a className="courseButton courseButtonOutline" href={purchaseLink('ria-upgrade')}>Passa al percorso completo <ArrowRight size={18} aria-hidden="true" /></a>}
          </aside>
        </section>

        <section className="courseMethod" aria-labelledby="course-method-title">
          <div className="courseShell">
            <h2 id="course-method-title">Come funziona il percorso completo</h2>
            <ol className="coursePhases">
              {coursePagePhases.map(([name, text], index) => {
                const Icon = phaseIcons[index]
                return <li key={name}><Icon size={28} aria-hidden="true" /><h3>{name}</h3><p>{text}</p></li>
              })}
            </ol>
          </div>
        </section>

        <section className="courseFaq courseShell" id="domande" aria-labelledby="course-faq-title">
          <h2 id="course-faq-title">Domande frequenti</h2>
          <div>
            {coursePageQuestions.map(([question, answer]) => <details key={question}>
              <summary>{question}<ChevronDown size={20} aria-hidden="true" /></summary>
              <p>{answer}</p>
            </details>)}
          </div>
        </section>

        <section className="courseMeet courseShell" aria-labelledby="course-meet-title">
          <div><h2 id="course-meet-title">Vuoi capire da dove partire?</h2><p>In un incontro gratuito possiamo guardare insieme la tua situazione e individuare un primo passo.</p></div>
          <a className="courseButton courseButtonDark" href={`${siteOrigin}/cambia-direzione/`}>Scopri l’incontro gratuito <ArrowRight size={18} aria-hidden="true" /></a>
        </section>
      </main>

      <footer className="courseFooter courseShell">
        <a href={`${siteOrigin}/`}>Gabriele Ciandrini</a>
        <div><a href={`${siteOrigin}/area-clienti/`}>Area Clienti</a><a href={`${siteOrigin}/privacy-policy/`}>Privacy</a><a href={`${siteOrigin}/cookie-policy/`}>Cookie</a></div>
      </footer>
    </div>
  )
}
