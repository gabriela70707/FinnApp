/**
 * Controllers CRUD de cada recurso (schemas do @finnapp/shared).
 */
import {
  cartaoAtualizar,
  cartaoCriar,
  contaFixaAtualizar,
  contaFixaCriar,
  ganhoExtraAtualizar,
  ganhoExtraCriar,
  gastoDiarioAtualizar,
  gastoDiarioCriar,
  itemDesejoAtualizar,
  itemDesejoCriar,
  parcelamentoAtualizar,
  parcelamentoCriar,
  rendaFixaAtualizar,
  rendaFixaCriar,
} from "@finnapp/shared";
import {
  cartoesRepository,
  contasFixasRepository,
  ganhosExtrasRepository,
  gastosDiariosRepository,
  itensDesejoRepository,
  parcelamentosRepository,
  rendasFixasRepository,
} from "../repositories/recursos.repository";
import { criarServicoCrud } from "../services/crud.service";
import { atualizarParcelamento } from "../services/parcelamentos.service";
import { criarControllerCrud } from "./crud.controller";

export const rendasFixasController = criarControllerCrud({
  servico: criarServicoCrud(rendasFixasRepository),
  esquemaCriar: rendaFixaCriar,
  esquemaAtualizar: rendaFixaAtualizar,
});

export const ganhosExtrasController = criarControllerCrud({
  servico: criarServicoCrud(ganhosExtrasRepository),
  esquemaCriar: ganhoExtraCriar,
  esquemaAtualizar: ganhoExtraAtualizar,
});

export const contasFixasController = criarControllerCrud({
  servico: criarServicoCrud(contasFixasRepository),
  esquemaCriar: contaFixaCriar,
  esquemaAtualizar: contaFixaAtualizar,
});

export const cartoesController = criarControllerCrud({
  servico: criarServicoCrud(cartoesRepository),
  esquemaCriar: cartaoCriar,
  esquemaAtualizar: cartaoAtualizar,
});

export const parcelamentosController = criarControllerCrud({
  // "atualizar" tem regra extra: parcelas pagas não podem passar do total
  servico: criarServicoCrud(parcelamentosRepository, { atualizar: atualizarParcelamento }),
  esquemaCriar: parcelamentoCriar,
  esquemaAtualizar: parcelamentoAtualizar,
});

export const gastosDiariosController = criarControllerCrud({
  servico: criarServicoCrud(gastosDiariosRepository),
  esquemaCriar: gastoDiarioCriar,
  esquemaAtualizar: gastoDiarioAtualizar,
});

export const itensDesejoController = criarControllerCrud({
  servico: criarServicoCrud(itensDesejoRepository),
  esquemaCriar: itemDesejoCriar,
  esquemaAtualizar: itemDesejoAtualizar,
});
