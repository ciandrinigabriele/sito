import React, { useEffect, useRef, useState } from 'react'
import ReactDOM from 'react-dom/client'
import {
  ArrowDown, ArrowLeft, ArrowRight, BookOpen, CalendarDays, Check, ChevronRight, Compass,
  MapPin, Menu, MessageCircle, Quote, ShieldCheck, X
} from 'lucide-react'
import { supabase } from './supabase'
import { LeadLandingPage, LeadThankYouPage } from './LandingPage'
import { OnlineWorkbookPage } from './OnlineWorkbook'
import { SessionWorkbookPage } from './SessionWorkbook'
import { ValuesGoalWorkbookPage } from './ValuesGoalWorkbook'
import { SocialHubPage } from './SocialHubPage'
import { ProposalPage } from './ProposalPage'
import { CoursePage } from './CoursePage'
import { coursePage } from './course-page-data'
import { ValuesCompassSalesPage } from './ValuesCompassSalesPage'
import { WORKBOOK_PATH } from './workbookQuestions'
import { SESSION_WORKBOOK_PATH } from './sessionWorkbookData'
import { VALUES_GOAL_PATH } from './valuesGoalData'
import { imageForItem, optimizedHtmlFor, pageHeadingFor, seoDescriptionFor, seoTitleFor } from './data/seo-meta'
import { studioPhotos } from './data/studio-photos'
import './styles.css'
import { socialVideoPosts, videoForPath } from './data/social-videos'

const WHATSAPP = 'https://wa.me/393497759350'
const BOOK_URL = '/libro-respira-immagina-agisci/'
const AMAZON_URL = 'https://amzn.eu/d/0ec3bLMb'
const PRIVACY_URL = '/privacy-policy/'
const COOKIE_URL = '/cookie-policy/'
const PRIVACY_EMAIL = 'ciandrini.gabriele@gmail.com'
const CLIENT_ROOT = '/area-clienti/'

const images = {
  hero: '/media/gabriele-home-strada-blu-finale-crop2.webp',
  homeHero: '/media/gabriele-home-strada-blu-finale-crop2.webp',
  studio3: '/media/studio3.jpg',
  studio4: '/media/studio4.jpg',
  method: '/media/gabriele-landing-editorial-v1.webp',
}

const journeyPhases = [
  {
    number: '01',
    title: 'Fermati e fai chiarezza',
    text: 'Mettiamo a fuoco cosa ti pesa, cosa vuoi proteggere e quali paure stanno confondendo la scelta.'
  },
  {
    number: '02',
    title: 'Costruisci la direzione',
    text: 'Trasformiamo valori, capacità e desideri in una possibilità professionale concreta, adatta alla tua vita reale.'
  },
  {
    number: '03',
    title: 'Prepara il passaggio',
    text: 'Definiamo priorità, risorse, tempi e azioni. Il cambiamento diventa un ponte da attraversare, non un salto nel vuoto.'
  },
]

const storyMilestones = [
  {
    year: '2000',
    kicker: 'La domanda',
    title: '“Che vita avrò tra dieci anni?”',
    text: 'A 27 anni capisco che l’impresa di famiglia non ha più futuro. Decido di chiuderla: una scelta dolorosa, ma necessaria per smettere di subire il lavoro e tornare a scegliere.'
  },
  {
    year: '2001',
    kicker: 'Il ponte',
    title: 'Entro in fabbrica. Non è la meta.',
    text: 'Il contratto e lo stipendio stabile mi danno sicurezza. Li uso per studiare, esplorare e costruire il futuro senza mettere a rischio tutto ciò che avevo.'
  },
  {
    year: '18.09.2003',
    kicker: 'La prima svolta',
    title: 'Lascio la fabbrica per iniziare dal basso.',
    text: 'Passo da 14,50 a 5 euro l’ora e comincio in palestra. Non è incoscienza: avevo studiato, fatto esperienza e preparato un piano alternativo.'
  },
  {
    year: '2004—2008',
    kicker: 'La costruzione',
    title: 'Autista di giorno. Personal trainer fino a sera.',
    text: 'Cambio più impieghi, guido autobus, studio e seguo clienti. Ogni lavoro temporaneo sostiene il progetto successivo finché, il 31 luglio 2008, divento lavoratore autonomo.'
  },
  {
    year: '31.03.2011',
    kicker: 'Lo spazio mio',
    title: 'Apro il mio studio ad Ancona.',
    text: 'Dopo anni di preparazione nasce Personal Training Lab: il luogo in cui il lavoro individuale su corpo, postura e persona diventa il centro della mia professione.'
  },
  {
    year: '2015',
    kicker: 'La direzione di oggi',
    title: 'Scopro il coaching e riconosco il filo.',
    text: 'Formazione, ascolto e parole diventano nuovi strumenti. Capisco che tutte le mie svolte possono aiutare altre persone a trovare la propria direzione e trasformarla in azione.'
  },
]

const method = [
  { word: 'Respira', text: 'Impara a gestire il tuo stato emotivo, senza lasciare che paura, ansia, rabbia o impulso decidano al posto tuo.', color: '#cbff45' },
  { word: 'Immagina', text: 'Fai riemergere desideri, sogni e ambizioni che la quotidianità ha messo da parte e immagina una vita lavorativa diversa.', color: '#ff735c' },
  { word: 'Agisci', text: 'Smetti di rimandare e trasforma quello che desideri in scelte e passi concreti.', color: '#b6a7ff' },
]

const articles = [
  ['Il blocco non è una colpa: cosa ti impedisce di cambiare lavoro', '/2026/07/29/il-blocco-non-e-una-colpa-cambiare-lavoro/', 'Blocchi'],
  ['Cambiare lavoro senza buttarsi nel vuoto: da dove iniziare', '/2026/07/08/cambiare-lavoro-senza-buttarsi-nel-vuoto/', 'Cambiamento'],
  ['Quanto ti stanno pagando per non farti realizzare i tuoi sogni?', '/2026/07/20/quanto-ti-stanno-pagando-per-non-farti-realizzare-i-tuoi-sogni/', 'Scelte'],
  ['Rompere le etichette per liberare il tuo successo', '/2023/10/16/titolo-rompere-le-etichette-per-liberare-il-tuo-successo/', 'Identità'],
  ['Cambia il tuo dialogo interno per trasformare la tua vita', '/2023/10/09/cambia-il-tuo-dialogo-interno-per-trasformare-la-tua-vita/', 'Consapevolezza'],
  ['Lavori solo per soldi oppure anche per la passione?', '/2023/09/26/lavori-solo-per-soldi-oppure-anche-per-la-passione-due-approcci-diversi-per-una-vita-significativa/', 'Lavoro'],
  ['La resilienza: superare le avversità e realizzare ciò che desideri', '/2023/09/25/la-resilienza-la-chiave-per-superare-le-avversita-e-realizzare-cio-che-desideri/', 'Crescita'],
]

const normalizePath = (value) => {
  const path = value.replace(/\/+/g, '/')
  return path === '/' ? path : `${path.replace(/\/+$/, '')}/`
}

