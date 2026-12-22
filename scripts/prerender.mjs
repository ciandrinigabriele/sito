import fs from 'node:fs'
import path from 'node:path'
import { agisciPages, imagineGoalControlPage, imagineIdentityPage, imagineObjectivePage, imagineTethersPage, legacyImagineControlPath, legacyImagineResultPath, legacyImagineValuesPath, legacyRespiraControlPath } from '../src/imagine-course-data.js'
import { socialVideoPosts, videoForPath, videoSchemaFor } from '../src/data/social-videos.js'
import { coursePrice, coursePurchaseLink } from '../src/course-offers.js'
import { coursePage, coursePageOffers, coursePagePhases, coursePageQuestions } from '../src/course-page-data.js'
import { compassFaq, compassIncluded, compassLead, compassPrice, compassSaleDescription, compassSaleHref, compassSaleImage, compassSaleMethod, compassSalePath, compassSaleTitle, compassTime } from '../src/compass/compass-sales-copy.js'
import { bookingUrl, meeting } from '../src/lead-meeting.js'
import {
  DEFAULT_SOCIAL_IMAGE,
  HOME_DESCRIPTION,
  HOME_TITLE,
  homeFeaturedArticles,
  imageForItem,
  optimizedHtmlFor,
  pageHeadingFor,
  seoDescriptionFor,
  seoTitleFor,
} from '../src/data/seo-meta.js'

const root = process.cwd()
const dist = path.join(root, 'dist')
const content = [...socialVideoPosts, ...JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'wordpress-content.json'), 'utf8'))]
const inventory = JSON.parse(fs.readFileSync(path.join(root, 'src', 'data', 'wordpress-inventory.json'), 'utf8'))
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const origin = 'https://gabrieleciandrini.com'
const isProduction = process.env.VERCEL_ENV === 'production'
const defaultImage = `${origin}${DEFAULT_SOCIAL_IMAGE}`

const escapeHtml = (value = '') => String(value)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')

const normalizeRoute = (value) => {
  const route = value.startsWith('/') ? value : `/${value}`
  return route === '/' ? route : `${route.replace(/\/+$/, '')}/`
}

const nav = `
  <header>
    <a href="${origin}/">Gabriele Ciandrini</a>
    <nav aria-label="Navigazione principale">
      <a href="${origin}/metodo-respira-immagina-agisci/">Metodo</a>
      <a href="${origin}/libro-respira-immagina-agisci/">Il libro</a>
      <a href="${origin}/about-2/">Chi sono</a>
      <a href="${origin}/articoli/">Articoli</a>
      <a href="${origin}/ruota-della-vita/">Ruota della Vita</a>
      <a href="${origin}/cambia-direzione/">Prima sessione gratuita</a>
    </nav>
  </header>`

const footer = `
  <footer>
    <p>Gabriele Ciandrini, coach per il cambiamento professionale ad Ancona e online in tutta Italia.</p>
    <a href="${origin}/contatti/">Contatti</a>
    <a href="${origin}/ruota-della-vita/">Ruota della Vita</a>
    <a href="${origin}/privacy-policy/">Privacy Policy</a>
    <a href="${origin}/cookie-policy/">Cookie Policy</a>
    <a href="https://www.facebook.com/coachgabrieleciandrini">Facebook</a>
  </footer>`

const homeBody = `
  ${nav}
  <main>
    <p>Per chi vuole cambiare davvero la propria vita lavorativa</p>
    <h1>Non ti senti più al tuo posto nel lavoro?</h1>
    <p>Ti aiuto a far riemergere desideri, sogni e ambizioni messi da parte e a trasformarli, passo dopo passo, in una vita lavorativa più tua.</p>
    <section>
      <h2>Il blocco non è una colpa: è qualcosa da comprendere</h2>
      <p>Se continui a rimandare, forse la paura di perdere ciò che hai costruito sta coprendo quello che desideri davvero.</p>
      <a href="${origin}/2026/07/29/il-blocco-non-e-una-colpa-cambiare-lavoro/">Scopri le sette domande che sbloccano la scelta</a>
    </section>
    <section>
      <h2>Un percorso unico: dalla confusione a una direzione che puoi costruire</h2>
      <p>Un percorso individuale per cambiare lavoro, crescere come dipendente o preparare un progetto indipendente. Ad Ancona e online in tutta Italia.</p>
      <ol>
        <li><strong>Fermati e fai chiarezza.</strong> Mettiamo a fuoco cosa ti pesa e cosa vuoi proteggere.</li>
        <li><strong>Costruisci la direzione.</strong> Trasformiamo valori e capacità in possibilità concrete.</li>
        <li><strong>Prepara il passaggio.</strong> Definiamo priorità, risorse, tempi e azioni.</li>
      </ol>
    </section>
    <section>
      <h2>Respira. Immagina. Agisci.</h2>
      <p>Prima impari a gestire quello che senti. Poi torni a chiederti che cosa vuoi davvero. Infine cominci a trasformarlo in qualcosa di concreto.</p>
      <a href="${origin}/metodo-respira-immagina-agisci/">Scopri il metodo completo</a>
    </section>
    <section>
      <h2>Non insegno il cambiamento. L’ho attraversato.</h2>
      <p>Impresa di famiglia, fabbrica, autobus, personal training, studio privato, coaching: ho cambiato lavoro più volte senza affidare il futuro al caso.</p>
      <a href="${origin}/about-2/">Leggi la storia delle mie svolte</a>
    </section>
    <section>
      <h2>Uno spazio per fermarti. E ripartire.</h2>
      <p>Ricevo nel mio studio ad Ancona e lavoro online con persone in tutta Italia. Il primo incontro serve a capire se e come posso aiutarti, senza pressioni.</p>
      <a href="${origin}/cambiare-lavoro-ancona/">Scopri il percorso per cambiare lavoro ad Ancona</a>
      <a href="${origin}/coach-cambiamento-professionale-online/">Scopri il coaching online</a>
    </section>
    <section>
      <h2>Idee che non durano cinque minuti.</h2>
      <p>Riflessioni e strumenti pratici su lavoro, identità, paure, obiettivi e cambiamento.</p>
      <ul>${homeFeaturedArticles.map(([title, url]) => `<li><a href="${origin}${url}">${escapeHtml(title)}</a></li>`).join('')}</ul>
      <a href="${origin}/articoli/">Esplora tutti gli articoli</a>
    </section>
    <section>
      <h2>Partiamo da una domanda concreta</h2>
      <p>Che cosa desideri veramente costruire nella tua vita lavorativa?</p>
      <a href="${origin}/cambia-direzione/">Prima sessione di coaching gratuita</a>
    </section>
    <section>
      <h2>Uno strumento per osservare la situazione completa</h2>
      <p>La Ruota della Vita aiuta a leggere lavoro, salute, relazioni, tempo e crescita prima di scegliere da dove ripartire.</p>
      <a href="${origin}/ruota-della-vita/">Scopri la Ruota della Vita</a>
      <a href="${origin}/cambia-direzione/">Apri la guida gratuita e prepara la tua sessione</a>
    </section>
    <section>
      <h2>Che cosa conta davvero per te nel lavoro?</h2>
      <p>La Bussola dei Valori è un percorso guidato per mettere in ordine i tuoi valori e capire quali condizioni vuoi ritrovare nel tuo prossimo lavoro o progetto. Ti servono circa 45–60 minuti e puoi farla in più volte.</p>
      <a href="${origin}/bussola-dei-valori/">Scopri la Bussola dei Valori</a>
    </section>
  </main>
  ${footer}`

