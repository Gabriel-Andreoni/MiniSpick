-- Esquema completo do MiniSpick, para um projeto Supabase novo e vazio.
-- Cole tudo no SQL Editor e execute uma vez.

begin;

-- Talhões desenhados no mapa.
create table public."Coords" (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- Lista de pares [longitude, latitude].
  coords jsonb not null check (jsonb_typeof(coords) = 'array')
);

-- Fichas de auditoria da colheita.
create table public."Ficha" (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  "userID" text not null, -- id do usuário no Clerk
  coords_id bigint not null references public."Coords" (id),
  -- Texto porque o formulário envia estes campos sem converter para número.
  canas_colhidas text not null,
  canas_perdidas text not null,
  metros_colhidos double precision not null,
  "porcentagemCanas" double precision not null default 0,
  qualidade_solo text not null
    check (qualidade_solo in ('Ótimo', 'Bom', 'Ruim', 'Péssimo')),
  avaliador text not null,
  turno text not null
);

create index ficha_user_id_idx on public."Ficha" ("userID");
create index ficha_coords_id_idx on public."Ficha" (coords_id);

-- Histórico do chat.
create table public.chat_messages (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id text not null, -- id do usuário no Clerk
  user_name text not null,
  content text not null check (char_length(content) between 1 and 1000)
);

-- RLS sem políticas, de propósito: a chave pública não lê nem grava nada.
-- Só o servidor acessa, com a secret key, depois de verificar o login no Clerk.
alter table public."Coords" enable row level security;
alter table public."Ficha" enable row level security;
alter table public.chat_messages enable row level security;

revoke all on table public."Coords", public."Ficha", public.chat_messages
  from anon, authenticated;
grant select, insert on table public."Coords", public."Ficha", public.chat_messages
  to service_role;

commit;
