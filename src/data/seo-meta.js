import { videoForPath, videoHtmlFor } from './social-videos.js'
import { studioPhotos } from './studio-photos.js'
export const SITE_NAME = 'Gabriele Ciandrini'
export const SITE_ORIGIN = 'https://gabrieleciandrini.com'
export const DEFAULT_SOCIAL_IMAGE = '/media/gabriele-social-preview-v2.jpg'
export const HOME_TITLE = 'Gabriele Ciandrini | Coach per cambiare lavoro ad Ancona e online'
export const HOME_DESCRIPTION = 'Coaching per il cambiamento professionale ad Ancona e online. Chiarisci cosa desideri dal lavoro e costruisci un percorso concreto verso la tua nuova direzione.'

export const homeFeaturedArticles = [
  ['Il blocco non è una colpa: cosa ti impedisce di cambiare lavoro', '/2026/07/29/il-blocco-non-e-una-colpa-cambiare-lavoro/', 'Blocchi'],
  ['Cambiare lavoro senza buttarsi nel vuoto: da dove iniziare', '/2026/07/08/cambiare-lavoro-senza-buttarsi-nel-vuoto/', 'Cambiamento'],
  ['Quanto ti stanno pagando per non farti realizzare i tuoi sogni?', '/2026/07/20/quanto-ti-stanno-pagando-per-non-farti-realizzare-i-tuoi-sogni/', 'Scelte'],
  ['Rompere le etichette per liberare il tuo successo', '/2023/10/16/titolo-rompere-le-etichette-per-liberare-il-tuo-successo/', 'Identità'],
  ['Cambia il tuo dialogo interno per trasformare la tua vita', '/2023/10/09/cambia-il-tuo-dialogo-interno-per-trasformare-la-tua-vita/', 'Consapevolezza'],
  ['Lavori solo per soldi oppure anche per la passione?', '/2023/09/26/lavori-solo-per-soldi-oppure-anche-per-la-passione-due-approcci-diversi-per-una-vita-significativa/', 'Lavoro'],
  ['La resilienza: superare le avversità e realizzare ciò che desideri', '/2023/09/25/la-resilienza-la-chiave-per-superare-le-avversita-e-realizzare-cio-che-desideri/', 'Crescita'],
]

const titleOverrides = {
  '/cambiare-lavoro-ancona/': 'Cambiare lavoro ad Ancona: da dove iniziare',
  '/coach-cambiamento-professionale-ancona/': 'Coach per il cambiamento professionale ad Ancona',
  '/coach-cambiamento-professionale-online/': 'Coaching online per cambiare lavoro | Gabriele Ciandrini',
  '/contatti/': 'Contatti e studio ad Ancona | Gabriele Ciandrini',
  '/2022/01/13/sogni-obiettivi/': 'Sogni e obiettivi: dal desiderio al piano professionale',
  '/2023/09/14/dai-un-pesce-ad-un-uomo-e-lo-nutrirai-per-un-giorno-insegnagli-a-pescare-e-lo-nutrirai-per-tutta-la-vita/': 'Come costruire una nuova strada lavorativa',
  '/2023/09/20/la-differenza-tra-psicologo-e-life-coach-due-figure-diverse-ma-complementari-nel-percorso-di-crescita-personale/': 'Psicologo o life coach? Differenze e come scegliere',
  '/2023/09/23/il-trio-vincente-pazienza-tempo-e-perseveranza/': 'Pazienza, tempo e perseveranza per cambiare lavoro',
  '/2023/09/25/la-resilienza-la-chiave-per-superare-le-avversita-e-realizzare-cio-che-desideri/': 'Resilienza nel cambiamento professionale',
  '/2023/10/09/cambia-il-tuo-dialogo-interno-per-trasformare-la-tua-vita/': 'Dialogo interno e cambiamento professionale',
}

