/**
 * Monta as 4 rotas CRUD padrão de um recurso:
 *   GET /        lista
 *   POST /       cria
 *   PATCH /:id   atualiza parcialmente
 *   DELETE /:id  remove
 * Rotas extras do recurso podem ser penduradas no Router retornado.
 */
import { Router } from "express";
import type { ControllerCrud } from "../controllers/crud.controller";

export function rotasCrud(controller: ControllerCrud): Router {
  const rotas = Router();
  rotas.get("/", controller.listar);
  rotas.post("/", controller.criar);
  rotas.patch("/:id", controller.atualizar);
  rotas.delete("/:id", controller.remover);
  return rotas;
}
