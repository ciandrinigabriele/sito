import { courseMap, coursePagePath } from './course-map.js'

const root = '/area-clienti/immagina/'
const resourcesPath = `${root}le-risorse-necessarie/`

export const legacyImagineResultPath = `${root}il-risultato/`
export const legacyImagineValuesPath = `${root}allineamento-con-i-valori/`
export const legacyImagineControlPath = `${root}cio-che-dipende-da-te/`
export const legacyRespiraControlPath = '/area-clienti/respira/cerchio-del-controllo/'
export const imagineObjectivePage = {
  key: 'vision',
  path: `${root}il-lavoro-che-desidero/`,
  label: 'Dal lavoro che desideri al tuo obiettivo',
  image: 'immagina-risultato-futuro.webp',
  alt: 'Fasci turchesi convergono su un punto dorato su una lastra di vetro.',
  paragraphs: [
    'Rileggi le possibilità che hai immaginato e scegli quale vuoi approfondire. Descrivi il lavoro che desideri e decidi quale risultato concreto ti avvicinerebbe a quel lavoro.',
    'Se ti viene da scrivere «Non voglio più…», chiediti «Che cosa vorrei al suo posto?».',
  ],
  example: '«Entro fine marzo voglio individuare due laboratori in cui potrei lavorare nel restauro. Per ciascuno voglio conoscere le mansioni, gli orari e i requisiti.»',
  fields: [
    { key: 'workVision', label: 'Come vorresti che fosse il tuo lavoro?', help: 'Descrivilo in positivo. Pensa a ciò che vorresti fare e a come vorresti vivere le tue giornate.', placeholder: 'Nel lavoro che desidero vorrei…' },
    { key: 'workResult', label: 'Quale risultato concreto vuoi ottenere?', help: 'Scegli un risultato preciso che ti avvicini al lavoro che hai appena descritto.', placeholder: 'Voglio ottenere…' },
    { key: 'workMeasure', label: 'Come saprai di averlo raggiunto?', help: 'Indica qualcosa che potrai osservare o verificare quando avrai ottenuto il risultato.', placeholder: 'Me ne accorgerò quando…' },
    { key: 'workDeadline', label: 'Entro quando vuoi ottenerlo?', help: 'Scrivi una data precisa, per esempio 30 settembre 2027. Ti servirà in Agisci per costruire la tua timeline.', placeholder: 'Per esempio: 30 settembre 2027' },
  ],
}

export const imagineGoalControlPage = {
  key: 'goalControl',
  path: `${root}cerchio-del-controllo/`,
  label: 'Il cerchio del controllo',
  image: 'respira-cerchio-del-controllo.webp',
  alt: 'Una ragazza sta al centro di tre cerchi luminosi. Le targhe dicono «Dipende da me», «Posso influenzare» ed «È fuori dal mio controllo».',
  paragraphs: [
    'Rileggi il risultato che vuoi ottenere. Dividi quello che serve per raggiungerlo tra i tre cerchi.',
    'Parti da ciò che puoi fare tu. Scegli un risultato concreto, formulalo in positivo e indica come saprai di averlo raggiunto.',
  ],
  example: '«Voglio lavorare nel restauro». Dipende da me: scegliere due laboratori da conoscere e preparare le domande. Posso influenzare: la disponibilità delle persone a raccontarmi il loro lavoro. È fuori dal mio controllo: se oggi hanno posti liberi. Il risultato su cui posso impegnarmi: parlare con due restauratori entro fine mese.',
  fields: [
    { key: 'workGoalDirect', label: 'Dipende da me', help: 'Che cosa posso decidere e fare direttamente?', placeholder: 'Posso decidere di…' },
    { key: 'workGoalInfluence', label: 'Posso influenzarlo', help: 'Su che cosa posso incidere, anche se la decisione dipende anche da altri?', placeholder: 'Posso contribuire a…' },
    { key: 'workGoalOutside', label: 'È fuori dal mio controllo', help: 'Quale parte dipende da altre persone o dalle circostanze?', placeholder: 'Dipende da…' },
    { key: 'workGoalControllable', label: 'Se il risultato dipende anche da altri, quale risultato concreto puoi fissare sotto il tuo controllo?', placeholder: 'Voglio ottenere… Me ne accorgerò quando…' },
  ],
}

