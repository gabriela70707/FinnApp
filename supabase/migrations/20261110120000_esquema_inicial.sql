-- =====================================================================
-- FinnApp — esquema inicial
--
-- Convenções:
--  * Dinheiro em CENTAVOS (bigint), igual ao pacote @finnapp/shared.
--  * Competência (mês) como texto 'AAAA-MM'; datas como `date`.
--  * Toda tabela tem `user_id` (dono) com padrão auth.uid().
--  * RLS ligado em tudo: cada usuário só vê e altera as próprias linhas.
--  * FKs entre tabelas incluem `user_id` (FK composta), garantindo que
--    um registro só aponte para registros do MESMO usuário.
--
-- Como aplicar: Supabase > SQL Editor > colar e rodar
-- (ou `supabase db push` com a CLI).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Tipos de domínio reutilizados
-- ---------------------------------------------------------------------
create domain centavos as bigint check (value >= 0);
create domain dia_do_mes as smallint check (value between 1 and 31);
create domain competencia as text check (value ~ '^\d{4}-(0[1-9]|1[0-2])$');

-- ---------------------------------------------------------------------
-- Entradas
-- ---------------------------------------------------------------------
create table rendas_fixas (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  descricao       text not null check (char_length(descricao) between 1 and 60),
  valor           centavos not null,
  dia_recebimento dia_do_mes not null,
  ativa           boolean not null default true,
  criado_em       timestamptz not null default now()
);

create table ganhos_extras (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  descricao text not null check (char_length(descricao) between 1 and 60),
  valor     centavos not null,
  data      date not null,
  emoji     text check (char_length(emoji) <= 16),
  criado_em timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Cartões de crédito (antes das compras, que apontam para eles)
-- ---------------------------------------------------------------------
create table cartoes (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome           text not null check (char_length(nome) between 1 and 30),
  dia_fechamento dia_do_mes not null,
  dia_vencimento dia_do_mes not null,
  limite         centavos,
  criado_em      timestamptz not null default now(),
  unique (id, user_id), -- alvo das FKs compostas
  check (dia_fechamento <> dia_vencimento)
);

create table pagamentos_faturas (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  cartao_id         uuid not null,
  competencia       competencia not null, -- mês em que a fatura VENCE
  valor_pago        centavos not null,
  pago_em           date not null,
  -- [{ "parcelamentoId": uuid, "numeroParcela": int }] marcadas por este pagamento
  parcelas_quitadas jsonb not null default '[]'::jsonb check (jsonb_typeof(parcelas_quitadas) = 'array'),
  unique (cartao_id, competencia),
  foreign key (cartao_id, user_id) references cartoes (id, user_id) on delete cascade
);

-- ---------------------------------------------------------------------
-- Contas fixas
-- ---------------------------------------------------------------------
create table contas_fixas (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome           text not null check (char_length(nome) between 1 and 40),
  categoria      text not null check (categoria in (
                   'moradia', 'agua', 'luz', 'internet', 'telefone',
                   'assinatura', 'transporte', 'educacao', 'saude', 'outros')),
  valor_medio    centavos not null,
  dia_vencimento dia_do_mes not null,
  ativa          boolean not null default true,
  criado_em      timestamptz not null default now(),
  unique (id, user_id)
);

create table pagamentos_contas (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  conta_fixa_id uuid not null,
  competencia   competencia not null,
  valor_pago    centavos not null,
  pago_em       date not null,
  unique (conta_fixa_id, competencia), -- no máximo um pagamento por conta por mês
  foreign key (conta_fixa_id, user_id) references contas_fixas (id, user_id) on delete cascade
);

-- ---------------------------------------------------------------------
-- Parcelamentos
-- ---------------------------------------------------------------------
create table parcelamentos (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null default auth.uid() references auth.users (id) on delete cascade,
  descricao            text not null check (char_length(descricao) between 1 and 50),
  valor_parcela        centavos not null,
  total_parcelas       smallint not null check (total_parcelas between 1 and 72),
  primeira_competencia competencia not null,
  dia_vencimento       dia_do_mes not null,
  parcelas_pagas       smallint[] not null default '{}',
  cartao_id            uuid,
  criado_em            timestamptz not null default now(),
  -- Apagar o cartão não apaga a compra: ela vira "paga à parte"
  foreign key (cartao_id, user_id) references cartoes (id, user_id) on delete set null (cartao_id)
);

-- ---------------------------------------------------------------------
-- Gastos diários
-- ---------------------------------------------------------------------
create table gastos_diarios (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  descricao text not null check (char_length(descricao) between 1 and 60),
  valor     centavos not null,
  data      date not null,
  categoria text not null check (categoria in (
              'comida', 'mercado', 'transporte', 'lazer', 'compras', 'saude', 'outros')),
  cartao_id uuid,
  criado_em timestamptz not null default now(),
  foreign key (cartao_id, user_id) references cartoes (id, user_id) on delete set null (cartao_id)
);

create table checkins_sem_gasto (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data    date not null,
  primary key (user_id, data)
);

-- ---------------------------------------------------------------------
-- Lista de desejos
-- ---------------------------------------------------------------------
create table itens_desejo (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  nome           text not null check (char_length(nome) between 1 and 50),
  valor_alvo     centavos not null,
  valor_guardado centavos not null default 0,
  prioridade     text not null check (prioridade in ('alta', 'media', 'baixa')),
  link           text check (char_length(link) <= 500),
  emoji          text check (char_length(emoji) <= 16),
  criado_em      date not null default current_date,
  comprado_em    date
);

-- ---------------------------------------------------------------------
-- Índices: quase toda consulta filtra por usuário (e às vezes por data)
-- ---------------------------------------------------------------------
create index on rendas_fixas (user_id);
create index on ganhos_extras (user_id, data);
create index on cartoes (user_id);
create index on pagamentos_faturas (user_id);
create index on contas_fixas (user_id);
create index on pagamentos_contas (user_id);
create index on parcelamentos (user_id);
create index on parcelamentos (cartao_id);
create index on gastos_diarios (user_id, data);
create index on gastos_diarios (cartao_id);
create index on itens_desejo (user_id);

-- ---------------------------------------------------------------------
-- Segurança: RLS em todas as tabelas, uma política "dono" em cada.
-- (select auth.uid()) é avaliado uma vez por consulta, não por linha.
-- ---------------------------------------------------------------------
do $$
declare
  tabela text;
begin
  foreach tabela in array array[
    'rendas_fixas', 'ganhos_extras', 'cartoes', 'pagamentos_faturas',
    'contas_fixas', 'pagamentos_contas', 'parcelamentos',
    'gastos_diarios', 'checkins_sem_gasto', 'itens_desejo'
  ]
  loop
    execute format('alter table %I enable row level security', tabela);
    execute format(
      'create policy "dono acessa os proprios dados" on %I
         for all to authenticated
         using (user_id = (select auth.uid()))
         with check (user_id = (select auth.uid()))',
      tabela
    );
  end loop;
end
$$;
