/**
 * SEQUÊNCIA de dias ("streak"): quantos dias seguidos o usuário
 * cuidou do dinheiro — registrando um gasto ou fazendo o check-in
 * "hoje não gastei nada".
 */
import type { DataISO } from "../tipos/comum";

/** Soma dias a uma data ISO (usa UTC para não sofrer com fuso/horário de verão). */
export function somarDias(data: DataISO, dias: number): DataISO {
  // Posições fixas do formato "AAAA-MM-DD"
  const ano = Number(data.slice(0, 4));
  const mes = Number(data.slice(5, 7));
  const dia = Number(data.slice(8, 10));
  const resultado = new Date(Date.UTC(ano, mes - 1, dia + dias));
  return resultado.toISOString().slice(0, 10);
}

/**
 * Calcula a sequência atual de dias ativos.
 * Se hoje ainda não teve atividade, a sequência não é quebrada:
 * ela continua valendo a partir de ontem (o usuário ainda tem o dia todo).
 *
 * @param diasAtivos Datas em que houve atividade (podem ter repetições).
 * @param hoje       Data atual.
 */
export function calcularSequenciaAtual(diasAtivos: readonly DataISO[], hoje: DataISO): number {
  const ativos = new Set(diasAtivos);

  let cursor = ativos.has(hoje) ? hoje : somarDias(hoje, -1);
  let sequencia = 0;

  while (ativos.has(cursor)) {
    sequencia++;
    cursor = somarDias(cursor, -1);
  }
  return sequencia;
}

/**
 * Marcos de sequência (em dias). Cada um vira um troféu e serve de
 * "próximo objetivo" na tela de conquistas.
 */
export const MARCOS_SEQUENCIA = [3, 7, 14, 30, 60, 100] as const;

/**
 * Calcula a MAIOR sequência de dias ativos já alcançada (o recorde).
 * Usada pelos troféus: uma vez conquistado, o troféu não some se o fogo apagar.
 * Datas futuras são ignoradas (não dá pra "adiantar" a sequência).
 *
 * @param diasAtivos Datas em que houve atividade (podem ter repetições).
 * @param hoje       Data atual.
 */
export function calcularMaiorSequencia(diasAtivos: readonly DataISO[], hoje: DataISO): number {
  // Datas ISO ordenam corretamente como texto.
  const dias = [...new Set(diasAtivos)].filter((d) => d <= hoje).sort();

  let maior = 0;
  let atual = 0;
  let anterior: DataISO | null = null;

  for (const dia of dias) {
    atual = anterior !== null && somarDias(anterior, 1) === dia ? atual + 1 : 1;
    maior = Math.max(maior, atual);
    anterior = dia;
  }
  return maior;
}
