/**
 * Controllers das operações que não são CRUD: estado completo,
 * pagamentos, parcelas, cofrinho e check-ins.
 */
import {
  esquemaCompetencia,
  esquemaData,
  esquemaId,
  guardarNoDesejo as esquemaGuardar,
  pagamentoContaCriar,
  pagamentoFaturaCriar,
} from "@finnapp/shared";
import type { Request, Response } from "express";
import { z } from "zod";
import { contexto } from "../middlewares/autenticacao";
import { validarCorpo, validarParametros } from "../middlewares/validacao";
import { fazerCheckin, desfazerCheckin } from "../services/checkins.service";
import { guardarNoDesejo } from "../services/desejos.service";
import { apagarTudo, carregarEstado } from "../services/estado.service";
import { marcarParcela } from "../services/parcelamentos.service";
import * as pagamentos from "../services/pagamentos.service";

/* Parâmetros de URL */
const idEMes = z.object({ id: esquemaId, competencia: esquemaCompetencia });
const idENumero = z.object({ id: esquemaId, numero: z.coerce.number().int().min(1).max(72) });
const idApenas = z.object({ id: esquemaId });
const dataApenas = z.object({ data: esquemaData });

/* ---------------- Estado ---------------- */

export async function obterEstado(_req: Request, res: Response) {
  res.json(await carregarEstado(contexto(res).banco));
}

export async function apagarEstado(_req: Request, res: Response) {
  await apagarTudo(contexto(res).banco);
  res.status(204).end();
}

/* ---------------- Contas fixas ---------------- */

export async function pagarConta(req: Request, res: Response) {
  const { id, competencia } = validarParametros(idEMes, req);
  const dados = validarCorpo(pagamentoContaCriar, req);
  res.json(await pagamentos.pagarConta(contexto(res).banco, id, competencia, dados));
}

export async function desfazerPagamentoConta(req: Request, res: Response) {
  const { id, competencia } = validarParametros(idEMes, req);
  await pagamentos.desfazerPagamentoConta(contexto(res).banco, id, competencia);
  res.status(204).end();
}

/* ---------------- Faturas ---------------- */

export async function pagarFatura(req: Request, res: Response) {
  const { id, competencia } = validarParametros(idEMes, req);
  const { pagoEm } = validarCorpo(pagamentoFaturaCriar, req);
  res.json(await pagamentos.pagarFatura(contexto(res).banco, id, competencia, pagoEm));
}

export async function desfazerPagamentoFatura(req: Request, res: Response) {
  const { id, competencia } = validarParametros(idEMes, req);
  await pagamentos.desfazerPagamentoFatura(contexto(res).banco, id, competencia);
  res.status(204).end();
}

/* ---------------- Parcelas ---------------- */

export async function marcarParcelaPaga(req: Request, res: Response) {
  const { id, numero } = validarParametros(idENumero, req);
  res.json(await marcarParcela(contexto(res).banco, id, numero, true));
}

export async function desmarcarParcelaPaga(req: Request, res: Response) {
  const { id, numero } = validarParametros(idENumero, req);
  res.json(await marcarParcela(contexto(res).banco, id, numero, false));
}

/* ---------------- Cofrinho ---------------- */

export async function guardarNoCofrinho(req: Request, res: Response) {
  const { id } = validarParametros(idApenas, req);
  const { valor } = validarCorpo(esquemaGuardar, req);
  res.json(await guardarNoDesejo(contexto(res).banco, id, valor));
}

/* ---------------- Check-ins ---------------- */

export async function marcarCheckin(req: Request, res: Response) {
  const { data } = validarParametros(dataApenas, req);
  await fazerCheckin(contexto(res).banco, data);
  res.status(204).end();
}

export async function desmarcarCheckin(req: Request, res: Response) {
  const { data } = validarParametros(dataApenas, req);
  await desfazerCheckin(contexto(res).banco, data);
  res.status(204).end();
}
