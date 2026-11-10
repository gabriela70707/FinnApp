/**
 * Autenticação: exige "Authorization: Bearer <token do Supabase>".
 *
 * O token é VALIDADO (assinatura e validade) com getClaims(); só então
 * a requisição segue, levando no contexto o id do usuário e um cliente
 * do banco que age em nome dele (RLS ativo).
 */
import type { NextFunction, Request, Response } from "express";
import { criarClienteDoUsuario, type ClienteBanco } from "../config/supabase";
import { ErroHttp } from "../utils/ErroHttp";

export interface ContextoUsuario {
  usuarioId: string;
  banco: ClienteBanco;
}

/** Lê o contexto do usuário autenticado (só existe depois deste middleware). */
export function contexto(res: Response): ContextoUsuario {
  const ctx = res.locals.contexto as ContextoUsuario | undefined;
  if (!ctx) throw new Error("Rota protegida sem o middleware de autenticação.");
  return ctx;
}

function extrairToken(req: Request): string | null {
  const [tipo, token] = (req.headers.authorization ?? "").split(" ");
  return tipo === "Bearer" && token ? token : null;
}

/**
 * Valida o token e devolve o id do usuário (ou null se inválido).
 * getClaims() pode LANÇAR exceção com tokens malformados (em vez de
 * devolver `error`), então os dois casos viram "token inválido".
 */
async function validarToken(banco: ClienteBanco, token: string): Promise<string | null> {
  try {
    const { data, error } = await banco.auth.getClaims(token);
    if (error) return null;
    return data?.claims?.sub ?? null;
  } catch {
    return null;
  }
}

export async function exigirAutenticacao(req: Request, res: Response, next: NextFunction) {
  const token = extrairToken(req);
  if (!token) throw new ErroHttp(401, "Faça login para continuar.");

  const banco = criarClienteDoUsuario(token);
  const usuarioId = await validarToken(banco, token);
  if (!usuarioId) throw new ErroHttp(401, "Sessão inválida ou expirada. Entre de novo.");

  res.locals.contexto = { usuarioId, banco } satisfies ContextoUsuario;
  next();
}
