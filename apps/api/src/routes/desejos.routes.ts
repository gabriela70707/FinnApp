/**
 * /api/desejos — CRUD + cofrinho.
 *   POST /:id/cofrinho   { valor }   positivo guarda, negativo retira
 */
import { guardarNoCofrinho } from "../controllers/operacoes.controller";
import { itensDesejoController } from "../controllers/recursos.controller";
import { rotasCrud } from "./crud.routes";

export const desejosRoutes = rotasCrud(itensDesejoController);
desejosRoutes.post("/:id/cofrinho", guardarNoCofrinho);