const bookBody = `
  ${nav}
  <main>
    <p>Il libro di Gabriele Ciandrini</p>
    <h1>Respira. Immagina. Agisci.</h1>
    <p>Una storia vera di difficoltà, rinascita e trasformazione. La radice concreta del metodo che oggi applico al cambiamento professionale.</p>
    <img src="/media/book-cover.jpg" width="640" height="1024" alt="Copertina del libro Respira Immagina Agisci di Gabriele Ciandrini">
    <h2>Non un libro motivazionale. Una storia trasformata in metodo.</h2>
    <p>Il libro racconta le tre azioni che hanno permesso a Gabriele di trasformare difficoltà e cambiamenti in opportunità concrete.</p>
    <h2>Le tre azioni</h2>
    <ol><li>Respira: gestisci il tuo stato emotivo.</li><li>Immagina: fai riemergere desideri e ambizioni messi da parte.</li><li>Agisci: trasformali in scelte e passi concreti.</li></ol>
    <a href="https://amzn.eu/d/0ec3bLMb">Acquista Respira. Immagina. Agisci. su Amazon</a>
  </main>
  ${footer}`

const aboutBody = `
  ${nav}
  <main>
    <p>La storia professionale di Gabriele Ciandrini</p>
    <h1>Ho cambiato lavoro più volte. Mai con un salto nel vuoto.</h1>
    <p>Dall’impresa di famiglia alla fabbrica, dagli autobus al personal training e al coaching: ogni passaggio ha protetto qualcosa di importante e preparato quello successivo. Oggi aiuto chi non si sente più al proprio posto nel lavoro a costruire una vita lavorativa più sua.</p>
    <h2>Le svolte</h2>
    <ol>
      <li>2000: chiudo l’impresa di famiglia e torno a scegliere.</li>
      <li>2001: entro in fabbrica e uso la stabilità per preparare il futuro.</li>
      <li>2003: lascio la fabbrica e inizio dal basso in palestra.</li>
      <li>2004–2008: lavoro come autista, studio e seguo clienti fino a diventare autonomo.</li>
      <li>2011: apro Personal Training Lab ad Ancona.</li>
      <li>2015: integro coaching e PNL nel mio metodo.</li>
    </ol>
    <h2>Non devi lasciare tutto domani</h2>
    <p>Devi smettere di lasciare al caso il tuo domani. Un lavoro ponte, una competenza nuova e un piano possono creare lo spazio per scegliere.</p>
    <h2>Il lavoro sulla persona</h2>
    <p>Il mio percorso comprende anche anni di lavoro individuale su movimento, postura e consapevolezza corporea.</p>
    <a href="${origin}/about-2/fitness-coach/">Scopri il percorso Fitness e Postura</a>
    <a href="https://wa.me/393497759350">Raccontami dove sei nella tua storia</a>
  </main>
  ${footer}`

const privacyBody = `
  ${nav}
  <main>
    <article>
      <p>Trasparenza e protezione dei dati</p>
      <h1>Privacy Policy</h1>
      <p>Ultimo aggiornamento: 3 settembre 2026.</p>
      <p>Questa informativa spiega quali dati personali vengono trattati quando visiti gabrieleciandrini.com, invii una richiesta o chiedi di ricevere una risorsa gratuita.</p>
      <h2>Titolare del trattamento</h2>
      <p>Gabriele Ciandrini, P. IVA 02815060423, Corso Amendola 28, 60123 Ancona, Italia. E-mail: ciandrini.gabriele@gmail.com.</p>
      <h2>Dati trattati e finalità</h2>
      <p>Il modulo di contatto raccoglie nome, e-mail e messaggio. Il modulo per le risorse gratuite raccoglie nome, e-mail, risorsa richiesta e dati di provenienza della visita per consegnare il materiale e rispondere alla richiesta. La richiesta non comporta l'iscrizione automatica a una newsletter.</p>
      <h2>Conservazione e fornitori</h2>
      <p>I dati vengono conservati per il tempo necessario a gestire il contatto e, di regola, non oltre 12 mesi. Vercel fornisce l’hosting e Supabase la banca dati dei moduli.</p>
      <h2>Diritti</h2>
      <p>Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità o opposizione scrivendo a ciandrini.gabriele@gmail.com. Puoi inoltre proporre reclamo al Garante per la protezione dei dati personali.</p>
    </article>
  </main>
  ${footer}`

