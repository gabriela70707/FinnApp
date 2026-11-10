/**
 * Tipos das SAÍDAS de dinheiro, separadas em três naturezas diferentes
 * (e o cartão de crédito, que não é uma saída: é uma forma de pagar):
 *  - Contas fixas: recorrentes, sem fim definido (água, luz, internet...).
 *  - Parcelamentos: têm número de parcelas e um fim (celular em 12x...).
 *  - Gastos diários: avulsos, do dia a dia (lanche, uber, mercado...).
 */
import type { Centavos, Competencia, DataISO, Id } from "./comum";

/* ------------------------------------------------------------------ */
/* Contas fixas                                                        */
/* ------------------------------------------------------------------ */

export type CategoriaContaFixa =
  | "moradia"
  | "agua"
  | "luz"
  | "internet"
  | "telefone"
  | "assinatura"
  | "transporte"
  | "educacao"
  | "saude"
  | "outros";

/** Conta que se repete todo mês, com valor que pode variar um pouco. */
export interface ContaFixa {
  id: Id;
  nome: string; // ex.: "Conta de luz"
  categoria: CategoriaContaFixa;
  valorMedio: Centavos; // usado como previsão enquanto a conta não é paga
  diaVencimento: number; // 1 a 31
  ativa: boolean;
}

/**
 * Registro de que uma conta fixa foi paga em determinado mês.
 * Guarda o valor REAL pago, que pode ser diferente do valor médio.
 */
export interface PagamentoContaFixa {
  id: Id;
  contaFixaId: Id;
  competencia: Competencia;
  valorPago: Centavos;
  pagoEm: DataISO;
}

/* ------------------------------------------------------------------ */
/* Parcelamentos                                                       */
/* ------------------------------------------------------------------ */

/** Compra dividida em parcelas, com "checkout" de quais já foram pagas. */
export interface Parcelamento {
  id: Id;
  descricao: string; // ex.: "Celular novo"
  valorParcela: Centavos;
  totalParcelas: number; // ex.: 12
  primeiraCompetencia: Competencia; // mês da parcela 1
  diaVencimento: number;
  parcelasPagas: number[]; // números das parcelas já pagas, ex.: [1, 2, 3]
  /** Cartão em que foi parcelado. Sem cartão = boleto/carnê, pago à parte. */
  cartaoId?: Id;
}

/* ------------------------------------------------------------------ */
/* Gastos diários                                                      */
/* ------------------------------------------------------------------ */

export type CategoriaGasto =
  | "comida"
  | "mercado"
  | "transporte"
  | "lazer"
  | "compras"
  | "saude"
  | "outros";

/** Gasto avulso do dia a dia. */
export interface GastoDiario {
  id: Id;
  descricao: string;
  valor: Centavos;
  data: DataISO;
  categoria: CategoriaGasto;
  /** Cartão de crédito usado. Sem cartão = pix, dinheiro ou débito. */
  cartaoId?: Id;
}

/* ------------------------------------------------------------------ */
/* Cartões de crédito                                                  */
/* ------------------------------------------------------------------ */

/**
 * Cartão de crédito. Não é uma "conta": é uma FORMA DE PAGAR.
 * As compras (gastos e parcelados) apontam para ele via `cartaoId`,
 * e a fatura de cada mês é montada automaticamente a partir delas.
 */
export interface CartaoCredito {
  id: Id;
  nome: string; // ex.: "Cartão roxo"
  diaFechamento: number; // 1 a 31: compras a partir deste dia vão para a fatura seguinte
  diaVencimento: number; // 1 a 31
  limite?: Centavos;
}

/** Registro de que a fatura de um cartão (que vence em `competencia`) foi paga. */
export interface PagamentoFatura {
  id: Id;
  cartaoId: Id;
  competencia: Competencia; // mês em que a fatura VENCE
  valorPago: Centavos;
  pagoEm: DataISO;
  /**
   * Parcelas que este pagamento marcou como pagas. Guardado para que
   * "desfazer" desmarque só elas (e não parcelas marcadas à mão antes).
   */
  parcelasQuitadas: { parcelamentoId: Id; numeroParcela: number }[];
}
