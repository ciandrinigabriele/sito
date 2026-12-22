import React from 'react'
import { ArrowRight, Check, Compass, Layers3, MoveDown, ScanLine } from 'lucide-react'
import { useLandingMeta } from './LandingPage'
import { CompassGapChart, CompassRose } from './compass/CompassChart'
import { valueGaps } from './compass/compass-logic'
import { compassFaq, compassIncluded, compassLead, compassPrice, compassSaleDescription, compassSaleHref, compassSaleImage, compassSaleMethod, compassSalePath, compassSalesCopy, compassSaleTitle, compassTime } from './compass/compass-sales-copy'
import './values-compass-sales.css'

const checkout = import.meta.env.VITE_CLIENT_CHECKOUT_ENABLED === 'true'
const methodIcons = [Layers3, MoveDown, ScanLine]
const sampleValues = ['Libertà', 'Sicurezza', 'Crescita'].map((label) => ({ id: label, label, members: [label] }))
const sampleGaps = valueGaps(sampleValues, { Libertà: { presence: 3 }, Sicurezza: { presence: 7 }, Crescita: { presence: 1 } })

export function ValuesCompassSalesPage() {
  useLandingMeta({ title: `${compassSaleTitle} | Gabriele Ciandrini`, description: compassSaleDescription, canonicalPath: compassSalePath, imagePath: compassSaleImage })

  return <div className="valuesSales">
    <header className="valuesSalesHeader">
      <a className="valuesSalesBrand" href="/"><span>GC</span><strong>Gabriele Ciandrini</strong></a>
      <a className="valuesSalesHeaderCta" href="#acquista">La Bussola · {compassPrice} <ArrowRight size={16} aria-hidden="true" /></a>
    </header>
    <main>
      <section className="valuesSalesHero">
        <div className="valuesSalesHeroCopy">
          <h1>La Bussola<br /><em>dei Valori</em></h1>
          <p className="valuesSalesLead"><strong>{compassLead}</strong> Metti in ordine i tuoi valori e capisci quali condizioni vuoi ritrovare nel tuo prossimo lavoro o progetto.</p>
          <div className="valuesSalesActions">
            <a href="#acquista" className="valuesSalesPrimary">Inizia la Bussola · {compassPrice} <ArrowRight size={18} aria-hidden="true" /></a>
            <span>Pagamento unico</span>
          </div>
        </div>
        <figure className="valuesSalesHeroVisual"><img src={compassSaleImage} alt="Una bussola dorata e un sentiero luminoso verso un faro." /></figure>
      </section>

      <section className="valuesSalesMethod">
        <div className="valuesSalesSectionHeading"><h2>Come funziona</h2></div>
        <div className="valuesSalesBenefitGrid">{compassSaleMethod.map(([title, copy], index) => {
          const Icon = methodIcons[index]
          return <article key={title}><Icon size={28} aria-hidden="true" /><h3>{title}</h3><p>{copy}</p></article>
        })}</div>
      </section>

      <section className="valuesSalesIncluded">
        <div><h2>Che cosa ricevi</h2><p>{compassTime}</p></div>
        <ul>{compassIncluded.map((item) => <li key={item}><Check size={18} aria-hidden="true" /><span>{item}</span></li>)}</ul>
      </section>

      <section className="valuesSalesSample" aria-labelledby="sample-bussola-title">
        <h2 id="sample-bussola-title">Che cosa avrai alla fine</h2>
        <p>Un esempio con dati inventati. Nella tua Bussola vedrai i valori che hai trovato, nell’ordine che hai scelto.</p>
        <div className="valuesSalesSampleGrid">
          <article><h3>La tua Bussola</h3><CompassRose gaps={sampleGaps} /></article>
          <article><h3>Dove ti manca spazio</h3><CompassGapChart gaps={sampleGaps} /></article>
        </div>
        <p className="valuesSalesSampleTakeaway"><strong>Le tue condizioni.</strong> Alla fine avrai una pagina con ciò che è irrinunciabile, ciò su cui puoi trattare, ciò che vuoi rifiutare e ciò che vuoi ancora verificare.</p>
      </section>

      <section className="valuesSalesOffer" id="acquista">
        <div className="valuesSalesOfferCopy">
          <p className="valuesSalesEyebrow"><Compass size={18} aria-hidden="true" /> La Bussola dei Valori</p>
          <h2>Dai un ordine a quello che conta</h2>
          <div className="valuesSalesPrice"><strong>{compassPrice}</strong><span>Pagamento unico</span></div>
        </div>
        <div className="valuesSalesOfferCard">
          <p>{checkout ? 'A pagamento confermato trovi la Bussola nella tua Area Clienti.' : 'Scrivi a Gabriele per acquistare la Bussola e ricevere le istruzioni per entrare nella tua Area Clienti.'}</p>
          <a href={compassSaleHref(checkout)}>{checkout ? 'Acquista la Bussola' : 'Acquista via WhatsApp'} <ArrowRight size={20} aria-hidden="true" /></a>
        </div>
      </section>

      {compassSalesCopy.gabrieleStory.trim() && <section className="valuesSalesSample"><h2>Perché proprio Gabriele</h2><p>{compassSalesCopy.gabrieleStory}</p></section>}
      <section className="valuesSalesFaq">
        <h2>Domande frequenti</h2>
        <div className="valuesSalesFaqGrid">{compassFaq.map(([question, answer]) => <article key={question}><h3>{question}</h3><p>{answer}</p></article>)}</div>
      </section>
    </main>
    <footer className="valuesSalesFooter"><a href="/">Gabriele Ciandrini</a><span>Respira · Immagina · Agisci</span><div><a href="/privacy-policy/">Privacy</a><a href="/cookie-policy/">Cookie</a></div></footer>
  </div>
}