const cookieBody = `
  ${nav}
  <main>
    <article>
      <p>Trasparenza e protezione dei dati</p>
      <h1>Cookie Policy</h1>
      <p>Ultimo aggiornamento: 7 settembre 2026.</p>
      <p>Il sito non utilizza cookie pubblicitari, Meta Pixel, Google Analytics o altri strumenti di profilazione.</p>
      <h2>Strumenti tecnici utilizzati</h2>
      <p>Il valore di sessionStorage ria-intro-seen ricorda che l’animazione iniziale è già stata mostrata nella scheda corrente. Il valore di localStorage ria-workbook-state-v1 salva nel dispositivo la bozza della guida avviata volontariamente, fino all’invio, alla scelta “Ricomincia” o alla cancellazione dei dati del sito. La bozza non viene trasmessa finché l’utente non seleziona il pulsante finale di invio.</p>
      <h2>Perché non compare il banner</h2>
      <p>Poiché il sito utilizza soltanto strumenti tecnici o richiesti direttamente dall’utente, non è richiesto un banner di consenso preventivo. Se verranno introdotti strumenti non necessari, saranno bloccati fino alla scelta dell’utente e verrà aggiunto un pannello per accettare, rifiutare o modificare le preferenze.</p>
      <p>Per maggiori informazioni consulta la <a href="${origin}/privacy-policy/">Privacy Policy</a>.</p>
    </article>
  </main>
  ${footer}`

const landingBody = `
  <header><a href="${origin}/">Gabriele Ciandrini</a></header>
  <main>
    <p>Incontro conoscitivo online</p>
    <h1>${meeting.heading} ${meeting.accent}</h1>
    <p>${meeting.intro}</p>
    <a href="${bookingUrl}">${meeting.action}</a>
    <p>30 minuti online · Gratuito e senza impegno</p>
    <img src="${origin}${meeting.portrait}" alt="Gabriele Ciandrini" />
    <section><h2>Come si svolge l’incontro</h2>${meeting.steps.map(({ title, text }) => `<article><h3>${title}</h3><p>${text}</p></article>`).join('')}</section>
    <section><h2>Prima di prenotare</h2><p>Apri il calendario e scegli uno degli orari disponibili. Dopo la prenotazione, controlla l’e-mail di conferma per i dettagli dell’incontro.</p><p id="guida">Se preferisci arrivare con qualche appunto, puoi <a href="${origin}/workbook-stato-attuale/">compilare la guida gratuita di preparazione</a>.</p></section>
  </main>
  ${footer}`

const courseCheckoutEnabled = process.env.VITE_CLIENT_CHECKOUT_ENABLED === 'true'
const valuesCompassSalesBody = `
  <header><a href="${origin}/">Gabriele Ciandrini</a><a href="#acquista">Scopri la Bussola</a></header>
  <main>
    <h1>${compassSaleTitle}</h1><p>${escapeHtml(compassLead)}</p>
    <img src="${origin}${compassSaleImage}" alt="Una bussola dorata e un sentiero luminoso verso un faro" />
    <section><h2>Come funziona</h2>${compassSaleMethod.map(([title, copy]) => `<article><h3>${escapeHtml(title)}</h3><p>${escapeHtml(copy)}</p></article>`).join('')}</section>
    <section><h2>Che cosa ricevi</h2><p>${escapeHtml(compassTime)}</p><ul>${compassIncluded.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>
    <section id="acquista"><h2>Dai un ordine a quello che conta</h2><p><strong>${compassPrice}</strong> · Pagamento unico</p><a href="${escapeHtml(compassSaleHref(courseCheckoutEnabled))}">${courseCheckoutEnabled ? 'Acquista la Bussola' : 'Acquista via WhatsApp'}</a></section>
    <section><h2>Domande frequenti</h2>${compassFaq.map(([question, answer]) => `<article><h3>${escapeHtml(question)}</h3><p>${escapeHtml(answer)}</p></article>`).join('')}</section>
  </main>
  ${footer}`

const socialHubBody = `
  <header><a href="${origin}/">Gabriele Ciandrini</a><p>Coach per il cambiamento professionale</p></header>
  <main>
    <p>Da dove vuoi iniziare?</p>
    <h1>Il primo passo non è cambiare lavoro.</h1>
    <p>È capire con chiarezza dove sei e quale direzione vuoi costruire.</p>
    <section>
      <h2>Le risorse per iniziare</h2>
      <article>
        <p>Inizia da qui</p>
        <h3><a href="${origin}/cambia-direzione/?utm_source=instagram&amp;utm_medium=social&amp;utm_campaign=profilo">Guida gratuita</a></h3>
        <p>Fai chiarezza sul tuo punto di partenza e preparati alla sessione gratuita.</p>
      </article>
      <article>
        <p>La mia esperienza</p>
        <h3><a href="${origin}/about-2/?utm_source=instagram&amp;utm_medium=social&amp;utm_campaign=profilo">Conosci la mia storia</a></h3>
        <p>I cambiamenti di lavoro, le ripartenze e il percorso che mi ha portato fin qui.</p>
      </article>
      <article>
        <p>Respira. Immagina. Agisci.</p>
        <h3><a href="https://amzn.eu/d/0ec3bLMb">Scopri il mio libro</a></h3>
        <p>La mia storia completa e un invito concreto a trasformare le difficoltà in direzione.</p>
      </article>
    </section>
    <section>
      <h2>Vuoi parlarmi direttamente?</h2>
      <a href="https://wa.me/393497759350?text=Ciao%20Gabriele%2C%20vorrei%20capire%20meglio%20il%20percorso%20per%20il%20cambiamento%20professionale.">Scrivimi su WhatsApp</a>
    </section>
  </main>
  ${footer}`