const descriptionOverrides = {
  '/cambiare-lavoro-ancona/': 'Vuoi cambiare azienda, ruolo o settore? Usa la guida per individuare il primo passo e scopri come funziona il colloquio gratuito ad Ancona.',
  '/coach-cambiamento-professionale-ancona/': 'Incontra Gabriele Ciandrini nel suo studio ad Ancona per chiarire la tua direzione lavorativa e preparare il prossimo passo.',
  '/coach-cambiamento-professionale-online/': 'Un percorso individuale online per capire che lavoro vuoi fare, esplorare alternative e costruire un piano di cambiamento sostenibile.',
  '/about-2/': 'La storia di Gabriele Ciandrini e il lavoro con chi non si sente più al proprio posto e vuole costruire una vita lavorativa più sua.',
  '/metodo-respira-immagina-agisci/': 'Gestisci il tuo stato emotivo, ritrova desideri e ambizioni messi da parte e trasformali in scelte e passi concreti.',
  '/incontro-gratuito/': 'Un incontro gratuito per partire dalla tua situazione e capire come trasformare ciò che desideri in passi concreti.',
  '/ruota-della-vita/': 'Scopri la Ruota della Vita: uno strumento di coaching per osservare lavoro, relazioni, salute e crescita e scegliere da quale area ripartire.',
  '/2026/07/20/quanto-ti-stanno-pagando-per-non-farti-realizzare-i-tuoi-sogni/': 'Quanto pesa davvero la sicurezza economica sulle tue scelte? Una riflessione concreta per proteggere ciò che hai senza rinunciare a ciò che desideri.',
}

const headingOverrides = {
  '/cambiare-lavoro-ancona/': 'Cambiare lavoro ad Ancona senza buttarti nel vuoto',
  '/about-2/': 'Non insegno il cambiamento. L’ho attraversato.',
  '/incontro-gratuito/': 'Partiamo dalla situazione in cui ti trovi oggi',
}