function usePageMeta({ title, description, type = 'website', date, image = '/media/gabriele-social-preview-v2.jpg' }) {
  useEffect(() => {
    const canonicalUrl = `https://gabrieleciandrini.com${normalizePath(window.location.pathname)}`
    document.title = title
    const setMeta = (selector, attribute, content) => {
      let element = document.head.querySelector(selector)
      if (!element) {
        element = document.createElement('meta')
        const [key, value] = attribute
        element.setAttribute(key, value)
        document.head.appendChild(element)
      }
      element.setAttribute('content', content)
    }
    setMeta('meta[name="description"]', ['name', 'description'], description)
    setMeta('meta[property="og:title"]', ['property', 'og:title'], title)
    setMeta('meta[property="og:description"]', ['property', 'og:description'], description)
    setMeta('meta[property="og:type"]', ['property', 'og:type'], type)
    setMeta('meta[property="og:url"]', ['property', 'og:url'], canonicalUrl)
    setMeta('meta[property="og:image"]', ['property', 'og:image'], new URL(image, window.location.origin).href)
    setMeta('meta[name="twitter:image"]', ['name', 'twitter:image'], new URL(image, window.location.origin).href)
    if (date) setMeta('meta[property="article:published_time"]', ['property', 'article:published_time'], date)
    let canonical = document.head.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = canonicalUrl
  }, [title, description, type, date, image])
}

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="nav scrolled">
      <a className="brand" href="/" aria-label="Gabriele Ciandrini, home"><span className="brandDot" /> Gabriele <strong>Ciandrini</strong></a>
      <nav className={menuOpen ? 'links open' : 'links'} aria-label="Navigazione principale">
        <a href="/#percorso">Il percorso</a>
        <a href="/metodo-respira-immagina-agisci/">Metodo</a>
        <a href={BOOK_URL}>Il libro</a>
        <a href="/about-2/">Chi sono</a>
        <a href="/articoli/">Articoli</a>
        <a className="navPrivate" href={CLIENT_ROOT}><ShieldCheck size={15} /> Area clienti</a>
        <a className="navCta" href="/cambia-direzione/">Prima sessione gratuita <ArrowRight size={16} /></a>
      </nav>
      <button className="menuButton" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Chiudi menu' : 'Apri menu'}>
        {menuOpen ? <X /> : <Menu />}
      </button>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer>
      <div><a className="brand footerBrand" href="/"><span className="brandDot" /> Gabriele <strong>Ciandrini</strong></a><p>Coach per il cambiamento professionale<br />ad Ancona e online.</p></div>
      <div className="footerLinks"><a href="/#percorso">Il percorso</a><a href="/metodo-respira-immagina-agisci/">Metodo</a><a href="/about-2/">Chi sono</a><a href="/articoli/">Articoli</a><a href={CLIENT_ROOT}>Area clienti</a><a href="/cambia-direzione/">Guida gratuita</a><a href="/ruota-della-vita/">Ruota della Vita</a></div>
      <div className="footerLinks"><a href={WHATSAPP}>WhatsApp</a><a href="https://www.facebook.com/coachgabrieleciandrini">Facebook</a><a href="/contatti/">Contatti</a><a href={PRIVACY_URL}>Privacy Policy</a><a href={COOKIE_URL}>Cookie Policy</a></div>
      <p className="copyright">© {new Date().getFullYear()} Gabriele Ciandrini · P. IVA 02815060423</p>
    </footer>
  )
}

