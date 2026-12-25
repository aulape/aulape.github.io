# aulape v7.6 — certificado forte sem CNPJ (SQL Supabase)

Rodar uma vez no SQL Editor do projeto `bkfkslglxuzuwdboyjfc`.
Sem CNPJ, sem MEC, sem service_role no cliente. Não afrouxa RLS existente:
a tabela continua sem select público; verificação só pelo código exato via
RPC; emissão só via RPC que confere o progresso registrado no servidor
(todas as aulas + quizOk + nota >= 3/5 = 60%).

```sql
alter table public.certificados_aulape
  add column if not exists carga_horaria text,
  add column if not exists nota int check (nota is null or nota between 0 and 5),
  add column if not exists conteudo text,
  add column if not exists criterio text not null default 'Todas as aulas concluidas e quiz aprovado com pelo menos 60% (3 de 5)';

drop function if exists public.verificar_certificado(text);
create function public.verificar_certificado(p_codigo text)
returns table (codigo text, nome text, curso text, data_emissao timestamptz,
               carga_horaria text, nota int, conteudo text)
language sql security definer set search_path = public as $$
  select c.codigo, c.nome, c.curso, c.data_emissao, c.carga_horaria, c.nota, c.conteudo
  from public.certificados_aulape c
  where c.codigo = upper(trim(p_codigo)) limit 1;
$$;
revoke all on function public.verificar_certificado(text) from public;
grant execute on function public.verificar_certificado(text) to anon, authenticated;

create or replace function public.emitir_certificado(
  p_curso_id text, p_curso text, p_nome text, p_carga_horaria text,
  p_total_aulas int, p_conteudo text)
returns table (codigo text, nome text, curso text, data_emissao timestamptz,
               carga_horaria text, nota int, conteudo text)
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_prog jsonb; v_aulas int; v_quiz_ok boolean; v_nota int;
  v_codigo text; v_alfabeto text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; i int;
begin
  if v_uid is null then raise exception 'login necessario'; end if;
  if p_total_aulas is null or p_total_aulas < 1 then raise exception 'total de aulas invalido'; end if;
  select dados -> p_curso_id into v_prog from public.progresso_aulape where user_id = v_uid;
  if v_prog is null then raise exception 'progresso nao encontrado no servidor'; end if;
  v_aulas := coalesce(jsonb_array_length(v_prog -> 'aulas'), 0);
  v_quiz_ok := coalesce((v_prog ->> 'quizOk')::boolean, false);
  v_nota := coalesce((v_prog ->> 'quizScore')::int, 0);
  if v_aulas < p_total_aulas or not v_quiz_ok or v_nota < 3 then
    raise exception 'curso ainda nao concluido (aulas %/%, quiz %, nota %/5)', v_aulas, p_total_aulas, v_quiz_ok, v_nota;
  end if;
  -- ja emitido: devolve o existente
  return query select c.codigo, c.nome, c.curso, c.data_emissao, c.carga_horaria, c.nota, c.conteudo
    from public.certificados_aulape c where c.user_id = v_uid and c.curso_id = p_curso_id;
  if found then return; end if;
  loop
    v_codigo := 'AP-';
    for i in 1..12 loop
      if i in (5,9) then v_codigo := v_codigo || '-'; end if;
      v_codigo := v_codigo || substr(v_alfabeto, 1 + floor(random()*length(v_alfabeto))::int, 1);
    end loop;
    begin
      insert into public.certificados_aulape
        (codigo, user_id, nome, curso, curso_id, carga_horaria, nota, conteudo)
      values (v_codigo, v_uid, left(trim(p_nome),120), left(p_curso,160), p_curso_id,
              left(p_carga_horaria,40), v_nota, left(p_conteudo,600));
      exit;
    exception when unique_violation then
      -- colisao de codigo ou emissao simultanea: tenta de novo / devolve existente
      return query select c.codigo, c.nome, c.curso, c.data_emissao, c.carga_horaria, c.nota, c.conteudo
        from public.certificados_aulape c where c.user_id = v_uid and c.curso_id = p_curso_id;
      if found then return; end if;
    end;
  end loop;
  return query select c.codigo, c.nome, c.curso, c.data_emissao, c.carga_horaria, c.nota, c.conteudo
    from public.certificados_aulape c where c.codigo = v_codigo;
end $$;
revoke all on function public.emitir_certificado(text,text,text,text,int,text) from public;
grant execute on function public.emitir_certificado(text,text,text,text,int,text) to authenticated;
```

Limites honestos: o progresso sincronizado ainda nasce no aparelho do aluno
(quem forjar progresso local e sincronizar passa na conferência); validar o
quiz 100% no servidor exigiria Edge Function com banco de questões secreto.
Assinatura digital gov.br do PDF é passo futuro do responsável, fora do site.
