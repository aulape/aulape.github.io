# AulaPE — SQL do Supabase (progresso sincronizado + certificado verificável)

Rodar **uma vez** no SQL Editor do projeto Supabase da AulaPE
(`bkfkslglxuzuwdboyjfc.supabase.co` — mesmo projeto do login atual).
O cliente (`aulape-plus.js`) já está pronto e fica silencioso enquanto as
tabelas não existirem; nada quebra antes de rodar este SQL.

## SQL completo (copiar e colar)

```sql
-- ============ 1) Progresso sincronizado (1 linha por aluno) ============
create table if not exists public.progresso_aulape (
  user_id       uuid primary key references auth.users(id) on delete cascade,
  dados         jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);
alter table public.progresso_aulape enable row level security;

drop policy if exists "progresso: dono le"        on public.progresso_aulape;
drop policy if exists "progresso: dono insere"    on public.progresso_aulape;
drop policy if exists "progresso: dono atualiza"  on public.progresso_aulape;
create policy "progresso: dono le"       on public.progresso_aulape
  for select to authenticated using (auth.uid() = user_id);
create policy "progresso: dono insere"   on public.progresso_aulape
  for insert to authenticated with check (auth.uid() = user_id);
create policy "progresso: dono atualiza" on public.progresso_aulape
  for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============ 2) Certificados verificáveis ============
create table if not exists public.certificados_aulape (
  id           uuid primary key default gen_random_uuid(),
  codigo       text not null unique
               check (codigo ~ '^AP-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$'),
  user_id      uuid not null references auth.users(id) on delete cascade,
  nome         text not null check (char_length(nome) between 1 and 120),
  curso        text not null check (char_length(curso) between 1 and 160),
  curso_id     text not null check (char_length(curso_id) between 1 and 80),
  data_emissao timestamptz not null default now(),
  unique (user_id, curso_id)   -- 1 certificado por aluno+curso
);
alter table public.certificados_aulape enable row level security;

drop policy if exists "cert: dono insere" on public.certificados_aulape;
drop policy if exists "cert: dono le"     on public.certificados_aulape;
create policy "cert: dono insere" on public.certificados_aulape
  for insert to authenticated with check (auth.uid() = user_id);
create policy "cert: dono le" on public.certificados_aulape
  for select to authenticated using (auth.uid() = user_id);
-- Sem policy de update/delete: certificado emitido não é editável pelo cliente.

-- ============ 3) Verificação pública SÓ pelo código exato ============
-- NÃO dar select público na tabela: com policy "using(true)" qualquer um
-- listaria nome+curso de todos os alunos via REST. A função abaixo só
-- devolve a linha do código exato (12 caracteres aleatórios ≈ 60 bits),
-- sem e-mail e sem user_id.
create or replace function public.verificar_certificado(p_codigo text)
returns table (codigo text, nome text, curso text, data_emissao timestamptz)
language sql
security definer
set search_path = public
as $$
  select c.codigo, c.nome, c.curso, c.data_emissao
  from public.certificados_aulape c
  where c.codigo = upper(trim(p_codigo))
  limit 1;
$$;
revoke all on function public.verificar_certificado(text) from public;
grant execute on function public.verificar_certificado(text) to anon, authenticated;
```

## Como o cliente usa (já implementado no `aulape-plus.js`)

| Ação | Chamada REST | Autenticação |
|---|---|---|
| Baixar progresso | `GET /rest/v1/progresso_aulape?user_id=eq.<id>&select=dados` | token do aluno |
| Subir progresso (mesclado) | `POST /rest/v1/progresso_aulape?on_conflict=user_id` + `Prefer: resolution=merge-duplicates` | token do aluno |
| Verificar certificado | `POST /rest/v1/rpc/verificar_certificado` `{p_codigo}` (fallback: GET na tabela) | anon key |
| Ler certificado próprio | `GET /rest/v1/certificados_aulape?user_id=eq.<id>&curso_id=eq.<curso>&select=codigo` | token do aluno |
| Emitir certificado | `POST /rest/v1/certificados_aulape` `{codigo,user_id,nome,curso,curso_id,data_emissao}` | token do aluno |

- **Mescla do progresso** = mesma lógica `nE` do bundle: união das aulas,
  `quizOk` OR, `quizScore` máximo, por curso.
- **Emissão**: curso concluído (todas as aulas + quiz aprovado) e aluno
  logado → se ainda não houver certificado p/ aluno+curso, gera código
  `AP-XXXX-XXXX-XXXX` com `crypto.getRandomValues`, insere e guarda em
  `localStorage aulape_v7_certs_<email>` (aparece na aba Currículo com botão
  "Copiar link de verificação" p/ LinkedIn). Sem nome preenchido (currículo
  ou conta Google), a emissão espera — não emite com nome genérico.
- **Link de verificação**: `https://aulape.github.io/#/verificar/AP-XXXX-XXXX-XXXX`
  mostra válido/inválido com nome, curso e data — nunca e-mail.
- Erros (tabela ausente, offline, token expirado) são silenciosos e o site
  continua funcionando só com o progresso local, como hoje.

## Limitações honestas

1. **Confiança**: a emissão é feita pelo cliente a partir do progresso local;
   um aluno técnico poderia forjar progresso e emitir certificado sem estudar.
   É o mesmo nível de confiança do certificado atual (código interno
   determinístico `AULAPE-XXXXXX-####`, que continua existindo e **não** é
   verificável nesta tabela). Para prova forte seria preciso validar o quiz
   no servidor (Edge Function) — fora deste lote.
2. Certificados de cursos concluídos **antes** do SQL são emitidos na
   primeira visita logada depois que o SQL rodar (o cliente varre o progresso).
3. Se o aluno apagar a conta, progresso e certificados somem junto (cascade).