export const imagineIdentityPage = {
  key: 'identity',
  path: `${root}il-nuovo-ruolo/`,
  label: 'Chi vuoi essere in questo nuovo ruolo?',
  image: 'immagina-identita-futuro.webp',
  alt: 'Una ragazza a occhi chiusi si immagina a capotavola, mentre presenta delle slide a dieci persone in una sala futuristica.',
  fields: [
    { key: 'workScene', label: 'L’ambiente', help: 'Dove sei? Con chi lavori? Come ti vedi e come ti senti in quell’ambiente?', placeholder: 'Mi vedo…' },
    { key: 'workBehaviors', label: 'I comportamenti', help: 'Che cosa fai durante la giornata? Come ti comporti con le persone che incontri?', placeholder: 'Durante la giornata…' },
    { key: 'workSkillsInUse', label: 'Le capacità', help: 'Quali capacità stai usando? Quali hai già e quali dovrai sviluppare?', placeholder: 'Uso la mia capacità di… Dovrò sviluppare…' },
    { key: 'workAlignment', label: 'Le convinzioni e i valori', help: 'Quale pensiero ti sostiene nella scena? Quale valore riconosci in uno dei gesti che hai immaginato?', placeholder: 'Mi sostiene l’idea che… Il valore che vedo in quel gesto è…' },
    { key: 'workProfessionalIdentity', label: 'L’identità', help: 'Che professionista ti vedi diventare in quel ruolo? Quale parte di te riconosci già in quella persona?', placeholder: 'In quel ruolo mi vedo come una persona che…' },
    { key: 'workContribution', label: 'Il contributo', help: 'A chi potrebbe essere utile il tuo lavoro? Che cosa cambierebbe per quella persona grazie a quello che fai?', placeholder: 'Il mio lavoro potrebbe aiutare…' },
  ],
}

export const imagineTethersPage = {
  key: 'tethers',
  path: `${root}chi-o-che-cosa-ti-tiene-legato/`,
  label: 'Che cosa ti trattiene?',
  image: 'immagina-catene-futuro.webp',
  alt: 'Una donna osserva una catena legata alle sue caviglie. Accanto a lei, una porta aperta dà su una città futuristica all’alba.',
  paragraphs: [
    'Pensa alla tua situazione di oggi, che tu abbia un lavoro oppure no. Anche quando desideri cambiare, può esserci qualcosa che ti trattiene. Prenditi un momento per dargli un nome.',
    'Nota che cosa conta per te in quel legame.',
  ],
  fields: [
    { key: 'workTether', label: 'Chi o che cosa ti trattiene oggi dal cambiare?', placeholder: 'Quello che mi trattiene è…' },
    { key: 'workTetherProtects', label: 'Che cosa ti dà questo legame? Che cosa protegge per te?', placeholder: 'Questo legame mi dà… e protegge…' },
    { key: 'workTetherStep', label: 'Quale legame vorresti allentare per primo?', placeholder: 'Vorrei allentare…' },
  ],
}

export const imaginePagePath = coursePagePath

const imagineContent = [
  { key: 'intro', path: root, label: 'Prima di immaginare' },
  { key: 'wishes', path: `${root}i-tre-desideri/`, label: 'I tre desideri della lampada' },
  { key: 'work', path: `${root}il-lavoro-possibile/`, label: 'Il lavoro possibile' },
  imagineObjectivePage,
  imagineGoalControlPage,
  imagineIdentityPage,
  {
    key: 'impact',
    path: `${root}impatto-sulla-tua-vita/`,
    label: 'Che impatto avrebbe sulla tua vita?',
    image: 'immagina-impatto-futuro.webp',
    alt: 'Un gruppo di persone attraversa un ponte pedonale tra terrazze abitate e illuminate.',
    paragraphs: [
      'Immagina che il risultato si sia realizzato. Che cosa cambierebbe per la tua famiglia, le tue amicizie e le persone con cui condividi il tuo tempo?',
      'Pensa agli orari, alle energie, alle responsabilità e agli equilibri che vuoi proteggere. Considera anche gli effetti positivi che il cambiamento potrebbe portare.',
    ],
    fields: [
      { key: 'workImpact', label: 'Che cosa cambierebbe per te e per chi ti sta vicino?', placeholder: 'Nelle mie giornate e nelle mie relazioni cambierebbe…' },
      { key: 'workProtect', label: 'Che cosa vuoi proteggere mentre cambi?', placeholder: 'Per me è importante continuare a…' },
      { key: 'workLoss', label: 'C’è qualcosa che potresti perdere, o qualcuno che potrebbe non essere d’accordo?', placeholder: 'Potrei perdere… Potrebbe non essere d’accordo…' },
    ],
  },
  imagineTethersPage,
  {
    key: 'resources',
    path: resourcesPath,
    label: 'Quali risorse ti servono?',
    image: 'immagina-risorse-futuro.webp',
    alt: 'Strumenti e materiali organizzati su un banco di lavoro futuristico.',
    paragraphs: [
      'Fai un elenco delle risorse che ti servono per raggiungere il risultato. Pensa a competenze, informazioni, persone, tempo, strumenti e, se serve, a un margine economico.',
      'Scrivi una risorsa per riga. Distingui quelle su cui puoi già contare da quelle che dovrai ancora trovare.',
    ],
    fields: [
      { key: 'workResourcesHave', label: 'Risorse che hai già', placeholder: 'Per esempio, esperienza pratica, due ore a settimana, un contatto…' },
      { key: 'workResourcesNeed', label: 'Risorse da trovare', placeholder: 'Per esempio, informazioni sui requisiti, strumenti o un confronto con chi fa questo lavoro…' },
    ],
  },
]
export const imaginePages = courseMap.filter(({ environment }) => environment === 'immagina')
  .map((page) => ({ ...imagineContent.find(({ key }) => key === page.key), ...page }))

