import React from 'react'
import { ImagineForm } from './ImagineWishes'
import { courseImage } from './imagine-course-images'
import { saveThoughtFields, thoughtFields } from './course-answers'
import './respira-intro.css'

const reflections = [
  ['Il pensiero che la mette in difficoltà', ['Non sarò capace.', 'E se sbaglio?', 'Perché proprio io?']],
  ['Il pensiero che la aiuta a prepararsi', ['Wow, un’occasione per crescere!', 'Mi preparo e do il meglio.', 'Se sbaglio, imparo.']],
]

export function RespiraThoughts({ data, onSave, previousHref, previousLabel, nextHref, nextLabel }) {
  const situation = data.statePracticeSituation?.trim() || data.controlCircle?.situation
  const [internal, external, heaviest] = data.performanceInterferences ?? []
  return (
    <article className="imagineWishes imagineVision imagineCourse respiraIntro respiraExercise" aria-labelledby="imagine-exercise-title">
      <img className="imagineIntroArt" src={courseImage('respira-nuovo-incarico.webp')} width="2172" height="724"
        alt="La ragazza legge sul telefono che le è stato affidato un incarico. Nei due riflessi della finestra si vede prima preoccupata e poi incuriosita." />
      <ImagineForm heading="h1" title="Cambia ciò che pensi e cambi come ti senti"
        labels={['La situazione di lavoro', 'Quale frase ti è passata per la testa in quel momento?', 'Che cosa hai provato in quella situazione?', 'Quale altra lettura, credibile per te, è possibile?', 'Che cosa provi con questa nuova lettura?']}
        numberFields={false}
        savedEntries={thoughtFields(data.thoughtExercise, { situation, heaviest })}
        onSave={(entries) => onSave(saveThoughtFields(entries))}
        saveLabel="Salva le risposte" savedLabel="Risposte salvate."
        next={nextHref && { href: nextHref, label: nextLabel }}>
        <p>La ragazza riceve un messaggio di lavoro. <strong>«Da domani ti affido un nuovo incarico.»</strong></p>
        <div className="respiraPerformancePair">
          {reflections.map(([title, lines]) => (
            <section key={title}>
              <h2>{title}</h2>
              <ul>{lines.map((line) => <li key={line}>«{line}»</li>)}</ul>
            </section>
          ))}
        </div>
        <p>L’incarico è lo stesso. Quando si dice «Non sarò capace», la ragazza sente il peso della paura. Quando pensa «Mi preparo», trova qualcosa che può fare. Una lettura diversa può cambiare come vivi la situazione e il modo in cui scegli di affrontarla.</p>
        <p><strong>Prova con una situazione tua.</strong> {situation?.trim()
          ? 'Puoi partire da quella che hai già scritto o cambiarla. '
          : 'Indica un momento di lavoro che ti è rimasto in mente. '}
          Ripensa alla frase che ti ha condizionato e cerca una lettura alternativa che senti credibile.</p>
        {(internal?.trim() || external?.trim() || heaviest?.trim()) && (
          <details className="imagineVisionRecall">
            <summary>Rileggi le frasi che hai salvato nella Performance</summary>
            {internal?.trim() && <div className="imaginePreviousAnswer"><strong>Quello che ti dici</strong><p>{internal}</p></div>}
            {external?.trim() && <div className="imaginePreviousAnswer"><strong>Quello che senti dagli altri</strong><p>{external}</p></div>}
            {heaviest?.trim() && <div className="imaginePreviousAnswer"><strong>La frase che pesa di più</strong><p>{heaviest}</p></div>}
          </details>
        )}
      </ImagineForm>
      <div className="imagineVisionFooter"><a className="imagineWorkBack" href={previousHref}>Torna a «{previousLabel}»</a></div>
    </article>
  )
}
