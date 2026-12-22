import React from 'react'
import { ArrowRight } from 'lucide-react'
import { coursePrice, coursePurchaseLink } from '../course-offers.js'
import { courseImage } from '../imagine-course-images'

const phases = [
  ['Respira', 'Ritrovi lucidità per affrontare il cambiamento e riconosci che cosa ti frena.', 'respira-alba-futuristica.webp'],
  ['Immagina', 'Ritrovi i valori salvati nella Bussola e li usi per capire quale lavoro ti somiglia.', 'immagina-leonardo-futuro.webp'],
  ['Agisci', 'Trasformi l’obiettivo in un piano concreto e metti in agenda il primo passo.', 'agisci-il-primo-passo.webp'],
]

export function CompassNextStep({ step, headingRef, hasCourse, paid, previewOffer }) {
  const offer = paid || previewOffer ? 'ria-upgrade' : 'ria'
  const href = hasCourse && !previewOffer ? '/area-clienti/respira/' : coursePurchaseLink(offer)
  const action = hasCourse && !previewOffer ? 'Vai alla pagina del percorso' : 'Vai all’acquisto del percorso'
  const compassPrice = coursePrice('bussola')
  const fullPrice = coursePrice('ria')
  const upgradePrice = coursePrice('ria-upgrade')

  return <section className="pvNext" aria-labelledby="pv-next-title">
    <div className="pvNextHero">
      <div className="pvNextLead">
        <h1 id="pv-next-title" ref={headingRef} tabIndex={-1}>{step.title}</h1>
        <p>{step.instructions}</p>
        <p className="pvNextSignature">Gabriele Ciandrini</p>
      </div>
      <img className="pvNextPortrait" src={courseImage(step.image)} alt={step.alt} width="1122" height="1402" />
    </div>
    <ul className="pvNextPhases" aria-label="Le tre fasi del metodo">
      {phases.map(([title, description, photo]) => <li key={title}>
        <img src={courseImage(photo)} alt="" width="2160" height="810" />
        <div><h2>{title}</h2><p>{description}</p></div>
      </li>)}
    </ul>
    <div className="pvNextOffer">
      {(!hasCourse || previewOffer) && <div>
        <h2>{paid ? 'Ti riconosco per intero il costo della Bussola' : 'Il vantaggio di chi ha acquistato la Bussola'}</h2>
        <p>{paid
          ? `Scalo tutti i ${compassPrice} che hai già versato dal prezzo di ${fullPrice} del percorso completo.`
          : `Chi ha acquistato la Bussola recupera tutti i ${compassPrice} già versati, scalati dal prezzo di ${fullPrice} del percorso completo.`}</p>
        <p className="pvNextPrice">{paid ? 'Per te ' : 'Prezzo riservato ' }<strong>{upgradePrice}</strong></p>
      </div>}
      <a className="pvNextAction" href={href}>{action} <ArrowRight size={20} aria-hidden="true" /></a>
    </div>
  </section>
}
