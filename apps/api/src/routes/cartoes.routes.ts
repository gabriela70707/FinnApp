/**
 * /api/cartoes — CRUD + pagamento da fatura.
 *   PUT    /:id/faturas/:competencia/pagamento  { pagoEm }  paga (valor calculado no servidor)
 *   DELETE /:id/faturas/:competencia/pagamento             desfaz o pagamento
 * `competencia` é o mês em que a fatura VENCE.
 */
import { desfazerPagamentoFatura, pagarFatura } from "../controllers/operacoes.controller";
import { cartoesController } from "../controllers/recursos.controller";
import { rotasCrud } from "./crud.routes";

export const cartoesRoutes = rotasCrud(cartoesController);
cartoesRoutes.put("/:id/faturas/:competencia/pagamento", pagarFatura);
cartoesRoutes.delete("/:id/faturas/:competencia/pagamento", desfazerPagamentoFatura);
