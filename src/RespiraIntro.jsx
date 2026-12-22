import { CourseMedia } from './CourseMedia'
import React from 'react'
import { ArrowRight } from 'lucide-react'
import { courseImage } from './imagine-course-images'
import './respira-intro.css'

export function RespiraIntro({ nextHref, nextLabel }) {
  return (
    <article className="imagineWishes imagineVision imagineCourse respiraIntro" aria-labelledby="respira-intro-title">
      <img className="imagineIntroArt" src={courseImage('respira-alba-futuristica.webp')} width="2172" height="724"
        alt="Una ragazza respira su una terrazza affacciata su una città futuristica all’alba." />
      <div className="imagineWishesForm">
        <h1 id="respira-intro-title">Respira</h1><CourseMedia />
        <h2>Chi gestisce il proprio stato, vince</h2>
        <p>La domenica sera pensi al lavoro di domani. Ti torna in mente una discussione e ti accorgi che hai la mascella stretta e le spalle sollevate. È da lì che possiamo cominciare.</p>
        <p>Il tuo stato è come ti senti in quel momento. Ci sono i pensieri che ti passano per la testa, quello che provi e ciò che senti nel corpo. Accorgertene ti aiuta a prendere un momento per scegliere come rispondere.</p>
        <section className="respiraIntroPractice" aria-labelledby="respira-practice-title">
          <h2 id="respira-practice-title">Prova adesso</h2>
          <ol>
            <li>Appoggia i piedi a terra e nota dove senti tensione.</li>
            <li>Lascia uscire l’aria senza fretta, senza forzare.</li>
            <li>Chiediti «Che cosa sto provando? Che cosa voglio fare adesso?».</li>
          </ol>
        </section>
        <p>Quando dico «chi gestisce vince», penso a quando stai per rispondere di scatto e ti prendi il tempo per scegliere le parole. Quel respiro può darti lo spazio per decidere come affrontare la situazione.</p>
        {nextHref && (
          <div className="imagineWishesActions">
            <a className="imagineWishesContinue" href={nextHref}>{nextLabel} <ArrowRight size={18} aria-hidden="true" /></a>
          </div>
        )}
      </div>
    </article>
  )
}
