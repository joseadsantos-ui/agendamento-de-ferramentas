-- Pode rodar mais de uma vez (não dá erro de 'já existe').
-- Rode em: Supabase > SQL Editor > New query > cole tudo > Run
-- ANTES: troque SEU-EMAIL-DE-PROFESSOR@exemplo.com pelo e-mail do professor, em letras MINÚSCULAS
-- (pode listar vários, separados por vírgula, cada um entre aspas simples).

create table if not exists public.retiradas (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  sala text, caixa int not null, nome text not null, turma text not null,
  data text, hora text,
  itens jsonb not null,
  fotos jsonb not null default '[]'::jsonb,
  devolvido boolean not null default false,
  devolvido_em timestamptz
);
create table if not exists public.conferencias (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  caixa int not null, data text, resp text not null,
  itens jsonb not null,
  falta int not null default 0,
  completa boolean not null default true,
  lote int not null default 0
);
create table if not exists public.config (
  key text primary key,
  valor jsonb not null,
  atualizado_em timestamptz default now()
);

create or replace function public.is_prof() returns boolean
language sql stable as $$
  select coalesce((auth.jwt()->>'is_anonymous')::boolean, false) = false
     and lower(auth.jwt()->>'email') = any (array['SEU-EMAIL-DE-PROFESSOR@exemplo.com'])
$$;

alter table public.retiradas    enable row level security;
alter table public.conferencias enable row level security;
alter table public.config       enable row level security;

-- Alunos (anônimos) só podem CRIAR retiradas
drop policy if exists "aluno cria retirada" on public.retiradas;
create policy "aluno cria retirada" on public.retiradas for insert to authenticated
  with check (char_length(nome) < 80 and jsonb_typeof(itens) = 'array' and jsonb_array_length(itens) <= 30
              and jsonb_typeof(fotos) = 'array' and jsonb_array_length(fotos) <= 3);
-- Professor lê, altera e apaga
drop policy if exists "prof le retiradas" on public.retiradas;
create policy "prof le retiradas"    on public.retiradas for select to authenticated using (public.is_prof());
drop policy if exists "prof altera retiradas" on public.retiradas;
create policy "prof altera retiradas" on public.retiradas for update to authenticated using (public.is_prof()) with check (public.is_prof());
drop policy if exists "prof apaga retiradas" on public.retiradas;
create policy "prof apaga retiradas" on public.retiradas for delete to authenticated using (public.is_prof());

drop policy if exists "prof le conferencias" on public.conferencias;
create policy "prof le conferencias"   on public.conferencias for select to authenticated using (public.is_prof());
drop policy if exists "prof cria conferencias" on public.conferencias;
create policy "prof cria conferencias" on public.conferencias for insert to authenticated with check (public.is_prof());

drop policy if exists "todos leem a lista" on public.config;
create policy "todos leem a lista" on public.config for select to authenticated using (true);
drop policy if exists "prof edita a lista" on public.config;
create policy "prof edita a lista" on public.config for all to authenticated using (public.is_prof()) with check (public.is_prof());

-- Painel em tempo real
do $$ begin
  alter publication supabase_realtime add table public.retiradas;
exception when duplicate_object then null;
end $$;
