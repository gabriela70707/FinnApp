/**
 * /api/contas-fixas — CRUD + pagamento do mês.
 *   PUT    /:id/pagamentos/:competencia   { valorPago, pagoEm }  marca como paga (ou corrige o valor)
 *   DELETE /:id/pagamentos/:competencia                          desfaz o pagamento
 */
import { desfazerPagamentoConta, pagarConta } from "../controllers/operacoes.controller";
import { contasFixasController } from "../controllers/recursos.controller";
import { rotasCrud } from "./crud.routes";

export const contasFixasRoutes = rotasCrud(contasFixasController);
contasFixasRoutes.put("/:id/pagamentos/:competencia", pagarConta);
contasFixasRoutes.delete("/:id/pagamentos/:competencia", desfazerPagamentoConta);
