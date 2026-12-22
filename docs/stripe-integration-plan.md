# Piano Stripe per gabrieleciandrini.com

## Scelta consigliata

- **Percorsi standard:** Stripe Checkout ospitato, creato dal server a partire da un codice offerta consentito.
- **Percorsi personalizzati:** Stripe Invoicing dal Dashboard, con Hosted Invoice Page.
- **Pagamento rapido da social o messaggi:** Payment Link soltanto per un'offerta standard già definita.

Questa separazione evita di costruire un checkout personalizzato, mantiene i dati carta fuori dal sito e impedisce al browser di decidere l'importo.

## Architettura implementata

1. Il sito invia a `/api/stripe-checkout` soltanto `offerCode`, e-mail facoltativa e una UUID di idempotenza.
2. La funzione risolve il relativo `price_...` dal catalogo server `STRIPE_OFFER_CATALOG`.
3. Stripe restituisce l'URL della pagina Checkout ospitata.
4. Stripe chiama `/api/stripe-webhook`; la firma viene verificata sul corpo originale.
5. Supabase riconcilia ordine, Checkout Session, PaymentIntent, Customer e Invoice.
6. `/api/stripe-status` restituisce al browser solo lo stato minimo del pagamento.

## Decisioni ancora necessarie

Prima di mostrare pulsanti di pagamento sul sito, definire per ogni offerta:

- codice interno, nome pubblico e cosa comprende;
- prezzo in euro e se è unico o rateizzato;
- politica di annullamento e rimborso;
- se Checkout deve creare anche una fattura Stripe;
- testo da mostrare dopo il pagamento;
- trattamento IVA, dati fiscali da raccogliere ed eventuale flusso SdI, da verificare con il commercialista.

La fattura PDF di Stripe non equivale automaticamente alla fattura elettronica italiana inviata allo SdI.

## Webhook ascoltati

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `invoice.paid`
- `invoice.payment_failed`
- `charge.refunded`
- `credit_note.created`

Gli eventi sono registrati per ID, quindi i tentativi duplicati non eseguono due volte lo stesso aggiornamento.

## Dati e sicurezza

- Chiave segreta, segreto webhook e catalogo rimangono esclusivamente nelle variabili server Vercel.
- Nessun segreto usa il prefisso `VITE_`.
- I metadati Stripe contengono soltanto ID ordine e codice offerta; non devono contenere risposte di coaching, note personali o dati sanitari.
- Sandbox e live hanno chiavi, Price ID, webhook e ordini distinti.
- Le tabelle Supabase sono private e non concedono permessi ai ruoli browser `anon` e `authenticated`.

## Collaudo prima del live

- pagamento riuscito, rifiutato, annullato e con autenticazione 3D Secure;
- browser chiuso subito dopo il pagamento;
- doppio clic e retry con la stessa chiave di idempotenza;
- webhook duplicato, fuori ordine, con firma errata e ritentato;
- tentativo di manomettere prezzo o codice offerta;
- fattura pagata, fallita, annullata e rimborso parziale/totale;
- verifica completa browser → Vercel → Stripe → webhook → Supabase.

Solo dopo questi test si crea una configurazione live separata e si pubblicano i pulsanti sul sito.
