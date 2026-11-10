/**
 * Configuração do Express: middlewares globais, rotas e tratamento de erros.
 * Separado do server.ts para poder ser usado em testes sem abrir porta.
 */
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { ambiente } from "./config/ambiente";
import { rotaNaoEncontrada, tratarErros } from "./middlewares/erros";
import { rotasApi } from "./routes";

export function criarApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(helmet()); // cabeçalhos de segurança
  app.use(
    cors({
      origin: ambiente.ORIGENS_PERMITIDAS, // só o front pode chamar pelo navegador
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
      allowedHeaders: ["Authorization", "Content-Type"],
      maxAge: 600,
    }),
  );
  app.use(express.json({ limit: "100kb" }));

  // Verificação de saúde (para o host saber que a API está de pé). Pública.
  app.get("/saude", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api", rotasApi);

  app.use(rotaNaoEncontrada);
  app.use(tratarErros);
  return app;
}
