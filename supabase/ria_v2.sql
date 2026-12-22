begin;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('client-video', 'client-video', false, 524288000, array['video/mp4', 'text/vtt'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
-- Accesso solo attraverso la funzione server, che verifica sessione e abilitazione.
commit;