const proposalBody = `
  <header><a href="${origin}/">Gabriele Ciandrini</a><a href="${origin}/downloads/proposta-percorso-cambiamento-professionale-gabriele-ciandrini.pdf">Scarica il PDF</a></header>
  <main>
    <p>Proposta personale e riservata</p>
    <h1>Non devi mollare tutto. Devi costruire il passaggio.</h1>
    <p>Con Respira. Immagina. Agisci. proteggiamo la tua base attuale, definiamo il lavoro che desideri e prepariamo il ponte per raggiungerlo senza salti nel vuoto.</p>
    <a href="https://wa.me/393497759350?text=Ciao%20Gabriele%2C%20vorrei%20iniziare%20il%20percorso%20di%20cambiamento%20professionale.">Voglio iniziare</a>
    <section><h2>Hai già fatto qualcosa di importante: ti sei fermato ad ascoltarti.</h2><p>La guida di preparazione e la prima sessione online sono incluse gratuitamente.</p></section>
    <section><h2>Il cambiamento non comincia lasciando il lavoro. Comincia costruendo una base per quello nuovo.</h2><ul><li>Se hai già un lavoro, lo mantieni mentre prepari e verifichi il nuovo.</li><li>Se ti serve reddito subito, cerchiamo anche un lavoro-ponte.</li><li>Se hai una reale autonomia economica, possiamo accelerare con criterio.</li></ul><p>Dal presente al lavoro desiderato attraverso un passaggio protetto, costruito sulla situazione reale.</p></section>
    <section><h2>Tre sessioni per costruire la strada, non per spingerti a saltare.</h2><ol><li>Respira: fotografiamo la situazione e definiamo la base di sicurezza da proteggere.</li><li>Immagina: costruiamo il lavoro desiderato e ne verifichiamo la compatibilità con la vita reale.</li><li>Agisci: prepariamo il ponte con prove, risorse, tempi e soglie prima del passaggio.</li></ol><p>Ogni sessione individuale dura da 60 a 120 minuti, in base al lavoro previsto per la singola fase.</p></section>
    <section><h2>Hai il mio supporto anche durante il percorso.</h2><p>Puoi scrivere su WhatsApp quando emerge un dubbio, un blocco o una decisione da chiarire. Gabriele risponderà appena possibile, compatibilmente con gli impegni professionali.</p></section>
    <section><h2>La proposta riservata</h2><p>Valore delle tre sessioni: <s>600 euro</s>. Proposta: <strong>497 euro</strong>. Risparmio: 103 euro.</p><p>Sono inclusi guida personale, prima sessione conoscitiva gratuita, tre sessioni individuali da 60 a 120 minuti e supporto WhatsApp durante il percorso.</p><a href="https://wa.me/393497759350?text=Ciao%20Gabriele%2C%20vorrei%20iniziare%20il%20percorso%20di%20cambiamento%20professionale.">Parliamone su WhatsApp</a></section>
  </main>
  ${footer}`

const thankYouBody = `
  <header><a href="${origin}/">Gabriele Ciandrini</a></header>
  <main>
    <p>La prima azione è compiuta</p>
    <h1>La tua fotografia è pronta.</h1>
    <p>La copia personale delle risposte viene inviata via e-mail dopo la compilazione della guida online.</p>
    <a href="${origin}/workbook-stato-attuale/">Apri la guida online</a>
    <section><h2>Vuoi confrontare le tue risposte?</h2><p>Richiedi un primo incontro conoscitivo per partire dalla tua situazione reale.</p><a href="https://wa.me/393497759350">Richiedi il primo incontro</a></section>
  </main>
  ${footer}`

const workbookBody = `
  <header><a href="${origin}/">Gabriele Ciandrini</a><a href="${origin}/cambia-direzione/">Esci dalla guida</a></header>
  <main>
    <p>Prima di cambiare direzione</p>
    <h1>Fai chiarezza sul tuo punto di partenza.</h1>
    <p>Sei domande essenziali, organizzate in cinque passaggi, per mettere ordine nella situazione che stai vivendo e arrivare preparato alla sessione gratuita di orientamento professionale.</p>
    <section><h2>Il punto di partenza</h2><p>Descrivi che cosa sta accadendo oggi e che cosa non ti fa più stare bene nel lavoro.</p></section>
    <section><h2>Ciò che ti trattiene</h2><p>Riconosci che cosa ti ha fatto rimanere finora nella situazione attuale.</p></section>
    <section><h2>Una direzione possibile</h2><p>Porta alla sessione sogni, interessi, esperienze e il nodo professionale da cui vuoi partire.</p></section>
    <p>Le risposte restano salvate sul dispositivo fino all’invio. Il riepilogo personale viene inviato via e-mail per preparare la sessione.</p>
  </main>
  ${footer}`

const articlesBody = `
  ${nav}
  <main>
    <h1>Articoli sul cambiamento professionale</h1>
    <p>Idee e strumenti concreti per cambiare lavoro, superare i blocchi e costruire una direzione professionale più coerente.</p>
    <h2>Guide e approfondimenti recenti</h2>
    <ol>
      ${content
        .filter((item) => item.type === 'post')
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .map((item) => `<li><a href="${origin}${item.path}">${escapeHtml(item.title)}</a>${item.excerpt ? ` — ${escapeHtml(item.excerpt)}` : ''}</li>`)
        .join('\n')}
    </ol>
  </main>
  ${footer}`

const contentBody = (item) => `
  ${nav}
  <main>
    <article>
      <header>
        <p>${item.type === 'post' ? 'Idee per il cambiamento professionale' : 'Percorsi e strumenti'}</p>
        <h1>${escapeHtml(pageHeadingFor(item))}</h1>
        ${item.date ? `<time datetime="${escapeHtml(item.date)}">${escapeHtml(item.date)}</time>` : ''}
      </header>
      ${optimizedHtmlFor(item)}
    </article>
    <aside>
      <h2>${item.slug === 'cambiare-lavoro-ancona' ? 'Metti a fuoco il tuo primo passo.' : 'Facciamo chiarezza insieme'}</h2>
      ${item.slug === 'cambiare-lavoro-ancona' ? '<p>Partiamo da cosa ti pesa oggi, da cosa vuoi trovare nel prossimo lavoro e da quali alternative puoi esplorare.</p>' : ''}
      <a href="${origin}/cambia-direzione/">Prima sessione di coaching gratuita</a>
      ${item.type === 'post' && /cambiar[ei]-lavoro|cambiamento-professionale/.test(item.slug) ? `<p><a href="${origin}/cambiare-lavoro-ancona/">Scopri il percorso per cambiare lavoro ad Ancona</a></p>` : ''}
    </aside>
  </main>
  ${footer}`

