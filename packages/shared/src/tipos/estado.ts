/**
 * Formato completo dos dados de um usuário: tudo o que ele registra.
 * É o que a API devolve em GET /api/estado e o que o front guarda no estado.
 */
import type { DadosFinanceiros } from "../calculos/resumoMensal";
import type { DataISO } from "./comum";
import type { ItemDesejo } from "./metas";

export interface DadosUsuario extends DadosFinanceiros {
  itensDesejo: ItemDesejo[];
  /** Dias em que o usuário fez o check-in "hoje não gastei nada". */
  checkinsSemGasto: DataISO[];
}
