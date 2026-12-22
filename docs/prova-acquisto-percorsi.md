# Prova di acquisto dei percorsi

| Acquisto | Importo | Accesso |
| --- | --- | --- |
| Bussola dei Valori | 47 € | Bussola |
| Respira · Immagina · Agisci | 297 € | Percorso e Bussola |
| Passaggio da una Bussola già pagata | 250 € | Percorso sullo stesso account |

Il prezzo del passaggio è riconosciuto lato server. Il cliente ritrova i progressi della Bussola in Immagina, nella pagina dedicata alla nuova identità professionale.

## Prova locale

Apri `http://127.0.0.1:4187/__prova/` con il server `node tmp/prova-acquisti.mjs` attivo. Il server di prova usa PostgreSQL locale tramite PGlite e simula Stripe Checkout. Il pulsante di conferma invia al gestore reale del sito un evento firmato con una chiave fittizia. Tutti gli account sono fittizi.

## Prova con Stripe

- Usa un ambiente di test Stripe e un progetto Supabase separato dalla produzione.
- Applica `supabase/client_area.sql`, `supabase/stripe_payments.sql` e `supabase/course_purchases.sql`, nell’ordine. La modalità del database appena migrato è sandbox.
- Configura `VITE_CLIENT_CHECKOUT_ENABLED=true` e `STRIPE_COURSE_CHECKOUT_ENABLED=true` nell’ambiente di prova, con `STRIPE_ENVIRONMENT=sandbox`, le chiavi Stripe di test e `STRIPE_SITE_URL` sul dominio di prova. Il catalogo dei tre prezzi in euro è definito dal server.
- Collega il webhook Stripe all’endpoint `/api/stripe-webhook` di prova. Sottoscrivi `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `checkout.session.expired` e `charge.refunded`. Configura il relativo segreto di firma nell’ambiente di prova.
- Autorizza in Supabase il ritorno del collegamento e-mail a `/area-clienti/acquista/` sul dominio di prova e verifica l’invio e-mail. Ripeti i tre acquisti e prova ad aprire Immagina da un secondo dispositivo con lo stesso account.

I clienti già invitati conservano l’accesso. Per un acquisto della Bussola avvenuto fuori Stripe, il campo amministrativo `client_profiles.legacy_bussola_purchase` consente di riconoscere un acquisto verificato per l’account corrispondente. Non attribuirlo a chi ha avuto solo un’anteprima.