const localCareerPageHtml = `
<section>
  <p class="has-large-font-size wp-block-paragraph">Non ti riconosci più nel tuo lavoro, ma non puoi rinunciare da un giorno all’altro al reddito attuale? <strong>Cambiare lavoro ad Ancona</strong> non significa mollare tutto: significa capire che cosa desideri davvero e preparare il passaggio con metodo.</p>
  <p class="wp-block-paragraph">Il punto di partenza è distinguere ciò che non funziona più da ciò che vuoi proteggere: reddito, famiglia, tempo, competenze e stabilità. Solo dopo puoi valutare se cercare un nuovo impiego, costruire un’attività indipendente o attraversare una transizione graduale.</p>
  <figure class="wp-block-image size-large"><img loading="eager" decoding="async" width="1024" height="576" src="/media/file_0000000009c87246a6cab8c92bd8d8ad123945162956070555-b99cbc5825.png" alt="Gabriele Ciandrini, coach per il cambiamento professionale ad Ancona" /></figure>
</section>

<section>
  <h2>Che cosa vuoi cambiare davvero?</h2>
  <p>Un <strong>cambio lavoro ad Ancona</strong> può nascondere bisogni diversi. Potresti voler cambiare azienda, ruolo, settore oppure il modo in cui lavori: ritmi, responsabilità, autonomia, ambiente e rapporto tra lavoro e vita personale. Chiarire questa differenza evita di spostare lo stesso problema in un posto nuovo.</p>
  <ul>
    <li><strong>Cambiare azienda:</strong> il ruolo ti interessa ancora, ma il contesto non ti permette più di esprimerti.</li>
    <li><strong>Cambiare ruolo o settore:</strong> vuoi usare capacità diverse e costruire una vita lavorativa che ti somigli di più.</li>
    <li><strong>Cambiare modo di lavorare:</strong> cerchi più autonomia, flessibilità o un equilibrio diverso.</li>
  </ul>
</section>

<section>
  <h2>Un esercizio per capire da dove partire</h2>
  <p>Scrivi due risposte: «Del mio lavoro attuale vorrei tenere…» e «Nel prossimo vorrei trovare…». Poi scegli che cosa verificare per primo.</p>
  <ul>
    <li><strong>Azienda:</strong> se ti piace quello che fai ma ti pesa l'ambiente, individua una condizione che vuoi trovare altrove, come orari prevedibili o maggiore autonomia. Chiedi a chi lavora in un'altra azienda come funziona lì.</li>
    <li><strong>Ruolo:</strong> se ti interessa il settore ma vuoi fare altro durante la giornata, scegli una mansione che vorresti provare e chiedi a chi la svolge di raccontarti una giornata tipo.</li>
    <li><strong>Settore:</strong> se vuoi esplorare un altro ambito, confronta tre annunci che ti interessano. Segna una competenza che hai già e una che dovresti mettere alla prova.</li>
  </ul>

  <h2>Tre direzioni possibili, non una risposta uguale per tutti</h2>
  <h3>Restare dipendente cambiando posizione</h3>
  <p>Puoi preparare un passaggio verso un’altra azienda, un ruolo diverso o un settore più coerente, valorizzando competenze ed esperienza senza rinunciare alla stabilità del lavoro dipendente.</p>
  <h3>Diventare indipendente</h3>
  <p>Puoi trasformare un’idea o una competenza in un progetto autonomo, verificando prima domanda, offerta, costi, tempi e sostenibilità economica.</p>
  <h3>Costruire una transizione graduale</h3>
  <p>Puoi mantenere il reddito attuale mentre testi una nuova direzione, sviluppi competenze e crei una base concreta. Il lavoro di oggi può diventare il ponte verso quello di domani.</p>
</section>

<section>
  <h2>Non abbandonare tutto senza una base economica</h2>
  <p>La sicurezza non è il contrario del cambiamento: può esserne la base. Prima di una scelta irreversibile servono margine economico, tempi realistici, ipotesi da verificare e un piano alternativo. L’obiettivo non è eliminare ogni rischio, ma evitare che la fretta decida al posto tuo.</p>
</section>

<section>
  <h2>Il metodo Respira. Immagina. Agisci.</h2>
  <p><strong>Respira</strong>: impari a gestire il tuo stato emotivo, senza lasciare che paura o impulso decidano al posto tuo. <strong>Immagina</strong>: fai riemergere desideri, sogni e ambizioni messi da parte. <strong>Agisci</strong>: trasformi ciò che desideri in scelte e passi concreti.</p>
  <p>Questo è il cuore del mio lavoro come <strong>coach per il cambiamento professionale ad Ancona</strong>: aiutarti a passare dalla confusione a una scelta concreta, senza formule standard e senza promettere scorciatoie.</p>
  <p><a href="/metodo-respira-immagina-agisci/">Approfondisci il metodo Respira. Immagina. Agisci.</a> Se vuoi conoscere come si svolge il percorso, leggi la pagina dedicata al <a href="/coach-cambiamento-professionale-ancona/">coaching professionale ad Ancona</a>.</p>
</section>

<section>
  <h2>Esperienza reale nei cambiamenti professionali</h2>
  <p>Ho chiuso un’impresa di famiglia, lavorato in fabbrica, guidato autobus, studiato mentre lavoravo, iniziato da cinque euro l’ora e costruito gradualmente la mia attività. Non insegno il cambiamento soltanto dai libri: l’ho attraversato più volte, proteggendo ciò che era necessario mentre preparavo il passo successivo.</p>
  <p><a href="/about-2/">Leggi la storia delle mie svolte professionali.</a></p>
</section>

<section>
  <h2>Orientamento professionale ad Ancona e online</h2>
  <p>Il percorso è disponibile nel mio studio ad Ancona e online in tutta Italia. L’<strong>orientamento professionale ad Ancona</strong> parte dalla tua situazione reale: lavoro attuale, risorse, vincoli, possibilità locali e opportunità che puoi esplorare anche oltre il territorio.</p>
  <p>Se preferisci lavorare a distanza, puoi approfondire il <a href="/coach-cambiamento-professionale-online/">coaching per il cambiamento professionale online</a>.</p>
</section>

<section>
  <h2>Domande frequenti</h2>
  <h3>Devo licenziarmi prima di capire che cosa voglio?</h3>
  <p>No. Nella maggior parte dei casi è più utile chiarire direzione, vincoli e risorse mentre conservi una base economica.</p>
  <h3>Come scelgo tra lavoro dipendente e indipendente?</h3>
  <p>Confronta valori, bisogno di sicurezza, autonomia desiderata, competenze, mercato e sostenibilità. La scelta non deve essere ideologica: deve funzionare nella tua vita reale.</p>
  <h3>Il percorso è solo per chi vive ad Ancona?</h3>
  <p>No. Puoi lavorare con me ad Ancona oppure online in tutta Italia.</p>
  <h3>Quanto tempo serve per cambiare lavoro?</h3>
  <p>Dipende dal punto di partenza e dalla direzione. Il primo obiettivo è definire il prossimo passo verificabile, non forzare una scadenza uguale per tutti.</p>
</section>

<section>
  <h2>Da dove iniziare</h2>
  <p>Puoi partire dalla <a href="/cambia-direzione/">guida gratuita per preparare la sessione</a> oppure richiedere direttamente un incontro conoscitivo gratuito per mettere a fuoco il problema e capire se il percorso è adatto alla tua situazione.</p>
  <div class="wp-block-buttons"><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="/incontro-gratuito/">Richiedi l’incontro conoscitivo gratuito</a></div></div>
  <p>Per approfondire: <a href="/2026/07/08/cambiare-lavoro-senza-buttarsi-nel-vuoto/">come cambiare lavoro senza buttarti nel vuoto</a> e <a href="/2026/06/29/come-capire-se-e-il-momento-di-cambiare-lavoro/">come capire se è il momento di cambiare lavoro</a>.</p>
</section>`

