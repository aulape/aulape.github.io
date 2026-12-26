# Jornada aulape — sincronização do jogo com a conta (opcional)

O jogo salva o progresso no aparelho. Para acompanhar a conta em qualquer
aparelho, rode uma vez no SQL Editor do Supabase da AulaPE (mesmo projeto do
login). O cliente (`jogo/jogo.js`) já tenta sincronizar e fica silencioso
enquanto a tabela não existir; nada quebra antes.

```sql
create table if not exists public.jogo_aulape (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  dados         jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);
alter table public.jogo_aulape enable row level security;
drop policy if exists "jogo: dono le"       on public.jogo_aulape;
drop policy if exists "jogo: dono insere"   on public.jogo_aulape;
drop policy if exists "jogo: dono atualiza" on public.jogo_aulape;
create policy "jogo: dono le" on public.jogo_aulape
  for select to authenticated using (auth.uid() = user_id);
create policy "jogo: dono insere" on public.jogo_aulape
  for insert to authenticated with check (auth.uid() = user_id);
create policy "jogo: dono atualiza" on public.jogo_aulape
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

Sem ranking público, sem prêmio real, sem moeda comprável: XP, estrelas e
moedas são só do jogo. A pasta `jogo/` usa links relativos para migrar para
`jogo.<domínio próprio>` quando houver domínio, com redirecionamento de
`/jogo/` para o subdomínio.
