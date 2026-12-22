import React from 'react'
import { ImagineForm } from './ImagineWishes'
import { courseImage } from './imagine-course-images'
import './respira-intro.css'

const questions = [
  'Quale esperienza del passato ti ha fatto sentire capace, e che cosa puoi usarne oggi?',
  'Quale insegnamento ti porti da un’esperienza difficile?',
  'Che cosa vuoi lasciare andare?',
]

const guidance = [
  'Ripensa a qualcosa che ti è riuscito bene: una capacità, un atteggiamento, una scelta.',
  'Se oggi ti trovassi in una situazione simile, che cosa faresti diversamente?',
  'Qui scrivi ciò che oggi potrebbe ostacolarti. Un rancore, un rimpianto, un rimorso o uno di quei «se avessi fatto…» a cui continui a tornare.',
]

export function RespiraPast({ saved, onSave, previousHref, previousLabel, nextHref, nextLabel }) {
  return (
    <article className="imagineWishes imagineVision imagineCourse respiraIntro respiraExercise respiraPast" aria-labelledby="imagine-exercise-title">
      <img className="imagineIntroArt respiraPastArt" src={courseImage('respira-passato-presente-futuro.webp')} width="2172" height="724"
        alt="La ragazza è seduta davanti a una grande finestra. A sinistra ci sono una città del passato, penna e calamaio. Al centro si vede la città di oggi. A destra si vedono una città futuristica e uno schermo olografico." />
      <ImagineForm
        heading="h1"
        title="Prima di partire, facciamo il punto sul passato"
        labels={questions}
        fieldHelp={guidance}
        savedEntries={saved}
        onSave={onSave}
        saveLabel="Salva le risposte"
        savedLabel="Risposte salvate."
        next={{ href: nextHref, label: nextLabel }}
        closing={<blockquote className="respiraPastQuote">Il passato è un ottimo consigliere ma un pessimo veggente.</blockquote>}
      >
        <p className="respiraPastSubtitle">Accetta il passato. Vivi il presente. Pianifica il futuro.</p>
        <p>Quello che è successo fa parte della tua storia. Oggi puoi scegliere quali ricordi custodire, quali insegnamenti usare e a quali pensieri dare meno spazio. Prenditi qualche minuto per scriverlo. Da qui puoi decidere come vivere il presente e come preparare il futuro.</p>
      </ImagineForm>
      <div className="imagineVisionFooter"><a className="imagineWorkBack" href={previousHref}>Torna a «{previousLabel}»</a></div>
    </article>
  )
}