const positioningContentOverrides = {
  '/about-2/': `
<section>
  <p class="has-large-font-size wp-block-paragraph">Aiuto le persone che non si sentono più al proprio posto nel lavoro e vogliono cambiare davvero. Persone che, tra responsabilità, quotidianità e sicurezza, hanno messo da parte sogni, desideri e ambizioni.</p>
  <p>Non sono arrivato qui seguendo una strada dritta. Ho chiuso un’impresa di famiglia, lavorato in fabbrica, guidato autobus, studiato mentre lavoravo, ricominciato dal basso e costruito nel tempo la mia attività.</p>
  <p>So che cosa significa sentire che il lavoro non ti somiglia più e, nello stesso tempo, avere paura di perdere ciò che hai costruito.</p>
</section>
<section>
  <h2>Il lavoro che faccio oggi</h2>
  <p>Non trovo lavoro alle persone, non preparo curriculum e non insegno a sostenere colloqui. Il mio lavoro comincia prima: ti aiuto a capire che cosa desideri davvero e a trasformarlo in un cambiamento concreto della tua vita lavorativa.</p>
  <p>Non devi avere già una risposta. Puoi arrivare con dubbi, paura, un’idea ancora confusa o soltanto con la consapevolezza che non vuoi continuare così per altri dieci anni.</p>
</section>
<section>
  <h2>Come lavoriamo</h2>
  <p>Con il metodo <strong>Respira. Immagina. Agisci.</strong> impari prima a gestire il tuo stato emotivo. Poi fai riemergere desideri e ambizioni che la quotidianità ha messo da parte. Infine trasformi ciò che desideri in scelte e passi concreti.</p>
  <p>Non ti spingo a mollare tutto. Ti accompagno a costruire il primo passo possibile, rispettando responsabilità, tempi e vita reale.</p>
</section>
<section>
  <h2>Per chi è questo percorso</h2>
  <p>È per chi sente che il proprio lavoro non lo rappresenta più ed è disposto a mettersi realmente in gioco. Puoi essere occupato, precario, disoccupato o in NASpI: la condizione di partenza non è ciò che ti definisce. Conta il desiderio di costruire qualcosa di diverso.</p>
  <p><a href="/incontro-gratuito/">Richiedi un incontro gratuito e partiamo dalla situazione in cui ti trovi oggi.</a></p>
</section>`,
  '/metodo-respira-immagina-agisci/': `
<section>
  <p class="has-large-font-size wp-block-paragraph">Prima impari a gestire quello che senti. Poi torni a chiederti che cosa vuoi davvero. Infine cominci a trasformarlo in qualcosa di concreto.</p>
  <p>Respira. Immagina. Agisci. è il metodo che uso con chi non si sente più al proprio posto nel lavoro e vuole costruire una vita lavorativa più sua.</p>
</section>
<section>
  <h2>Respira</h2>
  <p>Impara a gestire il tuo stato emotivo, senza lasciare che paura, ansia, rabbia o impulso decidano al posto tuo. Non significa ignorare quello che provi: significa creare lo spazio necessario per ascoltarlo senza esserne trascinato.</p>
  <p><a href="/gestione-stato-emotivo/">Approfondisci la gestione dello stato emotivo</a> per affrontare le decisioni lavorative con maggiore lucidità.</p>
</section>
<section>
  <h2>Immagina</h2>
  <p>Fai riemergere desideri, sogni e ambizioni che la quotidianità ha messo da parte e comincia a immaginare una vita lavorativa diversa. Non parti da un elenco di mestieri: parti da ciò che ti manca, da ciò che vuoi proteggere e da ciò che continua a chiamarti.</p>
  <p>Puoi approfondire come riconoscere i tuoi <a href="/valori-4/">valori professionali</a> o iniziare in autonomia con la <a href="/bussola-dei-valori/">Bussola dei Valori</a>.</p>
</section>
<section>
  <h2>Agisci</h2>
  <p>Smetti di rimandare e trasforma quello che desideri in scelte e passi concreti. Non devi cambiare tutto domani: devi capire quale azione può avvicinarti alla vita lavorativa che vuoi costruire.</p>
  <p>Approfondisci come definire i tuoi <a href="/obiettivi/">obiettivi professionali</a> e costruire un <a href="/piano-dazione/">piano d’azione per cambiare lavoro</a>.</p>
</section>
<section>
  <h2>Che cosa non è questo percorso</h2>
  <p>Non è un servizio di ricerca del lavoro, revisione del curriculum o preparazione ai colloqui. E non serve soltanto a passare da un’azienda a un’altra mantenendo lo stesso tipo di vita. Serve a capire che cosa vuoi davvero costruire e a iniziare a farlo.</p>
  <p><a href="/incontro-gratuito/">Se vuoi trasformare quello che senti in passi concreti, possiamo ragionarci insieme.</a></p>
</section>`,
  '/incontro-gratuito/': `
<section>
  <p class="has-large-font-size wp-block-paragraph">Se non ti senti più al tuo posto nel lavoro, il primo incontro serve a mettere ordine nella situazione che stai vivendo e a capire che cosa desideri davvero.</p>
  <p>Non è un colloquio di lavoro. Non preparo curriculum, non propongo offerte e non prometto soluzioni veloci. È una conversazione riservata per capire se il mio percorso può aiutarti a trasformare ciò che senti in un cambiamento concreto.</p>
</section>
<section>
  <h2>Da dove partiamo</h2>
  <p>Partiamo dal lavoro che fai oggi, da ciò che non ti somiglia più, da quello che hai messo da parte e dalle paure che ti fanno rimandare. Non devi arrivare con una decisione già presa.</p>
</section>
<section>
  <h2>A chi è rivolto</h2>
  <p>A chi vuole cambiare davvero la propria vita lavorativa ed è disposto a rimettersi in gioco. Puoi essere occupato, precario, disoccupato o in NASpI. Questo spazio non è invece pensato per chi cerca soltanto offerte di lavoro, una revisione del curriculum o tecniche per affrontare un colloquio.</p>
</section>
<section>
  <h2>Che cosa succede dopo</h2>
  <p>Alla fine avrai una lettura più chiara del punto in cui ti trovi. Se il percorso è adatto alla tua situazione, ti spiegherò come possiamo lavorare insieme. Altrimenti avrai comunque individuato una domanda o un primo passo utile.</p>
  <div class="wp-block-buttons"><div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="/cambia-direzione/">Prima sessione di coaching gratuita</a></div></div>
  <p><small>Prima dell’incontro compilerai una breve guida di sei domande. Al termine potrai scegliere direttamente giorno e orario.</small></p>
</section>`,
}

