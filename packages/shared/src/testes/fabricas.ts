import type { DadosFinanceiros } from "../calculos/resumoMensal";
import type { CartaoCredito, ContaFixa, GastoDiario, Parcelamento } from "../tipos/despesas";
import type { ItemDesejo } from "../tipos/metas";

/** Registros válidos para os testes: cada teste informa só o que importa para ele. */
export const criarDados = (mudancas: Partial<DadosFinanceiros> = {}): DadosFinanceiros => ({
  rendasFixas: [],
  ganhosExtras: [],
  contasFixas: [],
  pagamentosContas: [],
  cartoes: [],
  pagamentosFaturas: [],
  parcelamentos: [],
  gastosDiarios: [],
  ...mudancas,
});

export const criarCartao = (mudancas: Partial<CartaoCredito> = {}): CartaoCredito => ({
  id: "cartao",
  nome: "Roxo",
  diaFechamento: 3,
  diaVencimento: 10,
  ...mudancas,
});

export const criarConta = (mudancas: Partial<ContaFixa> = {}): ContaFixa => ({
  id: "conta",
  nome: "Internet",
  categoria: "internet",
  valorMedio: 10_000,
  diaVencimento: 15,
  ativa: true,
  ...mudancas,
});

export const criarGasto = (mudancas: Partial<GastoDiario> = {}): GastoDiario => ({
  id: "gasto",
  descricao: "Lanche",
  valor: 5_000,
  data: "2026-12-01",
  categoria: "comida",
  ...mudancas,
});

export const criarParcelamento = (mudancas: Partial<Parcelamento> = {}): Parcelamento => ({
  id: "parcelamento",
  descricao: "Celular",
  valorParcela: 20_000,
  totalParcelas: 10,
  primeiraCompetencia: "2026-11",
  diaVencimento: 10,
  parcelasPagas: [],
  ...mudancas,
});

export const criarDesejo = (mudancas: Partial<ItemDesejo> = {}): ItemDesejo => ({
  id: "desejo",
  nome: "Fone",
  valorAlvo: 30_000,
  valorGuardado: 0,
  prioridade: "media",
  criadoEm: "2026-12-01",
  ...mudancas,
});
