/**
 * Porta de entrada da API em produção: entrega /api/* ao Express de apps/api.
 *
 * Assim um único deploy gratuito serve site e API, sem CORS entre eles.
 * Fica em `pages/` porque só o Pages Router fornece os objetos req/res do Node
 * que o Express espera.
 */
import { criarApp } from "api/app";

export const config = {
  // O corpo é lido pelo express.json(); a resposta é responsabilidade do Express
  api: { bodyParser: false, externalResolver: true },
};

export default criarApp();