const schemaFor = ({ route, title, description, type, date, image = defaultImage }) => {
  const url = `${origin}${route}`
  const base = {
    '@context': 'https://schema.org',
    '@type': type === 'article' ? 'Article' : 'WebPage',
    name: title,
    headline: title,
    description,
    url,
    inLanguage: 'it-IT',
    image,
    isPartOf: { '@type': 'WebSite', name: 'Gabriele Ciandrini', url: origin },
    author: { '@type': 'Person', name: 'Gabriele Ciandrini', url: `${origin}/about-2/` },
    publisher: { '@type': 'Person', name: 'Gabriele Ciandrini', url: origin },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
  }
  if (type === 'article' && date) base.datePublished = date
  return base
}

const breadcrumbSchemaFor = ({ route, title, type }) => {
  const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` }]
  if (type === 'article') {
    items.push({ '@type': 'ListItem', position: 2, name: 'Articoli', item: `${origin}/articoli/` })
  }
  if (route !== '/') {
    items.push({ '@type': 'ListItem', position: items.length + 1, name: title, item: `${origin}${route}` })
  }
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items }
}

const replaceOrInsertMeta = (html, selector, tag) => {
  if (selector.test(html)) return html.replace(selector, tag)
  return html.replace('</head>', `    ${tag}\n  </head>`)
}

const render = ({ route, title, description, body, type = 'website', date = null, image = defaultImage, extraSchema = null, robots = null }) => {
  const normalizedRoute = normalizeRoute(route)
  const canonical = `${origin}${normalizedRoute}`
  const schemas = [
    schemaFor({ route: normalizedRoute, title, description, type, date, image }),
    breadcrumbSchemaFor({ route: normalizedRoute, title, type }),
  ]
  if (extraSchema) schemas.push(extraSchema)

  let html = template
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*"\s*\/?>/i, `<meta name="description" content="${escapeHtml(description)}" />`)
    .replace(/<meta property="og:type" content="[^"]*"\s*\/?>/i, `<meta property="og:type" content="${type}" />`)
    .replace(/<meta property="og:title" content="[^"]*"\s*\/?>/i, `<meta property="og:title" content="${escapeHtml(title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*"\s*\/?>/i, `<meta property="og:description" content="${escapeHtml(description)}" />`)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i, '')
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)

  html = replaceOrInsertMeta(html, /<meta property="og:url" content="[^"]*"\s*\/?>/i, `<meta property="og:url" content="${canonical}" />`)
  html = replaceOrInsertMeta(html, /<meta property="og:image" content="[^"]*"\s*\/?>/i, `<meta property="og:image" content="${image}" />`)
  html = replaceOrInsertMeta(html, /<meta name="twitter:title" content="[^"]*"\s*\/?>/i, `<meta name="twitter:title" content="${escapeHtml(title)}" />`)
  html = replaceOrInsertMeta(html, /<meta name="twitter:description" content="[^"]*"\s*\/?>/i, `<meta name="twitter:description" content="${escapeHtml(description)}" />`)
  html = replaceOrInsertMeta(html, /<meta name="twitter:image" content="[^"]*"\s*\/?>/i, `<meta name="twitter:image" content="${image}" />`)
  html = replaceOrInsertMeta(html, /<link rel="canonical" href="[^"]*"\s*\/?>/i, `<link rel="canonical" href="${canonical}" />`)
  html = replaceOrInsertMeta(
    html,
    /<meta name="robots" content="[^"]*"\s*\/?>/i,
    robots
      ? `<meta name="robots" content="${robots}" />`
      : isProduction
      ? '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />'
      : '<meta name="robots" content="noindex, nofollow" />',
  )
  if (date) {
    html = replaceOrInsertMeta(html, /<meta property="article:published_time" content="[^"]*"\s*\/?>/i, `<meta property="article:published_time" content="${escapeHtml(date)}" />`)
  }
  html = html.replace('</head>', `${schemas.map((schema) => `    <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`).join('\n')}\n  </head>`)

  const target = normalizedRoute === '/' ? dist : path.join(dist, ...normalizedRoute.split('/').filter(Boolean))
  fs.mkdirSync(target, { recursive: true })
  fs.writeFileSync(path.join(target, 'index.html'), html)
}

render({
  route: '/',
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  body: homeBody,
  extraSchema: {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Gabriele Ciandrini',
    description: 'Aiuta chi non si sente più al proprio posto nel lavoro a ritrovare ciò che desidera davvero e trasformarlo in passi concreti',
    url: `${origin}/`,
    telephone: '+393497759350',
    areaServed: ['Ancona', 'Italia'],
    sameAs: ['https://www.facebook.com/coachgabrieleciandrini'],
  },
})

render({
  route: '/articoli/',
  title: 'Articoli sul cambiamento professionale | Gabriele Ciandrini',
  description: 'Idee e strumenti concreti per chi non si sente più al proprio posto nel lavoro e vuole costruire una vita lavorativa più sua.',
  body: articlesBody,
})

render({
  route: '/libro-respira-immagina-agisci/',
  title: 'Respira. Immagina. Agisci. | Il libro di Gabriele Ciandrini',
  description: 'Scopri Respira. Immagina. Agisci., il libro di Gabriele Ciandrini: una storia vera di difficoltà, rinascita e trasformazione diventata un metodo concreto.',
  body: bookBody,
  type: 'book',
  extraSchema: {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: 'Respira. Immagina. Agisci.',
    author: { '@type': 'Person', name: 'Gabriele Ciandrini' },
    inLanguage: 'it',
    url: `${origin}/libro-respira-immagina-agisci/`,
    image: `${origin}/media/book-cover.jpg`,
    offers: { '@type': 'Offer', url: 'https://amzn.eu/d/0ec3bLMb', availability: 'https://schema.org/InStock' },
  },
})

