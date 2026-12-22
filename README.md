# Sito personale — Gabriele Ciandrini

Sito React/Vite con modulo contatti collegabile a Supabase e pronto per Vercel.

## Configurazione

1. Crea un progetto Supabase.
2. Esegui `supabase/schema.sql` nell'editor SQL.
3. Copia `.env.example` in `.env.local` e inserisci URL e chiave pubblica anon.
4. Su Vercel aggiungi le stesse variabili:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

## Avvio locale

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

La build genera HTML statico, metadati, dati strutturati, `sitemap.xml`,
`robots.txt` e controlla automaticamente tutte le URL importate da WordPress.
Le build Vercel di anteprima sono `noindex`; la produzione è indicizzabile.

## Verifica locale completa

Il controllo è autonomo e richiede soltanto Node.js e le dipendenze già installate. Dalla cartella del sito:

```bash
node scripts/verify-all.mjs
```

In un ambiente pnpm ordinario è disponibile anche `pnpm run verify`. Il comando esegue i test RIA e Bussola, i test Stripe simulati, il test backend del workbook con servizi simulati e infine la build completa con i controlli SEO e Meta. Non esegue pagamenti, invii email o pubblicazioni reali.

## Pubblicazione controllata su Meta

L'endpoint server `/api/meta/publish` prepara e pubblica un articolo su Facebook
e Instagram senza esporre token nel browser.

Configurare in Vercel, soltanto come variabili server:

- `META_GRAPH_API_VERSION`: versione Graph API attiva nell'app Meta.
- `META_PAGE_ID`: ID della Pagina Facebook.
- `META_PAGE_ACCESS_TOKEN`: token Pagina di lunga durata con i permessi di pubblicazione.
- `META_PUBLISH_SECRET`: segreto casuale usato per autorizzare le richieste.
- `META_INSTAGRAM_BUSINESS_ACCOUNT_ID`: facoltativo; se omesso viene ricavato
  automaticamente dalla Pagina Facebook collegata.

Permessi Meta normalmente necessari: `pages_manage_posts`,
`pages_read_engagement`, `instagram_basic` e `instagram_content_publish`.
L'account Instagram deve essere professionale e collegato alla Pagina Facebook.

Prima di pubblicare davvero, inviare la stessa richiesta con `"dryRun": true`.
Il server convalida dominio, immagine, testo e piattaforme, ma non chiama Meta.

Per verificare il collegamento senza creare post, inviare un POST autenticato
con `{ "action": "verify" }`. La risposta restituisce soltanto nome e ID della
Pagina e dell'account Instagram collegato; il token non viene mai esposto.

Per preparare una bozza social direttamente da un articolo, senza pubblicarla:

```json
{
  "action": "prepare",
  "articleUrl": "https://gabrieleciandrini.com/percorso-articolo/",
  "platforms": ["facebook", "instagram"]
}
```

Il server legge esclusivamente pagine di `gabrieleciandrini.com`, recupera
titolo, descrizione e immagine social e restituisce un piano di pubblicazione
modificabile. La pubblicazione reale resta un secondo passaggio esplicito.

## Stripe Payments e Invoicing

La base Stripe usa Checkout ospitato per le offerte standard e mantiene prezzi,
chiavi e riconciliazione esclusivamente lato server. Il piano completo è in
[`docs/stripe-integration-plan.md`](docs/stripe-integration-plan.md).

Prima di attivarla:

1. Esegui `supabase/stripe_payments.sql` nel SQL Editor di Supabase.
2. Crea prodotti e prezzi nella sandbox Stripe.
3. Configura su Vercel, solo come variabili server, `STRIPE_ENVIRONMENT`,
   `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_SITE_URL`,
   `STRIPE_API_VERSION` e `STRIPE_OFFER_CATALOG`.
4. Crea l'endpoint webhook sandbox verso
   `https://www.gabrieleciandrini.com/api/stripe-webhook` con gli eventi elencati
   nel piano.
5. Esegui `pnpm test:stripe`, poi collauda il percorso completo in sandbox.

Non inserire chiavi Stripe nel codice, in variabili `VITE_*`, nei log o in chat.
La configurazione live deve essere distinta e richiede un secondo collaudo.

## Area clienti riservata

L'area clienti usa Supabase Auth, tabelle con RLS, funzioni Vercel e bucket
Storage privati. Il pannello amministrativo permette di generare e revocare
inviti personali, controllare i clienti, leggere l'avanzamento e assegnare
note, PDF, audio, video o collegamenti.

Prima della pubblicazione seguire e spuntare la checklist in
[`docs/client-area-launch.md`](docs/client-area-launch.md). Non rendere pubblico
il pannello finché non sono stati verificati account amministratore, conferma
e-mail, invito su un secondo browser, recupero password e accesso ai materiali.
