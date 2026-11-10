/**
 * /api/parcelamentos — CRUD + checkout de parcelas.
 *   PUT    /:id/parcelas-pagas/:numero   marca a parcela como paga
 *   DELETE /:id/parcelas-pagas/:numero   desmarca
 * (PUT/DELETE em vez de "alternar": repetir a chamada não muda o resultado.)
 */
import { desmarcarParcelaPaga, marcarParcelaPaga } from "../controllers/operacoes.controller";
import { parcelamentosController } from "../controllers/recursos.controller";
import { rotasCrud } from "./crud.routes";

export const parcelamentosRoutes = rotasCrud(parcelamentosController);
parcelamentosRoutes.put("/:id/parcelas-pagas/:numero", marcarParcelaPaga);
parcelamentosRoutes.delete("/:id/parcelas-pagas/:numero", desmarcarParcelaPaga);