render({
  route: '/about-2/',
  title: 'Chi sono | Coach per il cambiamento professionale',
  description: 'La storia di Gabriele Ciandrini e il lavoro con chi non si sente più al proprio posto e vuole costruire una vita lavorativa più sua.',
  body: aboutBody,
  type: 'profile',
  extraSchema: {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Gabriele Ciandrini',
    url: `${origin}/about-2/`,
    jobTitle: 'Coach per il cambiamento professionale',
    sameAs: ['https://www.facebook.com/coachgabrieleciandrini'],
  },
})

render({
  route: '/privacy-policy/',
  title: 'Privacy Policy | Gabriele Ciandrini',
  description: 'Informativa sul trattamento dei dati personali del sito di Gabriele Ciandrini, titolare del trattamento, finalità, conservazione e diritti.',
  body: privacyBody,
  type: 'website',
})

render({
  route: '/cookie-policy/',
  title: 'Cookie Policy | Gabriele Ciandrini',
  description: 'Informativa sui cookie, sugli strumenti tecnici di sessione e sui servizi esterni utilizzati dal sito di Gabriele Ciandrini, senza finalità di profilazione.',
  body: cookieBody,
  type: 'website',
})

render({
  route: meeting.path,
  title: meeting.title,
  description: meeting.description,
  body: landingBody,
  type: 'website',
})

render({
  route: compassSalePath,
  title: `${compassSaleTitle} | Gabriele Ciandrini`,
  description: compassSaleDescription,
  body: valuesCompassSalesBody,
  type: 'website',
  image: `${origin}${compassSaleImage}`,
})

render({
  route: '/inizia/',
  title: 'Inizia qui | Gabriele Ciandrini',
  description: 'Guida gratuita, sessione di orientamento, storia e libro di Gabriele Ciandrini, coach per il cambiamento professionale.',
  body: socialHubBody,
  type: 'website',
  image: `${origin}/media/gabriele-landing-editorial-v1.webp`,
})

render({
  route: '/proposta-percorso/',
  title: 'La tua proposta personale | Gabriele Ciandrini',
  description: 'Proposta riservata per il percorso individuale di cambiamento professionale con Gabriele Ciandrini, preparata dopo il colloquio.',
  body: proposalBody,
  type: 'website',
  robots: 'noindex, follow',
  image: `${origin}/media/gabriele-home-strada-blu-finale-crop2.webp`,
})

const coursePageCheckoutOpen = coursePage.checkoutOpen && courseCheckoutEnabled
const coursePageBody = `<div class="coursePage">
  <header class="courseHeader courseShell"><a href="/">Gabriele Ciandrini</a><a href="/cambia-direzione/">Incontro gratuito</a></header>
  <main>
    <section class="courseHero courseShell"><div class="courseHeroCopy"><h1>${escapeHtml(coursePage.heading)} <em>${escapeHtml(coursePage.accent)}</em></h1><p>${escapeHtml(coursePage.intro)}</p><a class="courseButton courseButtonDark" href="#offerte">Confronta i percorsi</a></div>
      <img class="courseHeroImage" src="${coursePage.image}" alt="${escapeHtml(coursePage.imageAlt)}" width="1944" height="809" />
    </section>
    <section class="courseOffers courseShell" id="offerte"><h2>Da dove vuoi partire?</h2>${coursePageCheckoutOpen ? '' : `<p class="courseCheckoutNotice">${escapeHtml(coursePage.checkoutNotice)}</p>`}<div class="courseOfferGrid">
      ${coursePageOffers.map((offer) => `<article class="courseOffer courseOffer-${offer.code}"><h3>${escapeHtml(offer.name)}</h3><p>${escapeHtml(offer.summary)}</p><ul>${offer.results.map((result) => `<li>${escapeHtml(result)}</li>`).join('')}</ul><div class="coursePrice"><strong>${coursePrice(offer.code)}</strong><span>Pagamento unico</span></div>${coursePageCheckoutOpen ? `<a class="courseButton coursePurchase" href="${coursePurchaseLink(offer.code)}">${escapeHtml(offer.action)}</a>` : ''}</article>`).join('')}
    </div><aside class="courseUpgrade"><div><h3>Hai già acquistato la Bussola?</h3><p>Passa al percorso completo a <strong>${coursePrice('ria-upgrade')}</strong> con lo stesso account. In Immagina ritrovi i valori che hai già salvato.</p></div>${coursePageCheckoutOpen ? `<a class="courseButton courseButtonOutline" href="${coursePurchaseLink('ria-upgrade')}">Passa al percorso completo</a>` : ''}</aside></section>
    <section class="courseMethod"><div class="courseShell"><h2>Come funziona il percorso completo</h2><ol class="coursePhases">${coursePagePhases.map(([name, text]) => `<li><h3>${escapeHtml(name)}</h3><p>${escapeHtml(text)}</p></li>`).join('')}</ol></div></section>
    <section class="courseFaq courseShell" id="domande"><h2>Domande frequenti</h2><div>${coursePageQuestions.map(([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><p>${escapeHtml(answer)}</p></details>`).join('')}</div></section>
    <section class="courseMeet courseShell"><div><h2>Vuoi capire da dove partire?</h2><p>In un incontro gratuito possiamo guardare insieme la tua situazione e individuare un primo passo.</p></div><a class="courseButton courseButtonDark" href="/cambia-direzione/">Scopri l’incontro gratuito</a></section>
  </main>
  <footer class="courseFooter courseShell"><a href="/">Gabriele Ciandrini</a><div><a href="/area-clienti/">Area Clienti</a><a href="/privacy-policy/">Privacy</a><a href="/cookie-policy/">Cookie</a></div></footer>
