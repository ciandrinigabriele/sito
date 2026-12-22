import React from 'react'
import { ImagineForm } from './ImagineWishes'
import { courseImage } from './imagine-course-images'
import './respira-intro.css'

const steps = [
  ['Riconosci', 'Fermati un istante e nota quello che stai provando. Dove lo senti nel corpo?'],
  ['Interrompi', 'Appoggia una mano sulla pancia e senti come si muove mentre respiri. Fai un’espirazione lenta, un po’ più lunga dell’inspirazione.'],
  ['Attiva', 'Ripensa a un momento in cui hai vissuto lo stato che vorresti adesso. Richiama ciò che vedevi, sentivi o percepivi.'],
  ['Ancora', 'Mentre ritrovi quella sensazione, associala a un gesto semplice da ripetere, come unire pollice e indice.'],
  ['Agisci', 'Scegli un primo passo concreto, per esempio dire la prima frase.'],
]

const stateBenefits = [
  ['A scegliere invece di reagire', 'Quando sei in balia di un’emozione, rispondi di scatto, alzi la voce o resti in silenzio quando avresti voluto parlare. Quando gestisci il tuo stato, tra quello che succede e quello che fai c’è uno spazio. In quello spazio puoi scegliere.'],
  ['A esprimere quello che sai fare', 'Puoi avere preparazione, esperienza e competenze, e bloccarti nel momento in cui servono. La tensione può rendere più difficile usare le capacità che hai già. Gestire lo stato ti aiuta a esprimerle.'],
  ['A comunicare meglio', 'Una conversazione difficile con un responsabile, un cliente o un collega va in modo diverso se la affronti con calma o con tensione. Le parole sono le stesse, cambia come arrivano.'],
  ['A ritrovare energia', 'Ci sono giornate in cui senti di non avere più forze. Saper richiamare uno stato di calma, o di grinta quando serve, ti permette di non essere sempre in balia della giornata.'],
]

export function RespiraState({ data, onSave, previousHref, previousLabel, nextHref, nextLabel }) {
  const previousSituation = data.statePracticeSituation?.trim() || data.controlCircle?.situation?.trim()
  return (
    <article className="imagineWishes imagineVision imagineCourse respiraIntro respiraExercise respiraState" aria-labelledby="imagine-exercise-title">
      <img className="imagineIntroArt" src={courseImage('respira-cinque-passaggi.webp')} width="2172" height="724"
        alt="La stessa ragazza in cinque momenti: riconosce la tensione, respira con la mano sulla pancia, richiama la sicurezza, unisce pollice e indice e sale sul palco." />
      <ImagineForm heading="h1" title="Come si gestisce uno stato"
        labels={[
          'Qual è lo stato che ti piacerebbe avere quando le cose non vanno come avevi previsto?',
          'Torna con la mente a un momento della tua vita in cui hai vissuto quello stato. Che cosa ricordi?',
        ]}
        fieldHelp={['Per esempio calma, lucidità, coraggio, energia o fiducia.', 'Scrivi quel momento con parole tue.']}
        savedEntries={[data.statePracticeTarget, data.statePracticeRecall]}
        onSave={([statePracticeTarget, statePracticeRecall]) => onSave({ statePracticeTarget, statePracticeRecall })}
        saveLabel="Salva le risposte" savedLabel="Risposte salvate."
        next={nextHref && { href: nextHref, label: nextLabel }}>
        <p>Nell’immagine, la ragazza sta per salire sul palco. Usa questa sequenza in cinque passaggi per gestire la tensione e scegliere come iniziare.</p>
        <ol className="respiraStateSteps" role="list">
          {steps.map(([title, instruction]) => (
            <li key={title}>
              <h2>{title}</h2>
              <p>{instruction}</p>
            </li>
          ))}
        </ol>
        <div className="respiraStateGuide">
          <section aria-labelledby="respira-state-meaning">
            <h2 id="respira-state-meaning">Che cosa significa gestire uno stato</h2>
            <p>Il tuo stato è come stai in un preciso momento. È fatto di tre cose che si influenzano a vicenda.</p>
            <ul>
              <li><strong>Quello che pensi</strong>, cioè le frasi che ti dici e le immagini che ti passano per la testa.</li>
              <li><strong>Quello che provi</strong>, come paura, rabbia, entusiasmo, stanchezza o calma.</li>
              <li><strong>Come stai nel corpo</strong>, dal respiro alle spalle, dalla voce all’energia.</li>
            </ul>
            <p>Cambiarne una può influenzare anche le altre. Rallentare il respiro può aiutarti a rallentare i pensieri. Dirti una frase diversa può aiutarti a sciogliere un po’ la tensione nel corpo. È per questo che uno stato si può gestire.</p>
            <div className="respiraStateExamples">
              <div>
                <h3>Gestire uno stato non significa</h3>
                <ul><li>Far finta di stare bene.</li><li>Essere sempre positivi.</li><li>Non avere paura.</li></ul>
              </div>
              <div>
                <h3>Significa</h3>
                <ul><li>Accorgerti di come stai.</li><li>Prenderti un momento.</li><li>Scegliere in quale stato vuoi affrontare quello che hai davanti.</li></ul>
              </div>
            </div>
            <p>La paura può restare. L’importante è che non sia lei a decidere al posto tuo.</p>
          </section>
          <section aria-labelledby="respira-state-purpose">
            <h2 id="respira-state-purpose">A che cosa serve</h2>
            <div className="respiraStateExamples">
              {stateBenefits.map(([title, explanation]) => <div key={title}><h3>{title}</h3><p>{explanation}</p></div>)}
            </div>
          </section>
          <section aria-labelledby="respira-state-work">
            <h2 id="respira-state-work">Perché è importante quando vuoi cambiare lavoro</h2>
            <p>Quando vuoi cambiare lavoro, lo stato in cui ti trovi può pesare sulle decisioni che prendi.</p>
            <ul>
              <li>La <strong>paura</strong> ti fa rimandare. «Non è il momento», «Alla mia età…», «E se poi va peggio?».</li>
              <li>La <strong>rabbia</strong> ti spinge a scelte di pancia, come lasciare tutto di scatto, senza un piano, solo per scappare.</li>
              <li>La <strong>stanchezza</strong> ti toglie lucidità. Fai fatica a capire che cosa vuoi e sai solo che così non va.</li>
            </ul>
            <p>In questi momenti puoi accorgerti di quanto il tuo stato stia influenzando la scelta.</p>
            <p>Per questo il metodo comincia da qui. Prima di immaginare che cosa vuoi e prima di agire, impari a gestire quello che senti. Quando ritrovi lucidità, puoi ascoltare meglio quello che desideri e scegliere il passo da fare.</p>
            <blockquote>Chi gestisce il proprio stato non ha meno paura degli altri. Ha più scelta.</blockquote>
          </section>
        </div>
        {previousSituation && <details className="imagineVisionRecall"><summary>Rileggi la situazione di lavoro che avevi già salvato</summary><p>{previousSituation}</p></details>}
      </ImagineForm>
      <div className="imagineVisionFooter"><a className="imagineWorkBack" href={previousHref}>Torna a «{previousLabel}»</a></div>
    </article>
  )
}