export const cleanMetaText = (value = '') => String(value)
  .replace(/<[^>]+>/g, ' ')
  .replace(/&hellip;/g, '…')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&quot;/g, '"')
  .replace(/&#0?39;/g, "'")
  .replace(/\s+/g, ' ')
  .trim()

const truncateAtWord = (value, max = 160) => {
  const clean = cleanMetaText(value)
  if (clean.length <= max) return clean
  const shortened = clean.slice(0, max - 1).replace(/\s+\S*$/, '')
  return `${shortened}…`
}

export const seoTitleFor = (item) => {
  const preferred = titleOverrides[item.path] || cleanMetaText(item.title)
  const branded = `${preferred} | ${SITE_NAME}`
  return branded.length <= 65 ? branded : preferred
}

export const pageHeadingFor = (item) => headingOverrides[item.path] || cleanMetaText(item.title)

export const seoDescriptionFor = (item) => truncateAtWord(
  descriptionOverrides[item.path]
    || item.excerpt
    || `${item.title}. Percorsi, strumenti e idee per il cambiamento professionale.`,
)

export const imageForItem = (item) => {
  const video = videoForPath(item.path)
  if (video) return `/media/video-social/${video.id}.jpg`
  if (item.featuredImage) return item.featuredImage
  const match = item.html?.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i)
  return match?.[1] || DEFAULT_SOCIAL_IMAGE
}

