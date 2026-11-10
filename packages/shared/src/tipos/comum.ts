/**
 * Tipos básicos compartilhados por todo o domínio financeiro.
 */

/**
 * Valores monetários são SEMPRE armazenados em centavos (inteiros).
 * Isso evita erros de arredondamento de ponto flutuante
 * (ex.: 0.1 + 0.2 !== 0.3 em JavaScript).
 * Ex.: R$ 12,34 => 1234
 */
export type Centavos = number;

/**
 * Mês de referência de um lançamento, no formato "AAAA-MM".
 * Ex.: "2026-11" representa novembro de 2026.
 */
export type Competencia = `${number}-${number}`;

/** Data simples no formato ISO "AAAA-MM-DD" (sem horário). */
export type DataISO = string;

/** Identificador único de qualquer entidade (UUID gerado pelo banco). */
export type Id = string;
