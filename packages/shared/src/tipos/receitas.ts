/**
 * Tipos das ENTRADAS de dinheiro: salário fixo e ganhos extras ("bicos").
 */
import type { Centavos, DataISO, Id } from "./comum";

/** Renda recorrente que cai todo mês (salário, bolsa, pensão...). */
export interface RendaFixa {
  id: Id;
  descricao: string; // ex.: "Salário empresa X"
  valor: Centavos;
  diaRecebimento: number; // 1 a 31
  ativa: boolean; // permite "pausar" sem apagar o histórico
}

/** Dinheiro que entra de forma avulsa, sem recorrência (bicos, freelas, vendas). */
export interface GanhoExtra {
  id: Id;
  descricao: string; // ex.: "Freela de design"
  valor: Centavos;
  data: DataISO; // dia em que o dinheiro entrou
  emoji?: string; // toque divertido opcional escolhido pelo usuário
}
