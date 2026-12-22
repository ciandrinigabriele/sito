# Area clienti — checklist di attivazione

Questa checklist separa la preparazione del codice dall'attivazione reale.
Non inserire chiavi, password o token in questo file.

## 1. Database e Storage

- Eseguire `supabase/client_area.sql` nel SQL Editor del progetto corretto.
- Verificare la presenza delle cinque tabelle `client_*`.
- Verificare i bucket privati `client-audio` e `client-materials`.
- Confermare che RLS sia attiva e che non esistano policy Storage pubbliche.

## 2. Autenticazione Supabase

- Impostare il Site URL su `https://gabrieleciandrini.com`.
- Aggiungere tra i Redirect URLs:
  - `https://gabrieleciandrini.com/area-clienti/conferma/`
  - `https://gabrieleciandrini.com/area-clienti/nuova-password/`
- Lasciare attiva la conferma dell'indirizzo e-mail.
- Personalizzare mittente e testi delle e-mail di conferma e recupero password.

## 3. Primo amministratore

1. Creare in Supabase Auth l'utente personale di Gabriele con e-mail confermata.
2. Eseguire una sola volta nel SQL Editor, sostituendo l'indirizzo:

```sql
insert into public.client_profiles (id, full_name, role, is_active)
select id, 'Gabriele Ciandrini', 'admin', true
from auth.users
where email = 'EMAIL_DI_GABRIELE'
on conflict (id) do update
set full_name = excluded.full_name, role = 'admin', is_active = true, updated_at = now();

insert into public.client_journeys (user_id)
select id from auth.users where email = 'EMAIL_DI_GABRIELE'
on conflict (user_id) do nothing;
```

3. Accedere da `/area-clienti/accesso/` e verificare che compaia `Gestione`.

## 4. Variabili Vercel

Configurare senza esporre i valori:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `SUPABASE_URL`
- `SUPABASE_SECRET_KEY`
- `CLIENT_AREA_SITE_URL=https://gabrieleciandrini.com`

Le chiavi amministrative non devono mai usare il prefisso `VITE_`.

## 5. Collaudo completo prima del lancio

- Generare un invito di prova dal pannello amministrativo.
- Verificare che un secondo invito per la stessa e-mail revochi il precedente.
- Aprire l'invito in un browser o dispositivo diverso.
- Creare l'account con una password di almeno 10 caratteri.
- Confermare l'e-mail e verificare l'ingresso automatico nell'area personale.
- Uscire e rientrare tramite e-mail e password.
- Provare il recupero password.
- Compilare Respira, Immagina e Agisci e verificare il salvataggio.
- Assegnare una nota e un file di prova al cliente.
- Verificare che un altro account non possa aprire quel materiale.
- Revocare il cliente e verificare che non possa più accedere.
- Riattivarlo e verificare il ripristino dell'accesso.

Solo dopo questi controlli promuovere il deployment sul dominio pubblico.
