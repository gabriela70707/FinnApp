/**
 * Schemas de VALIDAÇÃO (Zod) dos dados que entram pela API.
 *
 * Ficam no pacote compartilhado para que front e API usem exatamente as
 * mesmas regras. Os limites (tamanhos, faixas) espelham os CHECKs do banco
 * em supabase/migrations — se mudar um, mude o outro.
 *
 * Padrão de cada recurso:
 *  - `xxxForma` (interna): os campos, SEM valores padrão.
 *  - `xxxCriar`: corpo do POST = forma + valores padrão. `id` é opcional:
 *    o front pode gerar o UUID (útil para atualização otimista).
 *  - `xxxAtualizar`: corpo do PATCH = forma com tudo opcional. Não pode ter
 *    padrões: senão um PATCH só do nome "resetaria" os outros campos.
 */
import { z } from "zod";
import type { Competencia } from "../tipos/comum";
import type { CategoriaContaFixa, CategoriaGasto } from "../tipos/despesas";
import type { Prioridade } from "../tipos/metas";

/* ------------------------------------------------------------------ */
/* Checagem de tipos: as listas abaixo precisam bater com os tipos      */
/* ------------------------------------------------------------------ */

/** Dá erro de compilação se a lista não tiver EXATAMENTE os valores do tipo. */
type ListaCompleta<Tipo, Lista extends readonly Tipo[]> = [Tipo] extends [Lista[number]] ? Lista : never;

const CATEGORIAS_CONTA_FIXA = [
  "moradia", "agua", "luz", "internet", "telefone",
  "assinatura", "transporte", "educacao", "saude", "outros",
] as const;
const CATEGORIAS_GASTO = ["comida", "mercado", "transporte", "lazer", "compras", "saude", "outros"] as const;
const PRIORIDADES = ["alta", "media", "baixa"] as const;

const _categoriasContaFixa: ListaCompleta<CategoriaContaFixa, typeof CATEGORIAS_CONTA_FIXA> = CATEGORIAS_CONTA_FIXA;
const _categoriasGasto: ListaCompleta<CategoriaGasto, typeof CATEGORIAS_GASTO> = CATEGORIAS_GASTO;
const _prioridades: ListaCompleta<Prioridade, typeof PRIORIDADES> = PRIORIDADES;
void [_categoriasContaFixa, _categoriasGasto, _prioridades];

/* ------------------------------------------------------------------ */
/* Primitivos                                                          */
/* ------------------------------------------------------------------ */

/** Limite de sanidade para valores: 1 bilhão de reais em centavos. */
const MAXIMO_CENTAVOS = 100_000_000_000;

export const esquemaId = z.uuid();
export const esquemaCentavos = z.int().min(0).max(MAXIMO_CENTAVOS);
export const esquemaDiaDoMes = z.int().min(1).max(31);
export const esquemaCompetencia = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use o formato AAAA-MM")
  .transform((texto) => texto as Competencia); // já validado: pode usar o tipo do domínio
export const esquemaData = z.iso.date(); // "AAAA-MM-DD", data real

/** Texto obrigatório, sem espaços nas pontas. */
const texto = (maximo: number) => z.string().trim().min(1).max(maximo);

/** Campo `id` aceito só na criação. */
const idOpcional = { id: esquemaId.optional() };

/* ------------------------------------------------------------------ */
/* Entradas                                                            */
/* ------------------------------------------------------------------ */

const rendaFixaForma = z.object({
  descricao: texto(60),
  valor: esquemaCentavos,
  diaRecebimento: esquemaDiaDoMes,
  ativa: z.boolean(),
});
export const rendaFixaCriar = rendaFixaForma.extend({ ...idOpcional, ativa: z.boolean().default(true) });
export const rendaFixaAtualizar = rendaFixaForma.partial();

const ganhoExtraForma = z.object({
  descricao: texto(60),
  valor: esquemaCentavos,
  data: esquemaData,
  emoji: z.string().max(16).nullable(),
});
export const ganhoExtraCriar = ganhoExtraForma.extend({ ...idOpcional, emoji: ganhoExtraForma.shape.emoji.optional() });
export const ganhoExtraAtualizar = ganhoExtraForma.partial();

/* ------------------------------------------------------------------ */
/* Contas fixas                                                        */
/* ------------------------------------------------------------------ */

const contaFixaForma = z.object({
  nome: texto(40),
  categoria: z.enum(CATEGORIAS_CONTA_FIXA),
  valorMedio: esquemaCentavos,
  diaVencimento: esquemaDiaDoMes,
  ativa: z.boolean(),
});
export const contaFixaCriar = contaFixaForma.extend({ ...idOpcional, ativa: z.boolean().default(true) });
export const contaFixaAtualizar = contaFixaForma.partial();

