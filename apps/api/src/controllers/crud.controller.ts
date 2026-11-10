/**
 * Controller CRUD genérico (camada de apresentação): valida a entrada,
 * chama o service e devolve JSON com o status HTTP certo.
 */
import { esquemaId } from "@finnapp/shared";
import type { Request, Response } from "express";
import { z } from "zod";
import { contexto } from "../middlewares/autenticacao";
import { validarCorpo, validarParametros } from "../middlewares/validacao";
import type { ServicoCrud } from "../services/crud.service";

/** Parâmetro `:id` das rotas, sempre um UUID. */
export const parametrosComId = z.object({ id: esquemaId });

interface OpcoesControllerCrud<T> {
  servico: ServicoCrud<T>;
  esquemaCriar: z.ZodType;
  esquemaAtualizar: z.ZodType;
}

export function criarControllerCrud<T>({ servico, esquemaCriar, esquemaAtualizar }: OpcoesControllerCrud<T>) {
  return {
    async listar(_req: Request, res: Response) {
      res.json(await servico.listar(contexto(res).banco));
    },

    async criar(req: Request, res: Response) {
      const dados = validarCorpo(esquemaCriar, req) as object;
      res.status(201).json(await servico.criar(contexto(res).banco, dados));
    },

    async atualizar(req: Request, res: Response) {
      const { id } = validarParametros(parametrosComId, req);
      const mudancas = validarCorpo(esquemaAtualizar, req) as object;
      res.json(await servico.atualizar(contexto(res).banco, id, mudancas));
    },

    async remover(req: Request, res: Response) {
      const { id } = validarParametros(parametrosComId, req);
      await servico.remover(contexto(res).banco, id);
      res.status(204).end();
    },
  };
}

export type ControllerCrud = ReturnType<typeof criarControllerCrud>;