</div>`

if (!isProduction && process.env.VITE_COURSE_PAGE_PREVIEW === 'true') {
  render({
    route: coursePage.path,
    title: coursePage.title,
    description: coursePage.description,
    body: coursePageBody,
    type: 'website',
    robots: 'noindex, nofollow',
  })
}

render({
  route: '/workbook-stato-attuale/',
  title: 'Fai chiarezza sul tuo punto di partenza | Gabriele Ciandrini',
  description: 'Compila la guida breve di preparazione alla sessione gratuita di orientamento professionale e ricevi il riepilogo personale delle risposte.',
  body: workbookBody,
  type: 'website',
  robots: 'noindex, follow',
})

render({
  route: '/workbook-paure-limiti-vincoli/',
  title: 'Prima di cambiare: paure, limiti e vincoli | Gabriele Ciandrini',
  description: 'Workbook riservato per distinguere paure, limiti mentali e vincoli reali e osservare la propria situazione professionale.',
  body: `<header><a href="${origin}/">Gabriele Ciandrini</a></header><main><p>Workbook riservato per il colloquio</p><h1>Prima di cambiare, guarda cosa ti sta fermando.</h1><p>Nove domande guidate per distinguere paure, limiti mentali e vincoli reali, seguite dalla Ruota della vita professionale.</p><p>Le domande sono facoltative, puoi tornare indietro e modificare le risposte. Al termine riceverai il riepilogo via e-mail.</p><a href="${origin}/proposta-percorso/">Scopri il percorso Respira. Immagina. Agisci.</a><a href="${origin}/metodo-respira-immagina-agisci/">Conosci il metodo</a></main>`,
  type: 'website',
  robots: 'noindex, follow',
})

render({
  route: '/bussola-valori-obiettivo/',
  title: 'Bussola dei valori e obiettivo | Gabriele Ciandrini',
  description: 'Percorso riservato della fase Immagina per costruire la gerarchia dei valori e un obiettivo professionale ben formato.',
  body: `<header><a href="${origin}/">Gabriele Ciandrini</a></header><main><p>Metodo Respira. Immagina. Agisci. · Fase Immagina</p><h1>La vita professionale che desideri rispetta davvero ciò che conta per te?</h1><p>Percorso riservato da utilizzare durante una seduta individuale per trasformare cinque elementi importanti in una gerarchia personale, confrontarla con il futuro professionale desiderato e costruire un obiettivo concreto e sostenibile.</p><p>Le risposte riflessive sono facoltative, modificabili e salvate automaticamente sul dispositivo. Al termine riceverai un PDF via e-mail.</p></main>`,
  type: 'website',
  robots: 'noindex, follow',
})

for (const [route, label, description] of [
  ['/area-clienti/', 'Il tuo percorso', 'Dashboard personale protetta del percorso di coaching Respira, Immagina, Agisci.'],
  ['/area-clienti/accesso/', 'Accesso clienti', 'Accesso protetto allo spazio personale del percorso Respira, Immagina, Agisci.'],
  ['/area-clienti/acquista/', 'Acquista il tuo percorso', 'Acquisto e attivazione dei contenuti nell’Area Clienti.'],
  ['/area-clienti/invito/', 'Attiva il tuo invito', 'Attivazione tramite invito personale dello spazio clienti di Gabriele Ciandrini.'],
  ['/area-clienti/password-dimenticata/', 'Recupera la password', 'Recupero sicuro della password per lo spazio clienti di Gabriele Ciandrini.'],
  ['/area-clienti/nuova-password/', 'Scegli una nuova password', 'Aggiornamento sicuro della password personale per accedere al percorso riservato.'],
  ['/area-clienti/conferma/', 'Conferma il tuo account', 'Conferma protetta dell’indirizzo e-mail associato allo spazio clienti personale.'],
  ['/area-clienti/respira/', 'Respira', 'Introduzione al respiro e alla gestione dello stato emotivo nel percorso personale.'],
  ['/area-clienti/respira/il-passato/', 'Prima di partire, facciamo il punto sul passato', 'Rifletti sulle esperienze, gli insegnamenti e quello che vuoi lasciare andare.'],
  ['/area-clienti/respira/performance/', 'La performance', 'Lezione riservata su potenziale, interferenze e performance.'],
  [legacyRespiraControlPath, 'Il cerchio del controllo passa a Immagina', 'Collegamento riservato al nuovo esercizio sul controllo dell’obiettivo nella fase Immagina.'],
  ['/area-clienti/respira/come-si-gestisce-uno-stato/', 'Come si gestisce uno stato', 'Riconosci ciò che provi, introduci una pausa e scegli il tuo prossimo passo in cinque passaggi.'],
  ['/area-clienti/respira/cambia-cio-che-pensi/', 'Cambia ciò che pensi e cambi come ti senti', 'Un esercizio per riconoscere il primo pensiero e trovare un’altra lettura di una situazione di lavoro.'],
  ['/area-clienti/respira/pratica/', 'Metti in pratica', 'Esercizi e ascolti guidati per allenare la gestione del proprio stato.'],
  ['/area-clienti/immagina/', 'Immagina', 'Spazio personale per esprimere tre desideri legati alla propria vita lavorativa.'],
  ['/area-clienti/immagina/i-tre-desideri/', 'I tre desideri della lampada', 'Esercizio riservato per esprimere tre desideri legati al lavoro.'],
  ['/area-clienti/immagina/il-lavoro-possibile/', 'Il lavoro possibile', 'Esercizio riservato per immaginare un lavoro a partire dai propri desideri.'],
  [
    imagineObjectivePage.path,
    imagineObjectivePage.label,
    'Esercizio riservato per descrivere in positivo il lavoro desiderato e scegliere un risultato verificabile.',
  ],
  [legacyImagineResultPath, 'Il risultato nel tuo obiettivo', 'Collegamento riservato al risultato, ora compreso nell’esercizio sul lavoro desiderato.'],
  [imagineGoalControlPage.path, imagineGoalControlPage.label, 'Esercizio riservato per distinguere ciò che dipende dalle tue azioni nel risultato lavorativo che hai scelto.'],
  [
    imagineIdentityPage.path,
    imagineIdentityPage.label,
    'Esercizio riservato per immaginare il proprio ruolo, riconoscere valori e capacità e riflettere sul contributo del lavoro.',
  ],
  [legacyImagineValuesPath, 'La Bussola nel tuo nuovo ruolo', 'Collegamento riservato alla verifica dei valori, ora inclusa nella visualizzazione del ruolo professionale.'],
  ['/area-clienti/immagina/impatto-sulla-tua-vita/', 'L’impatto sulla tua vita', 'Esercizio riservato per valutare l’impatto del cambiamento sulla propria vita e sulle proprie relazioni.'],
  [imagineTethersPage.path, imagineTethersPage.label, 'Esercizio riservato per riconoscere ciò che ti tiene legato al lavoro di oggi e scegliere un primo passo.'],
  [legacyImagineControlPath, 'Dalle tue scelte alle risorse', 'Collegamento riservato del percorso Immagina, ora prosegue all’esercizio sulle risorse necessarie.'],
  ['/area-clienti/immagina/le-risorse-necessarie/', 'Le risorse necessarie', 'Esercizio riservato per fare l’elenco delle risorse disponibili e da trovare.'],
  ['/area-clienti/bussola/', 'La Bussola dei Valori', 'Percorso riservato per rileggere i propri valori in Area Clienti.'],
  ...agisciPages.map(({ path, label, description, track }) => [
    path,
    track ? `${label} · ${track.label}` : label,
    track ? `${track.label}. ${description}` : description,
  ]),
  ['/area-clienti/materiali/', 'Materiali per te', 'Documenti, consegne e risorse private assegnate al cliente nel proprio percorso.'],
  ['/area-clienti/gestione/', 'Gestione clienti', 'Area amministrativa protetta per la gestione degli accessi al percorso di coaching.']
]) {
  render({
    route,
    title: `${label} | RESPIRA · IMMAGINA · AGISCI`,
    description,
    body: `<header><a href="${origin}/">Gabriele Ciandrini</a></header><main><p>Area clienti protetta</p><h1>RESPIRA · IMMAGINA · AGISCI</h1><p>Accedi al tuo spazio personale per gestire il tuo stato, immaginare ciò che vuoi e trasformarlo in azione.</p><h2>Contenuto riservato</h2><p>I contenuti e i dati personali sono disponibili soltanto dopo l’autenticazione.</p></main>`,
    type: 'website',
    robots: 'noindex, nofollow',
  })
}

render({
  route: '/grazie-per-il-workbook/',
  title: 'La tua fotografia è pronta | Gabriele Ciandrini',
  description: 'Ricevi il riepilogo personale della guida e scegli il prossimo passo verso una direzione professionale più chiara e sostenibile.',
  body: thankYouBody,
  type: 'website',
  robots: 'noindex, follow',
})

for (const item of content) {
  if (['/', '/articoli/', '/libro-respira-immagina-agisci/', '/about-2/'].includes(item.path)) continue
  render({
    route: item.path,
    title: seoTitleFor(item),
    description: seoDescriptionFor(item),
    body: contentBody(item),
    extraSchema: videoSchemaFor(item.path),
    type: item.type === 'post' ? 'article' : 'website',
    date: item.date,
    image: imageForItem(item).startsWith('http') ? imageForItem(item) : `${origin}${imageForItem(item)}`,
  })
}

const routes = ['/', '/articoli/', '/libro-respira-immagina-agisci/', '/about-2/', '/privacy-policy/', '/cookie-policy/', '/cambia-direzione/', '/bussola-dei-valori/', '/inizia/', ...content.map((item) => item.path)]
const uniqueRoutes = [...new Set(routes.map(normalizeRoute))]
const itemByPath = new Map(content.map((item) => [normalizeRoute(item.path), item]))
// Ultima revisione effettiva dei contenuti e dei collegamenti editoriali.
const revisedSeoPages = new Set([
  '/', '/cambiare-lavoro-ancona/', '/metodo-respira-immagina-agisci/',
  '/valori-4/', '/piano-dazione/',
  '/2026/07/29/il-blocco-non-e-una-colpa-cambiare-lavoro/',
  '/2026/07/08/cambiare-lavoro-senza-buttarsi-nel-vuoto/',
  '/2023/09/26/lavori-solo-per-soldi-oppure-anche-per-la-passione-due-approcci-diversi-per-una-vita-significativa/',
  '/2023/09/25/la-resilienza-la-chiave-per-superare-le-avversita-e-realizzare-cio-che-desideri/',
])
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${uniqueRoutes.map((route) => {
  const item = itemByPath.get(route)
  const lastmod = revisedSeoPages.has(route) ? '<lastmod>2026-12-22</lastmod>' : videoForPath(route) ? '<lastmod>2026-09-16</lastmod>' : item?.date ? `<lastmod>${item.date.slice(0, 10)}</lastmod>` : ''
  return `  <url><loc>${origin}${route}</loc>${lastmod}</url>`
}).join('\n')}\n</urlset>\n`
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sitemap)
fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  isProduction
    ? `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n',
)
let notFoundHtml = template
  .replace(/<title>[\s\S]*?<\/title>/i, '<title>Pagina non trovata | Gabriele Ciandrini</title>')
  .replace('<div id="root"></div>', '<div id="root"><main><h1>Pagina non trovata</h1><p>La pagina richiesta non è disponibile.</p><a href="/">Torna alla home</a></main></div>')
notFoundHtml = replaceOrInsertMeta(
  notFoundHtml,
  /<meta name="robots" content="[^"]*"\s*\/?>/i,
  '<meta name="robots" content="noindex, follow" />',
)
fs.writeFileSync(path.join(dist, '404.html'), notFoundHtml)

const inventoryRoutes = new Set(inventory.routes.map((item) => normalizeRoute(item.route)))
const missingRoutes = [...inventoryRoutes].filter((route) => !uniqueRoutes.includes(route))
if (missingRoutes.length) {
  throw new Error(`URL WordPress mancanti dal build: ${missingRoutes.join(', ')}`)
}

console.log(`Prerendered ${uniqueRoutes.length} public routes with static body content (${isProduction ? 'indexable production' : 'noindex preview'}).`)