const contextualAlt = (item) => {
  if (item.path === '/contatti/') return 'Studio di coaching di Gabriele Ciandrini ad Ancona'
  if (item.path === '/ruota-della-vita/') return 'Esempio della Ruota della Vita'
  if (item.path === '/about-2/fitness-coach/') return 'Gabriele Ciandrini nel lavoro su fitness e postura'
  return `Immagine di approfondimento: ${cleanMetaText(item.title)}`
}

const contextualReading = {
  '/valori-4/': [
    ['/bussola-dei-valori/', 'Scopri la Bussola dei Valori per mettere in ordine ciò che conta per te nel lavoro.'],
  ],
  '/2026/07/29/il-blocco-non-e-una-colpa-cambiare-lavoro/': [
    ['/limiti-e-risorse/', 'Riconosci limiti, paure e risorse prima di cambiare lavoro.'],
    ['/2026/06/29/come-capire-se-e-il-momento-di-cambiare-lavoro/', 'Come capire se è il momento di cambiare lavoro.'],
  ],
  '/2026/07/08/cambiare-lavoro-senza-buttarsi-nel-vuoto/': [
    ['/2026/06/29/cambiare-lavoro-con-metodo/', 'Come cambiare lavoro con metodo.'],
    ['/da-dipendente-a-indipendente/', 'Come preparare il passaggio da dipendente a indipendente.'],
  ],
  '/2023/09/26/lavori-solo-per-soldi-oppure-anche-per-la-passione-due-approcci-diversi-per-una-vita-significativa/': [
    ['/lavoro-insoddisfatto-anche-dopo-il-successo/', 'Perché il successo può lasciare comunque insoddisfatti nel lavoro.'],
    ['/lavoro-insoddisfazione-benessere/', 'Il rapporto tra insoddisfazione lavorativa e benessere.'],
  ],
  '/2023/09/25/la-resilienza-la-chiave-per-superare-le-avversita-e-realizzare-cio-che-desideri/': [
    ['/2022/01/13/ostacoli/', 'Affrontare gli ostacoli del cambiamento professionale.'],
    ['/2023/09/23/il-trio-vincente-pazienza-tempo-e-perseveranza/', 'Pazienza, tempo e perseveranza mentre costruisci una nuova direzione.'],
  ],
  '/piano-dazione/': [
    ['/2022/01/13/sogni-obiettivi/', 'Dai sogni agli obiettivi: trasforma il desiderio in un piano.'],
  ],
}

