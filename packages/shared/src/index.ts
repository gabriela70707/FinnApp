/**
 * Ponto de entrada do pacote compartilhado.
 * Front (Next.js) e API (Express) importam tudo daqui.
 */

// Tipos de domínio
export type * from "./tipos/comum";
export type * from "./tipos/receitas";
export type * from "./tipos/despesas";
export type * from "./tipos/metas";
export type * from "./tipos/estado";

// Schemas de validação (Zod)
export * from "./schemas/financas";

// Utilitários
export * from "./utils/dinheiro";
export * from "./utils/datas";

// Regras de negócio
export * from "./calculos/parcelamentos";
export * from "./calculos/cartoes";
export * from "./calculos/resumoMensal";
export * from "./calculos/metas";
export * from "./calculos/humor";
export * from "./calculos/orcamentoDiario";
export * from "./calculos/sequencia";
export * from "./calculos/conquistas";
