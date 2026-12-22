import React from 'react'
import { ImagineForm } from './ImagineWishes'
import { courseImage } from './imagine-course-images'
import './respira-intro.css'

const interferenceLabels = ['Interferenze interne', 'Interferenze esterne', 'Quale di queste frasi pesa di più oggi?']
const interferenceHelp = [
  'Quali frasi ti ripeti quando pensi al lavoro o a un cambiamento? Scrivile come ti vengono, una per riga.',
  'Quali parole ti hanno ferito o fatto dubitare delle tue capacità? Ripensa anche a commenti di anni fa che ti tornano in mente ancora oggi. Scrivili come li ricordi, uno per riga.',
  'Rileggi le frasi che hai scritto e riportane una sola. La ritroverai in «Cambia ciò che pensi».',
]

const performanceExamples = [
  { effect: '− 80', result: 20, title: 'Quando il dialogo ti frena', phrase: '«E se mi blocco? Farò una figuraccia.»', tone: 'limiting' },
  { effect: '− 10', result: 90, title: 'Quando il dialogo ti sostiene', phrase: '«Posso prendermi un secondo. Comincio dalla prima frase.»', tone: 'supporting' },
]

export function RespiraPerformance({ saved, onSave, previousHref, previousLabel, nextHref, nextLabel }) {
  return (
    <article className="imagineWishes imagineVision imagineCourse respiraIntro respiraExercise respiraPerformance" aria-labelledby="imagine-exercise-title">
      <img className="imagineIntroArt" src={courseImage('respira-dialoghi-performance.webp')} width="2172" height="724"
        alt="La stessa donna dietro le quinte di un teatro. Prima pensa di bloccarsi e fare una figuraccia. Poi si ricorda che può prendersi un secondo e cominciare dalla prima frase." />
      <ImagineForm heading="h1" title="La performance" labels={interferenceLabels} fieldHelp={interferenceHelp}
        fieldContext={[
          <ul className="respiraInterferenceExamples" aria-label="Esempi di interferenze interne">
            <li><strong>Le frasi che ti sminuiscono</strong><span>«Sono troppo grande per cambiare lavoro.» «Non sono capace.»</span></li>
            <li><strong>Le metafore che ti fanno sentire senza via d’uscita</strong><span>«Sono in un vicolo cieco.» «Ho le mani legate.»</span></li>
            <li><strong>Le lamentele su ciò che non controlli</strong><span>«Tanto qui promuovono sempre gli stessi.» «Il mio capo non cambierà mai.»</span></li>
          </ul>,
          <>
            <ul className="respiraInterferenceExamples" aria-label="Esempi di interferenze esterne">
              <li><strong>Le parole che ti sono rimaste addosso</strong><span>«Vola basso.» «Con quell’idea non andrai da nessuna parte.» «Alla tua età, chi vuoi che ti assuma?»</span></li>
            </ul>
            <aside className="respiraInterferenceNote">
              <strong>Le parole degli altri non sono sotto il tuo controllo</strong>
              <p>A volte una critica nasce dall’invidia o dalla delusione di chi ha provato a fare un passo simile e non c’è riuscito. Altre volte nasce dalla paura o dalla preoccupazione di chi parla. Tu puoi scegliere quanto peso dare a quelle parole e come rispondere.</p>
            </aside>
          </>,
          null,
        ]}
        numberFields={false} savedEntries={saved} onSave={onSave} saveLabel="Salva le risposte" savedLabel="Risposte salvate."
        next={nextHref && { href: nextHref, label: nextLabel }}>
        <p className="respiraPerformanceLead">Sta per salire sul palco. La preparazione è la stessa in entrambe le scene. Cambia quello che si dice un attimo prima di cominciare.</p>
        <section className="respiraPerformanceFormula" aria-labelledby="respira-formula-title">
          <h2 id="respira-formula-title">Il tuo potenziale</h2>
          <p>Il potenziale è ciò che puoi mettere in campo. La performance è ciò che riesci a esprimere in quel momento. Il tuo dialogo interno può frenarti oppure darti una spinta. I numeri qui sotto sono solo un esempio per capire l’idea, non una misura.</p>
          <p className="respiraPerformanceRule">Performance = Potenziale − Interferenze</p>
          <div className="respiraPerformancePair">
            {performanceExamples.map(({ effect, result, title, phrase, tone }) => (
              <div className="respiraPerformanceExample" data-tone={tone} key={tone}>
                <h3>{title}</h3>
                <p className="respiraPerformanceEquation"><span>100 {effect} =</span> <strong>{result}</strong></p>
                <div className="respiraPerformanceMeter" aria-hidden="true">
                  <span style={{ width: `${result}%` }} />
                </div>
                <p className="respiraPerformancePhrase">{phrase}</p>
              </div>
            ))}
          </div>
          <p className="respiraPerformanceNeutral"><strong>Quando l’interferenza si azzera, 100 − 0 = 100.</strong> Puoi togliere ciò che ti impedisce di esprimere quello che sai già fare.</p>
        </section>
        <h2>Riconosci le tue interferenze</h2>
        <p>Pensa a una situazione di lavoro in cui qualcosa ti frena. Parti dalle parole che ricordi, anche se ti sembrano banali.</p>
      </ImagineForm>
      <div className="imagineVisionFooter"><a className="imagineWorkBack" href={previousHref}>Torna a «{previousLabel}»</a></div>
    </article>
  )
}
