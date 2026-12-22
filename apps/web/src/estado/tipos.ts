/**
 * Formato do estado global do app no front-end.
 */
import type { DadosUsuario } from "@finnapp/shared";

/** Tudo que o usuário registra: o mesmo formato que a API devolve em GET /api/estado. */
export type EstadoApp = DadosUsuario;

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