export const agisciPath = '/area-clienti/agisci/'
export const agisciChoicePath = `${agisciPath}scegli-il-tuo-percorso/`
export const agisciEmployeeLabels = ['A quali realtà vuoi rivolgerti?', 'Quale competenza vuoi far conoscere e con quale esempio concreto?', 'Che cosa vuoi verificare prima di accettare una proposta?']
export const agisciPlanLabels = ['Quale azione metti in agenda per prima?', 'Appunti per organizzarti', 'Che cosa potrebbe fermarti? Se succede, che cosa farai?']
export const agisciReviewLabels = ['Altre azioni fatte fuori agenda (facoltativo)', 'Che cosa è successo e che cosa hai imparato?', 'Qual è il prossimo passo?']
export const agisciWeekLabel = new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'UTC' })
export function formatCourseDay(date) {
  if (date == null || String(date).trim() === '') return ''
  const text = String(date)
  const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T00:00:00Z` : text)
  return Number.isFinite(parsed.getTime()) ? agisciWeekLabel.format(parsed) : text
}
// «della settimana del 14 dicembre», ma «dell’8 dicembre» e «dell’11 dicembre».
export function weekOfLabel(date) {
  const day = formatCourseDay(date)
  return /^(8|11) /.test(day) ? `dell’${day}` : `del ${day}`
}
export const agisciBalanceLabels = ['Dopo queste prime settimane, che cosa confermi del tuo obiettivo?', 'Che cosa vuoi rivedere, alla luce di ciò che è successo?', 'Che cosa ti riconosci di aver fatto in queste settimane?', 'Qual è il prossimo traguardo, ed entro quando?']
export const agisciTracks = [
  {
    slug: 'dipendente',
    label: 'Lavoro dipendente',
    prepSlug: 'preparati-e-proponiti',
    prepTitle: 'Scegli dove vuoi portare il tuo lavoro',
    summary: 'Scegli dove vuoi portare il tuo lavoro, che cosa vuoi verificare e quale competenza far conoscere.',
    firstStepExample: 'Martedì alle 18 cerco tre laboratori di restauro e scelgo a chi chiedere un incontro per conoscere il loro lavoro.',
  },
  {
    slug: 'indipendente',
    label: 'Lavoro indipendente',
    prepSlug: 'quanto-ti-resta',
    prepTitle: 'Conti in regime forfettario',
    incomeChoiceSlug: 'facciamo-due-conti',
    incomeChoiceTitle: 'Facciamo due conti',
    ordinarySlug: 'regime-ordinario',
    prepFirst: true,
    summary: 'Metti a fuoco che cosa vuoi offrire, le risorse che ti servono e come capire se l’attività può sostenerti.',
    firstStepExample: 'Martedì alle 18 chiedo a due potenziali clienti che cosa cercano e quale fascia di prezzo considerano realistica.',
  },
].map((track) => {
  const startPath = `${agisciPath}${track.slug}/`
  return {
    ...track,
    startPath,
    forkPath: `${startPath}il-bivio/`,
    bridgePath: `${startPath}lavoro-ponte/`,
    roadPath: `${startPath}partenza-e-arrivo/`,
    recapPath: `${startPath}il-tuo-percorso/`,
    prepPath: `${startPath}${track.prepSlug}/`,
    incomeChoicePath: track.incomeChoiceSlug ? `${startPath}${track.incomeChoiceSlug}/` : undefined,
    ordinaryPath: track.ordinarySlug ? `${startPath}${track.ordinarySlug}/` : undefined,
    planPath: `${startPath}piano-d-azione/`,
    reviewPath: `${startPath}verifica-settimanale/`,
    balancePath: `${startPath}dove-sei-arrivato/`,
  }
})

const agisciContent = [
  { path: agisciPath, label: 'È il momento di agire', description: 'Trasforma ciò che hai immaginato in un primo passo concreto verso il lavoro che desideri.' },
  { path: agisciChoicePath, label: 'Come vuoi lavorare?', description: 'Scegli il percorso da dipendente o da indipendente.' },
  ...agisciTracks.flatMap((track) => {
    const road = { path: track.roadPath, label: 'La tua timeline', description: 'Riprendi le tue risorse, le tue competenze e il tuo obiettivo. Poi scegli e ordina le azioni per arrivarci.', step: 'road', track }
    const recap = { path: track.recapPath, label: 'Il tuo percorso, fin qui', description: 'Rileggi e stampa il tuo percorso, dai desideri alle azioni della timeline.', step: 'recap', track }
    const prep = { path: track.prepPath, label: track.prepTitle, description: track.summary, step: 'prep', track }
    const incomeChoice = { path: track.incomeChoicePath, label: track.incomeChoiceTitle, description: 'Scegli la simulazione del regime forfettario o ordinario, oppure passa alla timeline.', step: 'income-choice', track }
    const ordinary = { path: track.ordinaryPath, label: 'Conti in regime ordinario', description: 'Stima il guadagno da beni e servizi a partire da ricavi, spese e scaglioni IRPEF.', step: 'ordinary', track }
    return [
      { path: track.startPath, label: 'Da dove parti oggi?', description: 'Fai il punto sulle risorse che hai a disposizione.', step: 'start', track },
      { path: track.forkPath, label: 'Il bivio economico', description: 'Scegli il primo passo in base alla tua situazione.', step: 'fork', track },
      { path: track.bridgePath, label: 'Trova il tuo lavoro ponte', description: 'Organizza la ricerca e scegli un’azione da fare oggi.', step: 'bridge', track },
      ...(track.incomeChoicePath ? [incomeChoice, prep, ordinary, road, recap] : [road, recap, prep]),
      { path: track.planPath, label: 'Il tuo piano d’azione', description: 'Metti in agenda il primo passo e prepara il tuo Piano B.', step: 'plan', track },
      { path: track.reviewPath, label: 'Verifica la tua settimana', description: 'Rileggi le azioni fatte, i risultati e il prossimo passo.', step: 'review', track },
      { path: track.balancePath, label: 'A che punto sei?', description: 'Confronta i tuoi desideri e il tuo obiettivo con quello che hai scoperto agendo.', step: 'balance', track },
    ]
  }),
]
export const agisciPages = [
  ...courseMap.filter(({ environment }) => environment === 'agisci').map((page) => {
    const content = agisciContent.find(({ path }) => path === page.path)
    return { ...content, ...page, track: content?.track, description: content?.description || `Passaggio riservato del percorso Agisci. ${page.label}.` }
  }),
  ...agisciContent.filter(({ path }) => !courseMap.some((page) => page.path === path)),
]

// Le condizioni si scrivono in «I tuoi valori». Le Bussole compilate prima restano valide come riserva.
export function courseConditions(imagine = {}, compass = {}) {
  const pick = (own, saved) => (typeof own === 'string' && own.trim() ? own : saved) || ''
  return {
    must: pick(imagine.valuesMust, compass?.conditions?.must),
    refuse: pick(imagine.valuesRefuse, compass?.conditions?.refuse),
    negotiable: compass?.conditions?.negotiable || '',
    verify: compass?.conditions?.verify || '',
  }
}

export function imagineObjective(data) {
  return data.workResult?.trim() || data.goal?.positiveGoal?.trim() || data.workVision?.trim() || ''
}
