/**
 * Formato do estado global do app no front-end.
 */
import type { DadosFinanceiros, DataISO, ItemDesejo } from "@finnapp/shared";

/** Tudo que o usuário registra, num único objeto (fácil de salvar/carregar). */
export interface EstadoApp extends DadosFinanceiros {
  itensDesejo: ItemDesejo[];
  /** Dias em que o usuário fez o check-in "hoje não gastei nada". */
  checkinsSemGasto: DataISO[];
}

/** Coleções que suportam as operações genéricas de adicionar/atualizar/remover. */
export type Colecao =
  | "rendasFixas"
  | "ganhosExtras"
  | "contasFixas"
  | "cartoes"
  | "parcelamentos"
  | "gastosDiarios"
  | "itensDesejo";

/** Tipo de um item de determinada coleção. Ex.: ItemDe<"gastosDiarios"> = GastoDiario */
export type ItemDe<C extends Colecao> = EstadoApp[C][number];

export const ESTADO_VAZIO: EstadoApp = {
  rendasFixas: [],
  ganhosExtras: [],
  contasFixas: [],
  pagamentosContas: [],
  cartoes: [],
  pagamentosFaturas: [],
  parcelamentos: [],
  gastosDiarios: [],
  itensDesejo: [],
  checkinsSemGasto: [],
};
