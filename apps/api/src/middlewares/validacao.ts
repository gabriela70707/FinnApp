/**
 * Validação de entrada com Zod (schemas do @finnapp/shared).
 * Em caso de erro, responde 400 listando os campos inválidos.
 */
import type { Request } from "express";
import { z } from "zod";
import { ErroHttp } from "../utils/ErroHttp";

/** Valida um valor contra um schema e devolve o resultado já tipado. */
export function validar<S extends z.ZodType>(esquema: S, valor: unknown, onde = "Dados"): z.output<S> {
  const resultado = esquema.safeParse(valor);
  if (!resultado.success) {
    throw new ErroHttp(400, `${onde} inválidos.`, z.flattenError(resultado.error));
  }
  return resultado.data;
}

/** Atalhos para as partes da requisição. */
export const validarCorpo = <S extends z.ZodType>(esquema: S, req: Request) =>
  validar(esquema, req.body, "Dados enviados");

export const validarParametros = <S extends z.ZodType>(esquema: S, req: Request) =>
  validar(esquema, req.params, "Parâmetros da URL");
