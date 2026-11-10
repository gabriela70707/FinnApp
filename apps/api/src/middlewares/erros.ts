/**
 * Tratamento de erros centralizado (último middleware do app).
 * O Express 5 já encaminha para cá os erros de handlers assíncronos.
 */
import type { NextFunction, Request, Response } from "express";
import { ErroHttp } from "../utils/ErroHttp";

/** Rota não encontrada. */
export function rotaNaoEncontrada(req: Request, _res: Response, next: NextFunction) {
  next(new ErroHttp(404, `Rota ${req.method} ${req.path} não existe.`));
}

export function tratarErros(erro: unknown, req: Request, res: Response, _next: NextFunction) {
  // JSON malformado no corpo (gerado pelo express.json)
  if (erro instanceof SyntaxError && "body" in erro) {
    res.status(400).json({ erro: "JSON inválido no corpo da requisição." });
    return;
  }

  if (erro instanceof ErroHttp) {
    res.status(erro.status).json({ erro: erro.message, detalhes: erro.detalhes });
    return;
  }

  // Erro inesperado: detalhe só no log; cliente recebe mensagem genérica
  console.error(`[${req.method} ${req.originalUrl}]`, erro);
  res.status(500).json({ erro: "Algo deu errado do nosso lado. Tenta de novo daqui a pouco." });
}
