/**
 * Tipos da aba de PLANEJAMENTO DE COMPRAS ("lista de desejos").
 */
import type { Centavos, DataISO, Id } from "./comum";

export type Prioridade = "baixa" | "media" | "alta";

/** Algo que o usuário quer comprar e está juntando dinheiro para isso. */
export interface ItemDesejo {
  id: Id;
  nome: string; // ex.: "Fone bluetooth"
  valorAlvo: Centavos; // quanto custa
  valorGuardado: Centavos; // quanto já foi separado para ele
  prioridade: Prioridade;
  link?: string; // link da loja, opcional
  emoji?: string;
  criadoEm: DataISO;
  compradoEm?: DataISO; // preenchido quando o item é conquistado 
}
