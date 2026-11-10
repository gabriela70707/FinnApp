/**
 * Traduz erros do banco (Postgres/PostgREST) para erros HTTP com mensagem amigável.
 */
import type { PostgrestError } from "@supabase/supabase-js";
import { ErroHttp } from "../utils/ErroHttp";

/** Códigos do Postgres/PostgREST que sabemos explicar ao cliente. */
const TRADUCOES: Record<string, [status: number, mensagem: string]> = {
  "23505": [409, "Esse registro já existe."], // unique_violation
  "23503": [422, "Referência inválida: o registro relacionado não existe."], // foreign_key_violation
  "23514": [422, "Algum valor está fora do permitido."], // check_violation
  "23502": [400, "Faltou um campo obrigatório."], // not_null_violation
  "22P02": [400, "Formato de dado inválido."], // invalid_text_representation
  "42501": [403, "Sem permissão para isso."], // RLS / privilégio
  PGRST116: [404, "Registro não encontrado."], // .single() sem linhas
};

/** Lança o erro traduzido. Erros desconhecidos seguem como 500 (com log). */
export function lancarErroBanco(erro: PostgrestError): never {
  const traducao = TRADUCOES[erro.code];
  if (traducao) throw new ErroHttp(traducao[0], traducao[1]);
  throw new Error(`Erro do banco [${erro.code}]: ${erro.message}`);
}
