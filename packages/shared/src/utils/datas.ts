/**
 * Utilitários de data focados em "competência" (mês de referência).
 * Todas as funções trabalham com strings ISO para evitar problemas de fuso horário.
 */
import type { Competencia, DataISO } from "../tipos/comum";

/** Separa uma competência "AAAA-MM" em ano e mês numéricos. */
export function separarCompetencia(competencia: Competencia): { ano: number; mes: number } {
  // Posições fixas do formato "AAAA-MM"
  return { ano: Number(competencia.slice(0, 4)), mes: Number(competencia.slice(5, 7)) };
}

/** Monta uma competência a partir de ano e mês (mês de 1 a 12). */
export function montarCompetencia(ano: number, mes: number): Competencia {
  return `${ano}-${String(mes).padStart(2, "0")}` as Competencia;
}

/** Extrai a competência de uma data ISO. Ex.: "2026-11-09" => "2026-11". */
export function competenciaDaData(data: DataISO): Competencia {
  return data.slice(0, 7) as Competencia;
}

/**
 * Diferença em meses entre duas competências (fim - inicio).
 * Ex.: de "2026-11" até "2027-02" => 3.
 */
export function diferencaEmMeses(inicio: Competencia, fim: Competencia): number {
  const a = separarCompetencia(inicio);
  const b = separarCompetencia(fim);
  return (b.ano - a.ano) * 12 + (b.mes - a.mes);
}

/** Soma (ou subtrai) meses a uma competência. */
export function somarMeses(competencia: Competencia, meses: number): Competencia {
  const { ano, mes } = separarCompetencia(competencia);
  const indiceTotal = ano * 12 + (mes - 1) + meses;
  return montarCompetencia(Math.floor(indiceTotal / 12), (indiceTotal % 12) + 1);
}

/** Quantidade de dias de um mês (trata anos bissextos). */
export function diasNoMes(competencia: Competencia): number {
  const { ano, mes } = separarCompetencia(competencia);
  // Dia 0 do mês seguinte = último dia do mês atual
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

/**
 * Quantos dias faltam no mês, contando o dia de hoje.
 * - Se "hoje" for de um mês anterior à competência, considera o mês inteiro.
 * - Se for de um mês posterior, retorna 0 (o mês já acabou).
 */
export function diasRestantesNoMes(competencia: Competencia, hoje: DataISO): number {
  const competenciaHoje = competenciaDaData(hoje);
  const diferenca = diferencaEmMeses(competenciaHoje, competencia);

  if (diferenca > 0) return diasNoMes(competencia);
  if (diferenca < 0) return 0;

  const diaAtual = Number(hoje.slice(8, 10));
  return diasNoMes(competencia) - diaAtual + 1;
}

/**
 * Quantos dias do mês já passaram, contando o dia de hoje.
 * Mês futuro => 0; mês passado => mês inteiro.
 */
export function diasDecorridosNoMes(competencia: Competencia, hoje: DataISO): number {
  const diferenca = diferencaEmMeses(competenciaDaData(hoje), competencia);

  if (diferenca > 0) return 0; // mês ainda não começou
  if (diferenca < 0) return diasNoMes(competencia); // mês já acabou

  return Number(hoje.slice(8, 10));
}
