/**
 * Todas as rotas da API, montadas sob /api e protegidas por login.
 *
 *   GET    /api/estado              tudo do usuário (carregamento inicial do app)
 *   DELETE /api/estado              "recomeçar do zero"
 *   /api/rendas-fixas, /api/ganhos-extras, /api/gastos           CRUD
 *   /api/contas-fixas, /api/cartoes, /api/parcelamentos, /api/desejos   CRUD + extras
 *   PUT|DELETE /api/checkins/:data  check-in "não gastei nada"
 */
import { Router } from "express";
import {
  apagarEstado,
  desmarcarCheckin,
  marcarCheckin,
  obterEstado,
} from "../controllers/operacoes.controller";
import {
  gastosDiariosController,
  ganhosExtrasController,
  rendasFixasController,
} from "../controllers/recursos.controller";
import { exigirAutenticacao } from "../middlewares/autenticacao";
import { cartoesRoutes } from "./cartoes.routes";
import { contasFixasRoutes } from "./contasFixas.routes";
import { rotasCrud } from "./crud.routes";
import { desejosRoutes } from "./desejos.routes";
import { parcelamentosRoutes } from "./parcelamentos.routes";

export const rotasApi = Router();

// Tudo abaixo exige login
rotasApi.use(exigirAutenticacao);

rotasApi.get("/estado", obterEstado);
rotasApi.delete("/estado", apagarEstado);

rotasApi.use("/rendas-fixas", rotasCrud(rendasFixasController));
rotasApi.use("/ganhos-extras", rotasCrud(ganhosExtrasController));
rotasApi.use("/gastos", rotasCrud(gastosDiariosController));
rotasApi.use("/contas-fixas", contasFixasRoutes);
rotasApi.use("/cartoes", cartoesRoutes);
rotasApi.use("/parcelamentos", parcelamentosRoutes);
rotasApi.use("/desejos", desejosRoutes);

rotasApi.put("/checkins/:data", marcarCheckin);
rotasApi.delete("/checkins/:data", desmarcarCheckin);
