create table if not exists public.historico_cargas (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  exercicio text not null,
  carga_kg numeric(6,2) not null,
  repeticoes integer not null default 1,
  data date not null default current_date,
  observacao text,
  created_at timestamptz default now() not null
);

alter table public.historico_cargas enable row level security;

create policy "Users can view their own historico"
  on public.historico_cargas for select
  using (auth.uid() = user_id);

create policy "Users can insert their own historico"
  on public.historico_cargas for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own historico"
  on public.historico_cargas for delete
  using (auth.uid() = user_id);

create index if not exists idx_historico_cargas_user_exercicio
  on public.historico_cargas (user_id, exercicio);
