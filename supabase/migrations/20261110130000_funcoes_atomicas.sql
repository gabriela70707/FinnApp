-- =====================================================================
-- FinnApp — funções para operações que precisam ser ATÔMICAS
--
-- Operações que mexem em mais de uma linha (ou que somam valores) rodam
-- numa transação só, dentro do banco. Assim nunca ficam "pela metade" e
-- não sofrem com duas requisições ao mesmo tempo.
--
-- Todas são SECURITY INVOKER (padrão): rodam com as permissões de quem
-- chamou, então o RLS continua valendo — ninguém mexe em dado alheio.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Marca ou desmarca UMA parcela como paga (sem duplicar o número).
-- Retorna o parcelamento atualizado (ou nada, se não existir/não for seu).
-- ---------------------------------------------------------------------
create function marcar_parcela(p_parcelamento_id uuid, p_numero smallint, p_paga boolean)
returns setof parcelamentos
language sql
set search_path = public
as $$
  update parcelamentos
     set parcelas_pagas = case
           when p_paga then array(select distinct unnest(parcelas_pagas || p_numero) order by 1)
           else array_remove(parcelas_pagas, p_numero)
         end
   where id = p_parcelamento_id
     and p_numero between 1 and total_parcelas
  returning *;
$$;

-- ---------------------------------------------------------------------
-- Paga a fatura de um cartão num mês e marca as parcelas daquele mês.
-- O VALOR e a lista de parcelas são calculados na API (regras do
-- @finnapp/shared); aqui só gravamos tudo junto.
-- p_parcelas: [{ "parcelamentoId": uuid, "numeroParcela": int }]
-- ---------------------------------------------------------------------
create function pagar_fatura(
  p_cartao_id uuid,
  p_competencia competencia,
  p_valor_pago centavos,
  p_pago_em date,
  p_parcelas jsonb
)
returns setof pagamentos_faturas
language plpgsql
set search_path = public
as $$
declare
  v_item jsonb;
begin
  -- Um pagamento por cartão por mês: se já existir, é substituído
  delete from pagamentos_faturas where cartao_id = p_cartao_id and competencia = p_competencia;

  for v_item in select * from jsonb_array_elements(p_parcelas) loop
    perform marcar_parcela((v_item ->> 'parcelamentoId')::uuid, (v_item ->> 'numeroParcela')::smallint, true);
  end loop;

  return query
    insert into pagamentos_faturas (cartao_id, competencia, valor_pago, pago_em, parcelas_quitadas)
    values (p_cartao_id, p_competencia, p_valor_pago, p_pago_em, p_parcelas)
    returning *;
end;
$$;

-- ---------------------------------------------------------------------
-- Desfaz o pagamento de uma fatura, desmarcando SÓ as parcelas que
-- aquele pagamento marcou. Retorna true se havia pagamento.
-- ---------------------------------------------------------------------
create function desfazer_pagamento_fatura(p_cartao_id uuid, p_competencia competencia)
returns boolean
language plpgsql
set search_path = public
as $$
declare
  v_parcelas jsonb;
  v_item jsonb;
begin
  delete from pagamentos_faturas
   where cartao_id = p_cartao_id and competencia = p_competencia
  returning parcelas_quitadas into v_parcelas;

  if not found then
    return false;
  end if;

  for v_item in select * from jsonb_array_elements(v_parcelas) loop
    perform marcar_parcela((v_item ->> 'parcelamentoId')::uuid, (v_item ->> 'numeroParcela')::smallint, false);
  end loop;
  return true;
end;
$$;

-- ---------------------------------------------------------------------
-- Coloca (valor > 0) ou tira (valor < 0) dinheiro do cofrinho de um
-- desejo, somando no banco (sem "corrida" entre requisições) e sem
-- deixar o valor guardado ficar negativo.
-- ---------------------------------------------------------------------
create function guardar_no_desejo(p_item_id uuid, p_valor bigint)
returns setof itens_desejo
language sql
set search_path = public
as $$
  update itens_desejo
     set valor_guardado = greatest(0, valor_guardado + p_valor)
   where id = p_item_id
  returning *;
$$;

-- ---------------------------------------------------------------------
-- "Recomeçar do zero": apaga todos os dados do usuário logado.
-- (Os pagamentos somem em cascata junto com contas e cartões.)
-- ---------------------------------------------------------------------
create function apagar_meus_dados()
returns void
language sql
set search_path = public
as $$
  -- Filtro explícito por usuário: além de deixar a intenção clara, o Supabase
  -- bloqueia DELETE sem WHERE nas requisições da API (extensão safeupdate).
  -- O RLS também limitaria às linhas do próprio usuário.
  delete from gastos_diarios     where user_id = (select auth.uid());
  delete from parcelamentos      where user_id = (select auth.uid());
  delete from cartoes            where user_id = (select auth.uid());
  delete from contas_fixas       where user_id = (select auth.uid());
  delete from ganhos_extras      where user_id = (select auth.uid());
  delete from rendas_fixas       where user_id = (select auth.uid());
  delete from itens_desejo       where user_id = (select auth.uid());
  delete from checkins_sem_gasto where user_id = (select auth.uid());
$$;

-- Só usuários logados podem chamar as funções
revoke execute on function
  marcar_parcela(uuid, smallint, boolean),
  pagar_fatura(uuid, competencia, centavos, date, jsonb),
  desfazer_pagamento_fatura(uuid, competencia),
  guardar_no_desejo(uuid, bigint),
  apagar_meus_dados()
from public, anon;

grant execute on function
  marcar_parcela(uuid, smallint, boolean),
  pagar_fatura(uuid, competencia, centavos, date, jsonb),
  desfazer_pagamento_fatura(uuid, competencia),
  guardar_no_desejo(uuid, bigint),
  apagar_meus_dados()
to authenticated;