/** Corpo de "paguei a conta" (o mês vem na URL). */
export const pagamentoContaCriar = z.object({
  valorPago: esquemaCentavos,
  pagoEm: esquemaData,
});

/* ------------------------------------------------------------------ */
/* Cartões                                                             */
/* ------------------------------------------------------------------ */

const diasDiferentes = (c: { diaFechamento?: number; diaVencimento?: number }) =>
  c.diaFechamento === undefined || c.diaVencimento === undefined || c.diaFechamento !== c.diaVencimento;
const MENSAGEM_DIAS_IGUAIS = {
  message: "Fechamento e vencimento não podem ser no mesmo dia",
  path: ["diaVencimento"],
};

const cartaoForma = z.object({
  nome: texto(30),
  diaFechamento: esquemaDiaDoMes,
  diaVencimento: esquemaDiaDoMes,
  limite: esquemaCentavos.nullable().optional(), // null = sem limite cadastrado
});
export const cartaoCriar = cartaoForma.extend(idOpcional).refine(diasDiferentes, MENSAGEM_DIAS_IGUAIS);
// Obs.: na atualização parcial, a regra só vale se os dois dias vierem juntos;
// o CHECK do banco garante o caso em que vem só um deles.
export const cartaoAtualizar = cartaoForma.partial().refine(diasDiferentes, MENSAGEM_DIAS_IGUAIS);

/** Corpo de "paguei a fatura" (cartão e mês vêm na URL; o valor é calculado no servidor). */
export const pagamentoFaturaCriar = z.object({
  pagoEm: esquemaData,
});

/* ------------------------------------------------------------------ */
/* Parcelamentos                                                       */
/* ------------------------------------------------------------------ */

const MAXIMO_PARCELAS = 72;
const esquemaNumeroParcela = z.int().min(1).max(MAXIMO_PARCELAS);

const parcelamentoForma = z.object({
  descricao: texto(50),
  valorParcela: esquemaCentavos,
  totalParcelas: z.int().min(1).max(MAXIMO_PARCELAS),
  primeiraCompetencia: esquemaCompetencia,
  diaVencimento: esquemaDiaDoMes,
  parcelasPagas: z.array(esquemaNumeroParcela).max(MAXIMO_PARCELAS),
  cartaoId: esquemaId.nullable().optional(), // null = boleto/carnê
});
export const parcelamentoCriar = parcelamentoForma
  .extend({ ...idOpcional, parcelasPagas: parcelamentoForma.shape.parcelasPagas.default([]) })
  .refine(
  (p) => p.parcelasPagas.every((n) => n <= p.totalParcelas),
  { message: "Há parcela paga maior que o total de parcelas", path: ["parcelasPagas"] },
);
// Obs.: parcelas pagas maiores que o total são barradas no serviço da API,
// que conhece o total atual do parcelamento.
export const parcelamentoAtualizar = parcelamentoForma.partial();

/* ------------------------------------------------------------------ */
/* Gastos diários                                                      */
/* ------------------------------------------------------------------ */

const gastoDiarioForma = z.object({
  descricao: texto(60),
  valor: esquemaCentavos,
  data: esquemaData,
  categoria: z.enum(CATEGORIAS_GASTO),
  cartaoId: esquemaId.nullable().optional(), // null = pix/dinheiro/débito
});
export const gastoDiarioCriar = gastoDiarioForma.extend(idOpcional);
export const gastoDiarioAtualizar = gastoDiarioForma.partial();

/* ------------------------------------------------------------------ */
/* Lista de desejos                                                    */
/* ------------------------------------------------------------------ */

const itemDesejoForma = z.object({
  nome: texto(50),
  valorAlvo: esquemaCentavos,
  valorGuardado: esquemaCentavos,
  prioridade: z.enum(PRIORIDADES),
  link: z.string().trim().max(500).nullable(),
  emoji: z.string().max(16).nullable(),
  compradoEm: esquemaData.nullable(), // null = ainda não comprado
});
export const itemDesejoCriar = itemDesejoForma.partial({ link: true, emoji: true, compradoEm: true }).extend({
  ...idOpcional,
  valorGuardado: esquemaCentavos.default(0),
  criadoEm: esquemaData.optional(), // padrão: hoje (no banco)
});
export const itemDesejoAtualizar = itemDesejoForma.partial();

/** Colocar (valor positivo) ou tirar (negativo) dinheiro do cofrinho. */
export const guardarNoDesejo = z.object({
  valor: z.int().min(-MAXIMO_CENTAVOS).max(MAXIMO_CENTAVOS).refine((v) => v !== 0, "Valor não pode ser zero"),
});