function LegalPage({ type }) {
  const isPrivacy = type === 'privacy'
  const title = isPrivacy ? 'Privacy Policy' : 'Cookie Policy'
  const description = isPrivacy
    ? 'Informativa sul trattamento dei dati personali del sito di Gabriele Ciandrini.'
    : 'Informativa sui cookie, sugli strumenti tecnici di sessione e sui servizi esterni utilizzati dal sito di Gabriele Ciandrini, senza finalità di profilazione.'

  usePageMeta({ title: `${title} | Gabriele Ciandrini`, description })

  return (
    <div className="contentPage legalPage">
      <SiteHeader />
      <main>
        <header className="contentHero legalHero">
          <a className="contentBack" href="/"><ArrowLeft size={16} /> Torna alla home</a>
          <p className="eyebrow"><span /> Trasparenza e protezione dei dati</p>
          <h1>{title}</h1>
          <p className="legalUpdated">Ultimo aggiornamento: 7 settembre 2026</p>
        </header>

        {isPrivacy ? (
          <article className="legalContent">
            <p className="legalLead">Questa informativa spiega quali dati personali vengono trattati quando visiti gabrieleciandrini.com, invii una richiesta o chiedi di ricevere una risorsa gratuita.</p>

            <section>
              <span className="legalNumber">01</span>
              <h2>Titolare del trattamento</h2>
              <p><strong>Gabriele Ciandrini</strong><br />P. IVA 02815060423<br />Corso Amendola 28, 60123 Ancona, Italia<br />E-mail: <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a></p>
            </section>

            <section>
              <span className="legalNumber">02</span>
              <h2>Dati trattati</h2>
              <h3>Dati inviati tramite i moduli</h3>
          <p>Il modulo di contatto raccoglie nome e cognome, indirizzo e-mail e contenuto del messaggio. La guida online raccoglie nome, indirizzo e-mail, le risposte inserite nelle 6 domande e dati di provenienza della visita, come gli eventuali parametri della campagna social.</p>
              <h3>Dati tecnici di navigazione</h3>
              <p>I sistemi che rendono disponibile il sito possono trattare indirizzo IP, data e ora della richiesta, indirizzo richiesto, tipo di browser, dispositivo ed eventuali informazioni necessarie alla sicurezza e al corretto funzionamento del servizio.</p>
              <h3>Area clienti riservata</h3>
              <p>Quando viene attivato un accesso personale, vengono trattati indirizzo e-mail, nome, data dell’ultimo accesso, stato del percorso, risposte inserite negli esercizi e informazioni sull’apertura o sul completamento dei materiali assegnati. Le credenziali sono gestite dal servizio di autenticazione e la password non è visibile a Gabriele.</p>
          <div className="legalNotice"><strong>Proteggi anche tu i tuoi dati.</strong><p>I moduli e la guida servono a fotografare la situazione professionale e preparare l’eventuale sessione di orientamento. Ti chiediamo di non inserire dati sanitari, diagnosi o altre informazioni particolarmente delicate.</p></div>
            </section>

            <section>
              <span className="legalNumber">03</span>
              <h2>Finalità e basi giuridiche</h2>
              <ul>
            <li><strong>Rispondere alle richieste e consegnare le risorse:</strong> i dati dei moduli e della guida vengono usati per preparare e inviare il riepilogo personale delle risposte, consentire a Gabriele di leggerlo e gestire l’eventuale richiesta di una sessione di orientamento. La base giuridica è l’esecuzione di misure precontrattuali o di un servizio richiesto dall’interessato, ai sensi dell’art. 6, par. 1, lett. b del GDPR.</li>
                <li><strong>Funzionamento e sicurezza:</strong> i dati tecnici vengono trattati per erogare il sito, prevenire abusi e risolvere problemi. La base giuridica è il legittimo interesse del titolare, ai sensi dell’art. 6, par. 1, lett. f del GDPR.</li>
                <li><strong>Obblighi e tutela dei diritti:</strong> alcuni dati possono essere conservati quando necessario per adempiere a obblighi di legge o accertare, esercitare o difendere un diritto.</li>
              </ul>
              <p>La richiesta di una risorsa non comporta l’iscrizione automatica a newsletter o comunicazioni promozionali. Il sito non effettua decisioni automatizzate o profilazione.</p>
            </section>

            <section>
              <span className="legalNumber">04</span>
              <h2>Conferimento e conservazione</h2>
          <p>Fornire i dati nei moduli è facoltativo, ma senza i campi richiesti non è possibile rispondere o consegnare la risorsa. La bozza della guida resta nel browser del visitatore fino all’invio o alla cancellazione manuale. Le risposte inviate vengono conservate per il tempo necessario a gestire il contatto e, di regola, non oltre 12 mesi. I dati dell’area clienti sono conservati per la durata del percorso e successivamente per il tempo necessario a gestire il rapporto professionale o tutelare un diritto; l’accesso può essere revocato da Gabriele. Possono essere conservati più a lungo quando lo richiede la legge.</p>
            </section>

            <section>
              <span className="legalNumber">05</span>
              <h2>Fornitori e destinatari</h2>
              <p>I dati possono essere trattati da fornitori tecnici autorizzati e vincolati alle finalità del servizio:</p>
              <ul>
                <li><strong>Vercel Inc.</strong>, per l’hosting e la distribuzione del sito. Consulta la <a href="https://vercel.com/legal/privacy-notice">Privacy Notice di Vercel</a>.</li>
                <li><strong>Supabase Inc.</strong>, per la banca dati che riceve le richieste inviate dal modulo. Consulta la <a href="https://supabase.com/privacy">Privacy Policy di Supabase</a>.</li>
            <li><strong>Resend Inc.</strong>, per l’invio del riepilogo della guida via e-mail. Consulta la <a href="https://resend.com/legal/privacy-policy">Privacy Policy di Resend</a>.</li>
              </ul>
              <p>I dati non vengono venduti. Possono essere comunicati ad autorità o consulenti soltanto nei casi previsti dalla legge o necessari alla tutela di un diritto.</p>
            </section>

            <section>
              <span className="legalNumber">06</span>
              <h2>Trasferimenti fuori dallo Spazio Economico Europeo</h2>
              <p>Alcuni fornitori possono trattare dati anche in Paesi esterni allo Spazio Economico Europeo. Quando ciò avviene, il trasferimento viene effettuato utilizzando gli strumenti previsti dal GDPR, come decisioni di adeguatezza o clausole contrattuali standard.</p>
            </section>

            <section>
              <span className="legalNumber">07</span>
              <h2>I tuoi diritti</h2>
              <p>Puoi chiedere accesso, rettifica, cancellazione, limitazione del trattamento e portabilità dei dati, oppure opporti al trattamento nei casi previsti dalla legge. Puoi scrivere a <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>.</p>
              <p>Hai inoltre il diritto di proporre reclamo al <a href="https://www.garanteprivacy.it/">Garante per la protezione dei dati personali</a>.</p>
            </section>

            <section>
              <span className="legalNumber">08</span>
              <h2>Aggiornamenti</h2>
              <p>Questa informativa può essere aggiornata per riflettere modifiche al sito, ai servizi utilizzati o alla normativa. La data dell’ultima revisione è indicata all’inizio della pagina.</p>
            </section>
          </article>
        ) : (
          <article className="legalContent">
            <p className="legalLead">Questo sito non utilizza cookie pubblicitari, Meta Pixel, Google Analytics o altri strumenti di profilazione. Per questo motivo non viene mostrato un banner di consenso: non c’è un consenso non necessario da richiedere.</p>

            <section>
              <span className="legalNumber">01</span>
              <h2>Cosa sono cookie e strumenti simili</h2>
              <p>I cookie sono piccoli file di testo salvati dal browser. Anche tecnologie come localStorage e sessionStorage possono memorizzare informazioni nel dispositivo e, quando usate per tracciare il comportamento, sono soggette a regole analoghe.</p>
            </section>

            <section>
              <span className="legalNumber">02</span>
              <h2>Cosa utilizza questo sito</h2>
              <div className="cookieTable" role="table" aria-label="Strumenti tecnici utilizzati">
                <div className="cookieRow cookieHead" role="row"><span role="columnheader">Strumento</span><span role="columnheader">Finalità</span><span role="columnheader">Durata</span></div>
                <div className="cookieRow" role="row"><span role="cell"><strong>ria-intro-seen</strong><small>sessionStorage, prima parte</small></span><span role="cell">Ricorda che l’animazione iniziale è già stata mostrata nella scheda corrente.</span><span role="cell">Fino alla chiusura della sessione del browser.</span></div>
          <div className="cookieRow" role="row"><span role="cell"><strong>ria-workbook-state-v1</strong><small>localStorage, prima parte</small></span><span role="cell">Salva nel dispositivo la bozza della guida avviata volontariamente, così può essere ripresa senza perdere le risposte.</span><span role="cell">Fino all’invio, alla scelta “Ricomincia” o alla cancellazione dei dati del sito.</span></div>
              </div>
          <p>Questi strumenti sono tecnici e non vengono usati per pubblicità o profilazione. La bozza della guida resta nel dispositivo e non viene trasmessa finché l’utente non seleziona il pulsante finale di invio.</p>
            </section>

            <section>
              <span className="legalNumber">03</span>
              <h2>Log tecnici</h2>
              <p>Il servizio di hosting può produrre log tecnici delle richieste, necessari alla sicurezza e alla disponibilità del sito. Questi log non sono cookie salvati nel dispositivo e non vengono utilizzati dal titolare per pubblicità comportamentale.</p>
            </section>

            <section>
              <span className="legalNumber">04</span>
              <h2>Collegamenti esterni</h2>
              <p>Il sito contiene collegamenti a WhatsApp, Facebook e Amazon. Finché non selezioni uno di questi collegamenti, il sito non carica pulsanti social incorporati né strumenti pubblicitari di tali piattaforme. Dopo il clic si applicano le informative del servizio esterno visitato.</p>
            </section>

            <section>
              <span className="legalNumber">05</span>
              <h2>Perché non compare il banner</h2>
              <p>Il consenso preventivo è necessario per cookie di profilazione o altri tracciamenti non tecnici. Poiché al momento il sito utilizza soltanto strumenti tecnici o richiesti direttamente dall’utente, l’informazione viene fornita in questa pagina senza un banner invasivo.</p>
              <p>Se in futuro verranno introdotti Analytics, Meta Pixel, video incorporati o altri servizi non strettamente necessari, tali strumenti saranno bloccati fino alla scelta dell’utente e verrà aggiunto un pannello per accettare, rifiutare o modificare le preferenze.</p>
            </section>

            <section>
              <span className="legalNumber">06</span>
              <h2>Come gestire i dati nel browser</h2>
          <p>Puoi cancellare i dati del sito dalle impostazioni del browser. La rimozione di <strong>ria-intro-seen</strong> farà ricomparire l’animazione iniziale; la rimozione di <strong>ria-workbook-state-v1</strong> cancellerà la bozza della guida non ancora inviata.</p>
              <p>Per informazioni sul trattamento dei dati personali consulta la <a href={PRIVACY_URL}>Privacy Policy</a>. Per domande puoi scrivere a <a href={`mailto:${PRIVACY_EMAIL}`}>{PRIVACY_EMAIL}</a>.</p>
            </section>
          </article>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}

function ContentPage({ item, posts }) {
  const description = seoDescriptionFor(item)
  const isAnconaCareerPage = item.slug === 'cambiare-lavoro-ancona'
  const isCareerChangeArticle = item.type === 'post' && /cambiar[ei]-lavoro|cambiamento-professionale/.test(item.slug)
  usePageMeta({ title: seoTitleFor(item), description, type: item.type === 'post' ? 'article' : 'website', date: item.date, image: imageForItem(item) })
  const related = posts.filter((post) => post.id !== item.id).slice(0, 3)
  return (
    <div className={`contentPage ${item.type}`}>
      <SiteHeader />
      <main>
        <header className="contentHero">
          <a className="contentBack" href={item.type === 'post' ? '/articoli/' : '/'}><ArrowLeft size={16} /> {item.type === 'post' ? 'Tutti gli articoli' : 'Torna alla home'}</a>
          <p className="eyebrow"><span /> {item.type === 'post' ? 'Idee per il cambiamento' : 'Percorsi e strumenti'}</p>
          <h1>{pageHeadingFor(item)}</h1>
          {item.date && <p className="contentDate"><CalendarDays size={16} /> {new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(item.date))}</p>}
        </header>
        <div className="contentLayout">
          <article className="wpContent" dangerouslySetInnerHTML={{ __html: optimizedHtmlFor(item) }} />
          <aside className="contentAside">
            <p>{isAnconaCareerPage ? 'Stai pensando di cambiare lavoro?' : 'Vuoi applicarlo alla tua situazione?'}</p>
            <h2>{isAnconaCareerPage ? 'Metti a fuoco il tuo primo passo.' : 'Facciamo chiarezza insieme.'}</h2>
            {isAnconaCareerPage && <p>Partiamo da cosa ti pesa oggi, da cosa vuoi trovare nel prossimo lavoro e da quali alternative puoi esplorare.</p>}
            <a className="primary" href="/cambia-direzione/">Prima sessione di coaching gratuita <ArrowRight size={18} /></a>
            {isCareerChangeArticle && <p><a href="/cambiare-lavoro-ancona/">Scopri il percorso per cambiare lavoro ad Ancona</a></p>}
          </aside>
        </div>
        {item.type === 'post' && (
          <section className="related sectionPad">
            <div className="sectionNumber">CONTINUA A LEGGERE</div>
            <div className="relatedGrid">
              {related.map((post) => <a href={post.path} key={post.id}><span>Articolo</span><h3>{post.title}</h3><ArrowRight /></a>)}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
      <a className="mobileWhatsapp" href={WHATSAPP}><MessageCircle size={18} /> Parliamone su WhatsApp</a>
    </div>
  )
}

function ArticlesPage({ posts }) {
  usePageMeta({
    title: 'Articoli sul cambiamento professionale | Gabriele Ciandrini',
    description: 'Idee e strumenti concreti per chi non si sente più al proprio posto nel lavoro e vuole costruire una vita lavorativa più sua.',
  })
  return (
    <div className="contentPage articlesArchive">
      <SiteHeader />
      <main>
        <header className="contentHero archiveHero">
          <p className="eyebrow"><span /> Risorse</p>
          <h1>Idee per tornare a chiederti <em>che cosa vuoi davvero.</em></h1>
          <p>Situazioni concrete, domande e primi passi per chi non si riconosce più nel proprio lavoro e vuole cambiare davvero.</p>
        </header>
        <section className="archiveGrid sectionPad">
          {posts.map((post, index) => (
            <a className="archiveCard" href={post.path} key={post.id}>
              <span className="articleIndex">{String(index + 1).padStart(2, '0')}</span>
              <p>{new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(post.date))}</p>
              <h2>{post.title}</h2>
              {videoForPath(post.path) && <span className="archiveVideoLabel">Video sottotitolato e approfondimento</span>}
              <span className="archiveRead">Leggi <ArrowRight /></span>
            </a>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}

function NotFoundPage() {
  usePageMeta({ title: 'Pagina non trovata | Gabriele Ciandrini', description: 'La pagina richiesta non è disponibile.' })
  return (
    <div className="contentPage">
      <SiteHeader />
      <main className="notFound"><p className="eyebrow"><span /> Errore 404</p><h1>Questa strada non porta più qui.</h1><p>Torniamo al punto di partenza e troviamo la direzione giusta.</p><a className="primary" href="/">Torna alla home <ArrowRight /></a></main>
      <SiteFooter />
    </div>
  )
}

function ArrowLink({ href, children, className = '' }) {
  return <a className={`arrowLink ${className}`} href={href}>{children}<ArrowRight size={18} /></a>
}

function BookPage() {
  useEffect(() => {
    document.title = 'Respira. Immagina. Agisci. | Il libro di Gabriele Ciandrini'
    document.querySelector('meta[name="description"]')?.setAttribute(
      'content',
      'Scopri Respira. Immagina. Agisci., il libro di Gabriele Ciandrini: una storia vera di difficoltà, rinascita e trasformazione diventata un metodo concreto.'
    )
    const schema = document.createElement('script')
    schema.type = 'application/ld+json'
    schema.id = 'book-schema'
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Book',
      name: 'Respira. Immagina. Agisci.',
      author: { '@type': 'Person', name: 'Gabriele Ciandrini' },
      inLanguage: 'it',
      url: `${window.location.origin}${BOOK_URL}`,
      offers: { '@type': 'Offer', url: AMAZON_URL, availability: 'https://schema.org/InStock' }
    })
    document.head.appendChild(schema)
    return () => schema.remove()
  }, [])

  const bookCover = '/media/book-cover.jpg'
  const bookBack = '/media/book-back.jpg'
  const whatsappBook = `${WHATSAPP}?text=Salve%20Gabriele%2C%20ho%20letto%20la%20pagina%20sul%20libro%20Respira%20Immagina%20Agisci%20e%20vorrei%20prenotare%20un%20incontro%20gratuito.`

  return (
    <div className="bookPage">
      <header className="nav scrolled">
        <a className="brand" href="/" aria-label="Gabriele Ciandrini, home"><span className="brandDot" /> Gabriele <strong>Ciandrini</strong></a>
        <nav className="links bookNav" aria-label="Navigazione principale">
          <a href="/#percorso">Il percorso</a><a href="/#metodo">Metodo</a><a className="activeNav" href={BOOK_URL}>Il libro</a><a href="/about-2/">Chi sono</a>
          <a className="navCta" href={AMAZON_URL}>Acquista <ArrowRight size={16} /></a>
        </nav>
        <a className="bookMobileBuy" href={AMAZON_URL}>Acquista</a>
      </header>

      <main>
        <section className="bookHero">
          <div className="bookAura bookAuraOne" /><div className="bookAura bookAuraTwo" />
          <div className="bookHeroCopy">
            <a className="backHome" href="/"><ArrowRight size={14} /> Torna al sito</a>
            <p className="eyebrow"><span /> Il libro di Gabriele Ciandrini</p>
            <h1>Respira.<br />Immagina.<br /><em>Agisci.</em></h1>
            <p className="bookSubtitle">Una storia vera di difficoltà, rinascita e trasformazione. La radice concreta del metodo che oggi applico al cambiamento professionale.</p>
            <div className="heroActions">
              <a className="primary" href={AMAZON_URL}>Acquista su Amazon <ArrowRight size={18} /></a>
              <a className="ghost" href="#scopri">Scopri la storia <ArrowDown size={17} /></a>
            </div>
          </div>
          <div className="bookMockup">
            <img className="coverFront" src={bookCover} alt="Copertina del libro Respira Immagina Agisci di Gabriele Ciandrini" />
            <img className="coverBack" src={bookBack} alt="Retro del libro Respira Immagina Agisci" />
            <div className="bookBadge">Disponibile<br /><strong>su Amazon</strong></div>
          </div>
        </section>

        <section className="bookLead sectionPad" id="scopri">
          <div className="sectionNumber">01 / LA STORIA</div>
          <div className="bookLeadGrid">
            <h2>Non un libro motivazionale.<br /><em>Una storia trasformata in metodo.</em></h2>
            <div>
              <p><strong>Respira. Immagina. Agisci.</strong> non è soltanto un titolo. È il punto di partenza di un metodo nato da una storia concreta: malattia, difficoltà, decisioni, cadute e ripartenze.</p>
              <p>Racconta le tre azioni che mi hanno permesso di trasformare la malattia e le difficoltà in opportunità. Non nasce da una teoria astratta e non vuole essere motivazione fine a sé stessa.</p>
            </div>
          </div>
        </section>

        <section className="bookMethod">
          <div className="sectionNumber light">02 / LE TRE AZIONI</div>
          <div className="bookMethodGrid">
            {method.map((item, index) => (
              <article key={item.word}>
                <span className="bookMethodNumber">0{index + 1}</span>
                <div className="methodOrb" style={{ background: item.color }} />
                <h2>{item.word}</h2>
                <p>{item.word === 'Respira' && 'Impara a gestire quello che senti, senza lasciare che paura, rabbia o impulso decidano al posto tuo.'}
                  {item.word === 'Immagina' && 'Fai riemergere desideri, sogni e ambizioni che la quotidianità ha messo da parte.'}
                  {item.word === 'Agisci' && 'Trasforma quello che desideri in scelte e passi concreti, senza dover cambiare tutto domani.'}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bookWork sectionPad">
          <div className="bookWorkVisual"><img src={images.hero} alt="Gabriele Ciandrini, autore di Respira Immagina Agisci" /></div>
          <div className="bookWorkCopy">
            <div className="sectionNumber">03 / DAL LIBRO AL LAVORO</div>
            <h2>Quello che desideri può diventare una vita lavorativa più tua.</h2>
            <p>Cambiare davvero non significa passare semplicemente da un’azienda a un’altra. Significa tornare ad ascoltare ciò che vuoi e cominciare a costruirlo senza buttarti nel vuoto.</p>
            <p>Il libro crea un ponte tra quello che senti, quello che vuoi costruire e quello che puoi fare concretamente.</p>
            <blockquote><Quote size={26} /><p>La storia personale è la radice. Il metodo è la struttura. Il percorso individuale è l’applicazione concreta.</p></blockquote>
          </div>
        </section>

        <section className="bookAudience">
          <div>
            <div className="sectionNumber light">04 / A CHI PUÒ ESSERE UTILE</div>
            <h2>Per chi sente che è arrivato il momento di cambiare davvero.</h2>
          </div>
          <ul>
            <li><Check /> A chi non si riconosce più nel lavoro attuale.</li>
            <li><Check /> A chi vive una fase di blocco, paura o indecisione.</li>
            <li><Check /> A chi vuole trasformare un momento difficile in una nuova direzione.</li>
            <li><Check /> A chi cerca un metodo concreto, non una promessa motivazionale.</li>
          </ul>
        </section>

        <section className="amazonCta">
          <div className="amazonCover"><img src={bookCover} alt="" /></div>
          <div>
            <p className="eyebrow"><span /> Disponibile ora</p>
            <h2>Inizia il viaggio.<br /><em>Una pagina alla volta.</em></h2>
            <p>Acquista il libro su Amazon oppure parti da un incontro conoscitivo gratuito per applicare il metodo al momento professionale che stai vivendo.</p>
            <div className="heroActions">
              <a className="primary" href={AMAZON_URL}>Acquista su Amazon <ArrowRight /></a>
              <a className="ghost" href={whatsappBook}><MessageCircle /> Parliamone</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="bookFooter">
        <div><a className="brand footerBrand" href="/"><span className="brandDot" /> Gabriele <strong>Ciandrini</strong></a><p>Coach per il cambiamento professionale<br />ad Ancona e online.</p></div>
        <div className="footerLinks"><a href="/">Home</a><a href="/#metodo">Metodo</a><a href={AMAZON_URL}>Amazon</a><a href={PRIVACY_URL}>Privacy Policy</a><a href={COOKIE_URL}>Cookie Policy</a></div>
        <p className="copyright">© {new Date().getFullYear()} Gabriele Ciandrini · P. IVA 02815060423</p>
      </footer>
    </div>
  )
}

function AboutPage() {
  const [situation, setSituation] = useState('Non so ancora quale direzione prendere')
  const whatsappStory = `${WHATSAPP}?text=${encodeURIComponent(`Ciao Gabriele, ho letto la tua storia. ${situation} e vorrei capire da dove iniziare.`)}`

  usePageMeta({
    title: 'Chi sono | Coach per il cambiamento professionale',
    description: 'La storia di Gabriele Ciandrini e il lavoro con chi non si sente più al proprio posto e vuole costruire una vita lavorativa più sua.',
  })

  useEffect(() => {
    const schema = document.createElement('script')
    schema.type = 'application/ld+json'
    schema.id = 'person-schema'
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Gabriele Ciandrini',
      jobTitle: 'Coach per il cambiamento professionale',
      url: 'https://gabrieleciandrini.com/about-2/',
      sameAs: ['https://www.facebook.com/coachgabrieleciandrini'],
      knowsAbout: ['cambiamento professionale', 'coaching', 'PNL', 'personal training', 'postura']
    })
    document.head.appendChild(schema)
    return () => schema.remove()
  }, [])

  return (
    <div className="storyPage">
      <SiteHeader />
      <main>
        <section className="storyHero">
          <div className="storyHeroCopy">
            <p className="eyebrow"><span /> La mia storia</p>
            <h1>Non insegno il cambiamento.<br /><em>L’ho attraversato.</em></h1>
            <p className="storyHeroLead">Ho chiuso un’impresa di famiglia, lavorato in fabbrica, guidato autobus, ricominciato a 5 euro l’ora, aperto uno studio e scoperto nel coaching il filo che univa ogni svolta.</p>
            <div className="heroActions">
              <a className="primary" href="#svolte">Entra nella storia <ArrowDown size={18} /></a>
              <a className="ghost" href={whatsappStory}>Raccontami la tua <MessageCircle size={18} /></a>
            </div>
          </div>
          <div className="storyHeroPortrait">
            <img src={images.hero} alt="Gabriele Ciandrini nel suo studio ad Ancona" />
            <div className="storyQuestion">
              <span>La domanda che ha aperto tutto</span>
              <strong>“Che vita avrò<br />tra dieci anni?”</strong>
            </div>
          </div>
        </section>

        <section className="storyManifesto">
          <p>La mia esperienza non nasce soltanto dallo studio.</p>
          <h2>Nasce dalle volte in cui ho dovuto scegliere tra restare fermo e costruire una via d’uscita.</h2>
          <div className="storyManifestoFacts">
            <span><strong>6</strong> svolte professionali</span>
            <span><strong>2003</strong> inizio nel lavoro individuale</span>
            <span><strong>2015</strong> coaching e PNL</span>
          </div>
        </section>

        <section className="storyTimeline sectionPad" id="svolte">
          <div className="storyTimelineIntro">
            <div className="sectionNumber">01 / LE SVOLTE</div>
            <h2>Non è stato un salto.<br /><em>È stato un ponte.</em></h2>
            <p>Ogni passaggio ha protetto qualcosa di importante e preparato quello successivo. È lo stesso principio che porto oggi nel cambiamento professionale.</p>
          </div>
          <div className="storyTimelineList">
            {storyMilestones.map((item, index) => (
              <article className="storyMoment" key={item.year}>
                <div className="storyMomentMarker"><span>{String(index + 1).padStart(2, '0')}</span></div>
                <div>
                  <p className="storyYear">{item.year} · {item.kicker}</p>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="storyLesson">
          <div className="storyLessonQuote">
            <Quote />
            <p>Non devi lasciare tutto domani. Devi smettere di lasciare al caso il tuo domani.</p>
          </div>
          <div className="storyLessonCopy">
            <div className="sectionNumber light">02 / COSA HO IMPARATO</div>
            <h2>La sicurezza non è il contrario del cambiamento.</h2>
            <p>Può diventarne la base. Un lavoro ponte, una competenza nuova, un tempo protetto o un piano B possono darti lo spazio necessario per scegliere senza paura e senza improvvisare.</p>
            <p>Per questo non ti dirò di mollare tutto. Ti aiuterò a gestire quello che senti, far riemergere ciò che desideri e capire qual è il primo passo possibile.</p>
          </div>
        </section>

        <section className="storyBook sectionPad">
          <div className="storyBookCover">
            <img src="/media/book-cover.jpg" alt="Copertina di Respira Immagina Agisci di Gabriele Ciandrini" />
          </div>
          <div>
            <div className="sectionNumber">03 / IL LIBRO</div>
            <h2>La storia intera è diventata un metodo.</h2>
            <p><strong>Respira. Immagina. Agisci.</strong> racconta da dove nasce il mio modo di lavorare: gestire lo stato emotivo, far riemergere desideri e ambizioni e trasformarli in passi concreti.</p>
            <p>Non è una biografia esposta in vetrina. È la prova che una vita professionale può essere riscritta più di una volta.</p>
            <div className="heroActions">
              <a className="primary" href={BOOK_URL}>Scopri il libro <BookOpen size={18} /></a>
              <a className="ghost darkGhost" href={AMAZON_URL}>Acquista su Amazon <ArrowRight size={18} /></a>
            </div>
          </div>
        </section>

        <section className="storyConversion sectionPad">
          <div>
            <p className="eyebrow"><span /> Ora parliamo di te</p>
            <h2>In quale punto della tua storia ti trovi?</h2>
            <p>Non serve avere già la risposta. Scegli la frase che ti somiglia di più: il messaggio sarà pronto e partiremo da lì.</p>
          </div>
          <div className="storyChoices" role="group" aria-label="Scegli la situazione che ti rappresenta">
            {[
              'Non so ancora quale direzione prendere',
              'So cosa vorrei fare, ma ho paura di rischiare',
              'Ho un progetto e voglio trasformarlo in un piano'
            ].map((choice) => (
              <button
                className={situation === choice ? 'active' : ''}
                type="button"
                onClick={() => setSituation(choice)}
                key={choice}
              >
                <span>{situation === choice ? <Check size={17} /> : null}</span>{choice}
              </button>
            ))}
            <a className="storyWhatsapp" href={whatsappStory}><MessageCircle /> Raccontami dove sei <ArrowRight /></a>
            <small>Prima sessione di coaching gratuita · online · 30 minuti</small>
          </div>
        </section>
      </main>
      <SiteFooter />
      <a className="mobileWhatsapp" href={whatsappStory}><MessageCircle size={18} /> Raccontami la tua situazione</a>
    </div>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [showIntro, setShowIntro] = useState(() => {
    if (typeof window === 'undefined') return false
    try {
      return window.sessionStorage.getItem('ria-intro-seen') !== '1'
    } catch {
      return true
    }
  })
  const [introLeaving, setIntroLeaving] = useState(false)
  const heroRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const hero = heroRef.current
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const finePointer = window.matchMedia('(pointer: fine)').matches
    const revealItems = [...document.querySelectorAll('[data-reveal]')]
    let pointerFrame = 0
    let scrollFrame = 0

    document.body.classList.add('motion-ready')

    const observer = !reduceMotion && 'IntersectionObserver' in window
      ? new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible')
              observer.unobserve(entry.target)
            }
          })
        }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' })
      : null

    revealItems.forEach((item) => {
      if (observer) observer.observe(item)
      else item.classList.add('is-visible')
    })

    const onPointerMove = (event) => {
      if (!hero || reduceMotion || !finePointer) return
      cancelAnimationFrame(pointerFrame)
      pointerFrame = requestAnimationFrame(() => {
        const x = ((event.clientX / window.innerWidth) - 0.5) * 2
        const y = ((event.clientY / window.innerHeight) - 0.5) * 2
        hero.style.setProperty('--pointer-x', x.toFixed(3))
        hero.style.setProperty('--pointer-y', y.toFixed(3))
      })
    }

    const onScrollMotion = () => {
      cancelAnimationFrame(scrollFrame)
      scrollFrame = requestAnimationFrame(() => {
        const scrollable = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
        const pageProgress = Math.min(window.scrollY / scrollable, 1)
        document.documentElement.style.setProperty('--page-progress', pageProgress.toFixed(4))
        if (!hero || reduceMotion) return
        const progress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1)
        hero.style.setProperty('--hero-scroll', progress.toFixed(3))
      })
    }

    onScrollMotion()
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('scroll', onScrollMotion, { passive: true })
    return () => {
      observer?.disconnect()
      cancelAnimationFrame(pointerFrame)
      cancelAnimationFrame(scrollFrame)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', onScrollMotion)
      document.body.classList.remove('motion-ready')
      document.documentElement.style.removeProperty('--page-progress')
    }
  }, [])

  useEffect(() => {
    if (!showIntro) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduceMotion) {
      try {
        window.sessionStorage.setItem('ria-intro-seen', '1')
      } catch {
        // The intro can still be skipped when browser storage is unavailable.
      }
      setShowIntro(false)
      return
    }

    document.body.classList.add('intro-lock')
    const leaveTimer = window.setTimeout(() => setIntroLeaving(true), 1950)
    const finishTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem('ria-intro-seen', '1')
      } catch {
        // The page remains fully usable even without browser storage.
      }
      setShowIntro(false)
    }, 2850)

    return () => {
      window.clearTimeout(leaveTimer)
      window.clearTimeout(finishTimer)
      document.body.classList.remove('intro-lock')
    }
  }, [showIntro])

  useEffect(() => {
    if (showIntro && !introLeaving) return
    const frame = requestAnimationFrame(() => heroRef.current?.classList.add('heroEntered'))
    return () => cancelAnimationFrame(frame)
  }, [showIntro, introLeaving])

  const submit = async (event) => {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setSending(true)
    setStatus('')
    if (!supabase) {
      setStatus('Il modulo sarà attivo con Supabase. Per ora scrivimi direttamente su WhatsApp.')
      setSending(false)
      return
    }
    const { error } = await supabase.from('contact_requests').insert(data)
    setSending(false)
    if (error) return setStatus('Invio non riuscito. Puoi contattarmi subito su WhatsApp.')
    event.currentTarget.reset()
    setStatus('Messaggio ricevuto. Ti risponderò presto.')
  }

  return (
    <>
      {showIntro && (
        <div className={`cinematicIntro ${introLeaving ? 'isLeaving' : ''}`} aria-hidden="true">
          <div className="introPanel introPanelLeft" />
          <div className="introPanel introPanelRight" />
          <div className="introAtmosphere" />
          <div className="introBrand"><span /> Gabriele Ciandrini</div>
          <div className="introSequence">
            <span className="introWord introWordOne"><small>01</small>Respira.</span>
            <span className="introWord introWordTwo"><small>02</small>Immagina.</span>
            <span className="introWord introWordThree"><small>03</small>Agisci.</span>
          </div>
          <p className="introPromise">Il cambiamento comincia quando torni a chiederti che cosa vuoi davvero.</p>
          <div className="introSweep" />
        </div>
      )}
      <div className="pageProgress" aria-hidden="true"><span /></div>
      <header className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <a className="brand" href="#top" aria-label="Gabriele Ciandrini, home">
          <span className="brandDot" /> Gabriele <strong>Ciandrini</strong>
        </a>
        <nav className={menuOpen ? 'links open' : 'links'} aria-label="Navigazione principale">
          <a href="#percorso" onClick={() => setMenuOpen(false)}>Il percorso</a>
          <a href="#metodo" onClick={() => setMenuOpen(false)}>Metodo</a>
          <a href={BOOK_URL} onClick={() => setMenuOpen(false)}>Il libro</a>
          <a href="/about-2/" onClick={() => setMenuOpen(false)}>Chi sono</a>
          <a href="#risorse" onClick={() => setMenuOpen(false)}>Risorse</a>
          <a className="navPrivate" href={CLIENT_ROOT}><ShieldCheck size={15} /> Area clienti</a>
          <a className="navCta" href="/cambia-direzione/">Prima sessione gratuita <ArrowRight size={16} /></a>
        </nav>
        <button className="menuButton" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Chiudi menu' : 'Apri menu'}>
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main id="top">
        <section className="hero" ref={heroRef}>
          <div className="heroGlow glowOne" />
          <div className="heroGlow glowTwo" />
          <div className="cinemaGrid" aria-hidden="true" />
          <div className="filmGrain" aria-hidden="true" />
          <div className="cinemaVignette" aria-hidden="true" />
          <div className="heroSignal" aria-hidden="true" />
          <div className="heroCopy">
            <p className="eyebrow"><span /> Per chi vuole cambiare davvero la propria vita lavorativa</p>
            <h1><span className="heroLine">Non ti senti più</span><span className="heroLine">al tuo posto <em>nel lavoro?</em></span></h1>
            <p className="heroStatement">Ritrova ciò che desideri davvero.</p>
            <p className="lead">Ti aiuto a far riemergere desideri, sogni e ambizioni messi da parte e a trasformarli, passo dopo passo, in una vita lavorativa più tua.</p>
            <div className="heroActions">
              <a className="primary" href="/cambia-direzione/">Prima sessione di coaching gratuita <ArrowRight size={18} /></a>
              <a className="ghost" href="#percorso">Scopri il percorso <ArrowDown size={17} /></a>
            </div>
            <div className="heroMeta">
              <span><MapPin size={15} /> Studio ad Ancona</span>
              <span><Check size={15} /> Online in tutta Italia</span>
            </div>
          </div>
          <div className="heroPortrait">
            <div className="portraitAura" aria-hidden="true" />
            <div className="portraitFrame">
              <img src={images.homeHero} alt="Gabriele Ciandrini, coach per il cambiamento professionale, davanti a una strada verso una nuova direzione" fetchpriority="high" decoding="async" />
            </div>
            <div className="floatingCard">
              <span className="pulse" />
              <p>La tua prossima direzione<br /><strong>inizia da una domanda.</strong></p>
            </div>
            <div className="orbit orbitOne" />
            <div className="orbit orbitTwo" />
            <div className="cinemaCoordinates" aria-hidden="true"><span>43.6158° N</span><span>13.5189° E</span></div>
          </div>
          <div className="heroScrollCue" aria-hidden="true"><span>SCORRI</span><i /></div>
        </section>

        <section className="marquee" aria-label="Principi del percorso">
          <div>CHIAREZZA <span>✦</span> DIREZIONE <span>✦</span> METODO <span>✦</span> AZIONE <span>✦</span> CHIAREZZA <span>✦</span> DIREZIONE</div>
        </section>

        <section className="credibility" aria-label="Esperienza e modalità di lavoro" data-reveal="up">
          <article><strong>2003</strong><span>Inizio del lavoro<br />sulla persona</span></article>
          <article><strong>2015</strong><span>Coaching e PNL<br />integrati nel metodo</span></article>
          <article><strong>Ancona</strong><span>In studio,<br />in un ambiente riservato</span></article>
          <article><strong>Online</strong><span>Incontri disponibili<br />in tutta Italia</span></article>
        </section>

        <section className="pain sectionPad" data-reveal="up">
          <div className="sectionNumber">00 / IL PUNTO DI PARTENZA</div>
          <div className="painGrid">
            <h2>Il blocco non è una colpa.<br /><em>È qualcosa da comprendere.</em></h2>
            <div>
              <p>Se continui a rimandare, forse non ti manca il coraggio. Può darsi che la paura di perdere ciò che hai costruito copra quello che desideri davvero.</p>
              <p>Non partiamo da un curriculum o da un altro posto da trovare. Partiamo da te: che cosa non ti somiglia più e che cosa continua a tornare nei tuoi pensieri?</p>
              <ArrowLink href="/2026/07/29/il-blocco-non-e-una-colpa-cambiare-lavoro/">Scopri le 7 domande che sbloccano la scelta</ArrowLink>
            </div>
          </div>
        </section>

        <section className="paths sectionPad" id="percorso" data-reveal="up">
          <div className="sectionHead">
            <div className="sectionNumber">01 / UN PERCORSO UNICO</div>
            <h2>Dalla confusione a una direzione che <em>puoi costruire.</em></h2>
            <p className="singlePathIntro">Un percorso individuale per cambiare lavoro, crescere come dipendente o preparare un progetto indipendente. La meta cambia; il metodo resta uno.</p>
          </div>
          <div className="singlePath">
            <div className="singlePathTop">
              <p><span className="pulse" /> Ad Ancona e online</p>
              <Compass size={38} strokeWidth={1.4} />
            </div>
            <div className="singlePathPromise">
              <span>IL PERCORSO DIREZIONE</span>
              <h3>Non ti aiuto a “mollare tutto”.<br />Ti aiuto a costruire il passaggio.</h3>
            </div>
            <div className="singlePathPhases">
              {journeyPhases.map((phase) => (
                <article key={phase.number}>
                  <span>{phase.number}</span>
                  <h4>{phase.title}</h4>
                  <p>{phase.text}</p>
                </article>
              ))}
            </div>
            <div className="singlePathAction">
              <p>Partiamo dalla tua situazione reale, senza formule standard.</p>
              <a className="primary" href="/cambia-direzione/">Prima sessione di coaching gratuita <ArrowRight size={18} /></a>
            </div>
          </div>
        </section>

        <section className="method" id="metodo" data-reveal="soft">
          <div className="methodVisual">
            <img src={images.method} alt="Gabriele Ciandrini e il percorso del metodo Respira Immagina Agisci" />
            <div className="methodStamp">R · I · A</div>
          </div>
          <div className="methodCopy">
            <div className="sectionNumber light">02 / IL METODO</div>
            <h2>Respira.<br />Immagina.<br /><em>Agisci.</em></h2>
            <p className="methodIntro">Prima impari a gestire quello che senti. Poi torni a chiederti che cosa vuoi davvero. Infine cominci a trasformarlo in qualcosa di concreto.</p>
            <div className="methodSteps">
              {method.map((item, index) => (
                <article key={item.word}>
                  <span style={{ background: item.color }}>{index + 1}</span>
                  <div><h3>{item.word}</h3><p>{item.text}</p></div>
                </article>
              ))}
            </div>
            <ArrowLink href="/metodo-respira-immagina-agisci/" className="lightLink">Scopri il metodo completo</ArrowLink>
          </div>
        </section>

        <section className="about sectionPad" id="chi-sono" data-reveal="up">
          <div className="aboutImages">
            <img className="aboutMain" src={images.studio3} alt="Lo studio di coaching di Gabriele Ciandrini ad Ancona" />
            <img className="aboutDetail" src={images.studio4} alt="Dettaglio dello studio di Gabriele Ciandrini" />
            <span>ANCONA<br />43.6158° N</span>
          </div>
          <div className="aboutCopy">
            <div className="sectionNumber">03 / CHI SONO</div>
            <h2>Non insegno il cambiamento. L’ho attraversato.</h2>
            <p className="bigText">Impresa di famiglia, fabbrica, autobus, personal training, studio privato, coaching: ho cambiato lavoro più volte senza affidare il futuro al caso.</p>
            <p>Ho usato impieghi stabili come ponti, studiato mentre lavoravo e accettato di ricominciare dal basso. Oggi aiuto chi non si sente più al proprio posto e vuole costruire una vita lavorativa più sua.</p>
            <blockquote><Quote size={26} /><p>La mia storia non è il centro del percorso. È la prova che un passaggio può essere preparato.</p></blockquote>
            <ArrowLink href="/about-2/">Leggi la storia delle mie svolte</ArrowLink>
          </div>
        </section>

        <section className="studio" id="studio" data-reveal="soft">
          <div className="studioCopy">
            <div className="sectionNumber light">04 / DOVE LAVORIAMO</div>
            <h2>Uno spazio per fermarti.<br /><em>E ripartire.</em></h2>
            <p>Ricevo nel mio studio ad Ancona e lavoro online con persone in tutta Italia. Il primo incontro serve a capire se e come posso aiutarti, senza pressioni.</p>
            <div className="studioFacts">
              <span><MapPin /> Ancona</span>
              <span><MessageCircle /> Online</span>
            </div>
            <ArrowLink href="/cambiare-lavoro-ancona/" className="lightLink">Scopri il percorso per cambiare lavoro ad Ancona</ArrowLink>
          </div>
          <div className="studioGallery" role="group" aria-label="Foto dello studio di Ancona">
            {studioPhotos.map((photo) => (
              <a href={photo.full} key={photo.number}>
                <img
                  src={photo.small}
                  srcSet={`${photo.small} 720w, ${photo.full} 1440w`}
                  sizes={photo.number === 5
                    ? '(max-width: 800px) calc(100vw - 40px), 56vw'
                    : '(max-width: 520px) calc(100vw - 40px), (max-width: 800px) 47vw, 28vw'}
                  width={1440}
                  height={photo.height}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                />
              </a>
            ))}
          </div>
        </section>

        <section className="book sectionPad" data-reveal="up">
          <div className="bookIcon"><BookOpen size={52} /></div>
          <div>
            <div className="sectionNumber">05 / IL LIBRO</div>
            <h2>Respira. Immagina. Agisci.</h2>
            <p>La storia vera da cui nasce il cuore del mio metodo: dalla malattia affrontata fin da bambino alle crisi, ai cambiamenti professionali e alle ripartenze.</p>
          </div>
          <div className="bookActions">
            <ArrowLink href={BOOK_URL}>Scopri il libro</ArrowLink>
            <a href={AMAZON_URL} className="smallLink">Acquista su Amazon <ChevronRight size={15} /></a>
          </div>
        </section>

        <section className="resources sectionPad" id="risorse" data-reveal="up">
          <div className="sectionHead resourcesHead">
            <div className="sectionNumber">06 / RISORSE</div>
            <h2>Idee che non durano cinque minuti.</h2>
            <p>Riflessioni e strumenti pratici su lavoro, identità, paure, obiettivi e cambiamento.</p>
          </div>
          <div className="articleGrid">
            {articles.map(([title, url, tag], index) => (
              <a href={url} className="articleCard" key={title}>
                <span className="articleIndex">0{index + 1}</span>
                <span className="tag">{tag}</span>
                <h3>{title}</h3>
                <span className="read">Leggi l’articolo <ArrowRight size={16} /></span>
              </a>
            ))}
          </div>
          <ArrowLink href="/articoli/" className="allArticles">Esplora tutti gli articoli</ArrowLink>
        </section>

        <section className="wheel" data-reveal="soft">
          <div>
            <div className="sectionNumber light">STRUMENTO GRATUITO</div>
            <h2>Quanto è equilibrata la tua vita, davvero?</h2>
            <p>La Ruota della Vita ti aiuta a osservare lavoro, salute, relazioni, crescita, tempo e soddisfazione con maggiore chiarezza.</p>
            <ArrowLink href="/ruota-della-vita/" className="lightLink">Scopri la Ruota della Vita</ArrowLink>
          </div>
          <div className="wheelGraphic"><span>10</span><span>8</span><span>6</span><span>4</span><span>2</span></div>
        </section>

        <section className="compassStart sectionPad" data-reveal="up">
          <div>
            <div className="sectionNumber">UN PRIMO PASSO DA FARE DA SOLO</div>
            <h2>Che cosa conta davvero per te nel lavoro?</h2>
            <p>La Bussola dei Valori è un percorso guidato per mettere in ordine i tuoi valori e capire quali condizioni vuoi ritrovare nel tuo prossimo lavoro o progetto. Ti servono circa 45–60 minuti e puoi farla in più volte.</p>
            <ArrowLink href="/bussola-dei-valori/">Scopri la Bussola dei Valori</ArrowLink>
          </div>
        </section>

        <section className="contact sectionPad" id="contatti" data-reveal="up">
          <div className="contactIntro">
            <p className="eyebrow"><span /> Il prossimo passo</p>
            <h2>Partiamo da una domanda concreta.</h2>
            <p className="contactQuestion">Qual è la strada professionale più giusta per te?</p>
            <a className="whatsappBig" href={WHATSAPP}><MessageCircle /> Scrivimi su WhatsApp <ArrowRight /></a>
          </div>
          <form onSubmit={submit}>
            <p>Oppure raccontami qui il tuo momento.</p>
            <label>Come ti chiami?<input name="name" required maxLength="100" autoComplete="name" placeholder="Nome e cognome" /></label>
            <label>Dove posso risponderti?<input name="email" type="email" required maxLength="200" autoComplete="email" placeholder="La tua email" /></label>
            <label>Cosa vorresti cambiare?<textarea name="message" required maxLength="3000" rows="4" placeholder="Scrivi liberamente…" /></label>
            <p className="formPrivacy">Userò questi dati solo per rispondere alla tua richiesta. Non inserire informazioni sanitarie o particolarmente delicate. Leggi la <a href={PRIVACY_URL}>Privacy Policy</a>.</p>
            <button className="primary" type="submit" disabled={sending}>{sending ? 'Invio…' : 'Invia il messaggio'} <ArrowRight size={18} /></button>
            {status && <p className="formStatus" role="status">{status}</p>}
          </form>
        </section>
      </main>

      <a className="mobileWhatsapp" href={WHATSAPP}><MessageCircle size={20} /> Parliamone</a>

      <footer>
        <div><a className="brand footerBrand" href="#top"><span className="brandDot" /> Gabriele <strong>Ciandrini</strong></a><p>Coach per il cambiamento professionale<br />ad Ancona e online.</p></div>
        <div className="footerLinks"><a href="#percorso">Il percorso</a><a href="#metodo">Metodo</a><a href="/about-2/">Chi sono</a><a href="#risorse">Articoli</a><a href={CLIENT_ROOT}>Area clienti</a><a href="/cambia-direzione/">Guida gratuita</a></div>
        <div className="footerLinks"><a href={WHATSAPP}>WhatsApp</a><a href="https://www.facebook.com/coachgabrieleciandrini">Facebook</a><a href="/contatti/">Contatti</a><a href={PRIVACY_URL}>Privacy Policy</a><a href={COOKIE_URL}>Cookie Policy</a></div>
        <p className="copyright">© {new Date().getFullYear()} Gabriele Ciandrini · P. IVA 02815060423</p>
      </footer>
    </>
  )
}

