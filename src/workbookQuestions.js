export const WORKBOOK_PATH = '/workbook-stato-attuale/'

export const workbookSections = [
  {
    id: 'presente',
    number: '01',
    label: 'Il punto di partenza',
    title: 'Che cosa sta accadendo oggi?',
    prompt: 'Non devi raccontare tutta la tua storia. Metti a fuoco la situazione che ti ha portato fin qui.',
    color: '#ff8a70',
    questions: ['Che cosa sta accadendo oggi nel tuo lavoro e che cosa non ti fa più stare bene?'],
  },
  {
    id: 'trattenuto',
    number: '02',
    label: 'Ciò che ti trattiene',
    title: 'Perché sei rimasto finora?',
    prompt: 'Restare non significa essere deboli: spesso significa proteggere qualcosa di importante.',
    color: '#cbff45',
    guide: {
      title: 'Puoi partire da qui',
      text: 'Pensa alla sicurezza economica, alle responsabilità familiari, all’abitudine, al giudizio degli altri, alla paura di sbagliare o alla mancanza di un’alternativa chiara.',
      tip: 'Descrivi ciò che ti ha trattenuto senza giudicarti e senza cercare una risposta perfetta.',
    },
    questions: ['Che cosa ti ha fatto rimanere fino a oggi nella situazione attuale, nonostante l’insoddisfazione?'],
  },
  {
    id: 'direzione',
    number: '03',
    label: 'Una direzione possibile',
    title: 'Che cosa continua a chiamarti?',
    prompt: 'Non serve avere già un progetto. Cerchiamo sogni, interessi ed esperienze che possono indicare una direzione.',
    color: '#b6a7ff',
    questions: [
      'Hai un’idea, un sogno presente o passato, oppure un’attività che continua a tornarti in mente? Descrivila liberamente. Se non ce l’hai ancora, scrivi che cosa vorresti almeno provare o comprendere.',
      'Quali passioni, capacità o esperienze vissute ti danno energia e potrebbero diventare utili anche per aiutare altre persone?',
    ],
  },
  {
    id: 'priorita',
    number: '04',
    label: 'Il nodo da sciogliere',
    title: 'Da dove vuoi partire?',
    prompt: 'Scegli il punto sul quale vorresti fare maggiore chiarezza durante la sessione.',
    color: '#78d9ff',
    kind: 'choice',
    questions: [{
      text: 'Qual è oggi la tua priorità principale?',
      options: [
        'Capire che cosa mi sta bloccando',
        'Individuare una possibile direzione professionale',
        'Confrontare alcune alternative',
        'Capire da dove cominciare concretamente',
        'Valutare la sostenibilità economica del cambiamento',
      ],
    }],
  },
  {
    id: 'disponibilita',
    number: '05',
    label: 'La tua disponibilità',
    title: 'Quanto vuoi metterti in gioco?',
    prompt: 'Non è un esame. Serve a comprendere quanta energia puoi dedicare oggi al tuo cambiamento.',
    color: '#ffd86b',
    kind: 'rating',
    questions: [{
      text: 'Quanto sei disposto a dedicare tempo ed energie a questo cambiamento professionale?',
      low: 'In questo momento molto poco',
      high: 'Sono pronto a lavorarci concretamente',
    }],
  },
]

export const workbookQuestions = workbookSections.flatMap((section) =>
  section.questions.map((question, index) => ({
    id: `${section.id}-${index + 1}`,
    sectionId: section.id,
    sectionNumber: section.number,
    sectionLabel: section.label,
    question: typeof question === 'string' ? question : question.text,
    kind: section.kind || 'text',
    options: typeof question === 'string' ? [] : question.options || [],
    low: typeof question === 'string' ? '' : question.low || '',
    high: typeof question === 'string' ? '' : question.high || '',
  })),
)

export const requiredQuestionIds = new Set(workbookQuestions.map(({ id }) => id))

export const ratingQuestionIds = new Set(
  workbookQuestions.filter(({ kind }) => kind === 'rating').map(({ id }) => id),
)