export const optimizedHtmlFor = (item) => {
  let html = videoHtmlFor(item.path) + (positioningContentOverrides[item.path] || (item.path === '/cambiare-lavoro-ancona/' ? localCareerPageHtml : (item.html || '')))
  if (item.path === '/contatti/') {
    const photos = studioPhotos.map((photo) => `<a href="${photo.full}">
      <img src="${photo.small}" srcset="${photo.small} 720w, ${photo.full} 1440w"
        sizes="${photo.number === 5 ? '(max-width: 800px) calc(100vw - 40px), 760px' : '(max-width: 520px) calc(100vw - 40px), 380px'}"
        width="1440" height="${photo.height}" alt="${photo.alt}">
    </a>`).join('')
    html = html.replace(/<figure\b[^>]*\bwp-block-gallery\b[^>]*>[\s\S]*?<\/figure>\s*<\/figure>/i,
      `<div class="studioGallery" role="group" aria-label="Foto dello studio di Ancona">${photos}</div>`)
  }
  if (item.path === '/2026/06/29/come-capire-se-e-il-momento-di-cambiare-lavoro/') {
    html += `
      <h2>Tre situazioni e un primo passo per ciascuna</h2>
      <ul>
        <li><strong>Ti piace il mestiere, ma ti pesa l'ambiente.</strong> Scrivi quale condizione dovrebbe cambiare e verifica come viene gestita in un'altra azienda del settore.</li>
        <li><strong>Ti interessa il settore, ma le tue mansioni ti stanno strette.</strong> Scegli un ruolo che ti incuriosisce e chiedi a chi lo svolge quali attività occupano davvero la sua giornata.</li>
        <li><strong>Vorresti provare un settore diverso.</strong> Prendi tre annunci, confronta i requisiti e individua una competenza che potresti già portare con te.</li>
      </ul>
      <p>Se vuoi ragionare sui prossimi passi, trovi un esercizio e le modalità del primo incontro nella <a href="/cambiare-lavoro-ancona/">guida per cambiare lavoro ad Ancona</a>.</p>`
  }
  if (item.path === '/incontro-gratuito/' && !html.includes('href="/cambiare-lavoro-ancona/"')) {
    html += '<p>Se il tuo obiettivo riguarda il lavoro, prima dell\u2019incontro puoi leggere il <a href="/cambiare-lavoro-ancona/">percorso per cambiare lavoro ad Ancona</a>.</p>'
  }
  if (item.path === '/coach-cambiamento-professionale-ancona/' && !html.includes('href="/cambiare-lavoro-ancona/"')) {
    html += '<p>Se stai valutando un nuovo ruolo, un\u2019attività indipendente o una transizione graduale, approfondisci <a href="/cambiare-lavoro-ancona/">come preparare un cambiamento lavorativo ad Ancona</a>.</p>'
  }
  const reading = (contextualReading[item.path] || []).filter(([href]) => !html.includes(`href="${href}"`) && !html.includes(`href="${SITE_ORIGIN}${href}"`))
  if (reading.length) {
    html += `<section><h2>Per approfondire</h2><ul>${reading.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join('')}</ul></section>`
  }
  html = html
    .replaceAll('/wp-content/uploads/2021/01/ruota-della-vita-per-facebook.pdf', '/downloads/ruota-della-vita-gabriele-ciandrini.pdf')
    .replace('>ruota-della-vita-per-facebook<', '>Ruota della Vita di Gabriele Ciandrini<')
    .replace('>Download<', '>Scarica la Ruota della Vita<')
  const hasImage = /<img\b/i.test(html)
  if (!hasImage && item.featuredImage) {
    html = `<figure class="wp-block-image size-large"><img loading="eager" decoding="async" src="${item.featuredImage}" alt="${item.featuredImageAlt || contextualAlt(item)}" /></figure>\n${html}`
  }
  return html.replace(/<img\b([^>]*?)>/gi, (tag, attributes) => {
    let optimized = attributes
    if (!/\balt=["'][^"']+["']/i.test(optimized)) {
      optimized = optimized.replace(/\s+alt=["'][^"']*["']/i, '')
      optimized += ` alt="${item.featuredImageAlt || contextualAlt(item)}"`
    }
    if (!/\bdecoding=/i.test(optimized)) optimized += ' decoding="async"'
    if (!/\bloading=/i.test(optimized)) optimized += ' loading="lazy"'
    return `<img${optimized}>`
  })
}