const currentPath = normalizePath(window.location.pathname)
const isBookPage = currentPath === BOOK_URL
const isArticlesPage = currentPath === '/articoli/'
const isAboutPage = currentPath === '/about-2/'
const isPrivacyPage = currentPath === PRIVACY_URL
const isCookiePage = currentPath === COOKIE_URL
const isLeadLandingPage = currentPath === '/cambia-direzione/'
const isLeadThankYouPage = currentPath === '/grazie-per-il-workbook/'
const isOnlineWorkbookPage = currentPath === WORKBOOK_PATH
const isSessionWorkbookPage = currentPath === SESSION_WORKBOOK_PATH
const isValuesGoalWorkbookPage = currentPath === VALUES_GOAL_PATH
const isValuesCompassSalesPage = currentPath === '/bussola-dei-valori/'
const isSocialHubPage = currentPath === '/inizia/'
const isProposalPage = currentPath === '/proposta-percorso/'
const isClientAreaPage = currentPath.startsWith(CLIENT_ROOT)
const root = ReactDOM.createRoot(document.getElementById('root'))
const renderPage = (page) => root.render(<React.StrictMode>{page}</React.StrictMode>)

if (currentPath === '/') {
  renderPage(<App />)
} else if (isBookPage) {
  renderPage(<BookPage />)
} else if (isAboutPage) {
  renderPage(<AboutPage />)
} else if (isPrivacyPage) {
  renderPage(<LegalPage type="privacy" />)
} else if (isCookiePage) {
  renderPage(<LegalPage type="cookie" />)
} else if (isLeadLandingPage) {
  renderPage(<LeadLandingPage />)
} else if (isLeadThankYouPage) {
  renderPage(<LeadThankYouPage />)
} else if (isOnlineWorkbookPage) {
  renderPage(<OnlineWorkbookPage />)
} else if (isSessionWorkbookPage) {
  renderPage(<SessionWorkbookPage />)
} else if (isValuesGoalWorkbookPage) {
  renderPage(<ValuesGoalWorkbookPage />)
} else if (isValuesCompassSalesPage) {
  renderPage(<ValuesCompassSalesPage />)
} else if (isSocialHubPage) {
  renderPage(<SocialHubPage />)
} else if (isProposalPage) {
  renderPage(<ProposalPage />)
} else if ((import.meta.env.DEV || import.meta.env.VITE_COURSE_PAGE_PREVIEW === 'true') && currentPath === coursePage.path) {
  renderPage(<CoursePage />)
} else if (isClientAreaPage) {
  import('./ClientArea').then(({ ClientAreaPage }) => renderPage(<ClientAreaPage />)).catch(() => renderPage(<NotFoundPage />))
} else {
  import('./data/wordpress-content.json').then(({ default: importedContent }) => {
    const wordpressContent = [...socialVideoPosts, ...importedContent]
    const posts = wordpressContent
      .filter((item) => item.type === 'post')
      .sort((a, b) => new Date(b.date) - new Date(a.date))
    const currentItem = wordpressContent.find((item) => normalizePath(item.path) === currentPath)
    renderPage(
      isArticlesPage
        ? <ArticlesPage posts={posts} />
        : currentItem
          ? <ContentPage item={currentItem} posts={posts} />
          : <NotFoundPage />
    )
  }).catch(() => renderPage(<NotFoundPage />))
}
