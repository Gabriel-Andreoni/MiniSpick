-- Histórico do chat. Ainda não aplicada: rodar só depois da revisão do PR.
create table public.chat_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id text not null,
  user_name text not null,
  content text not null check (char_length(content) between 1 and 1000)
);

-- Sem políticas de propósito: a chave pública (anon) não lê nem grava aqui.
-- O acesso é feito só pelo servidor, com a secret key, após checar o Clerk.
alter table public.chat_messages enable row level security;
revoke all on table public.chat_messages from anon, authenticated;
grant select, insert on table public.chat_messages to service_role;
