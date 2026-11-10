/**
 * Estado completo do usuário: carrega tudo de uma vez (o app precisa de
 * todos os dados para calcular resumo, humor, conquistas...) e "recomeçar do zero".
 */
import type { DadosUsuario } from "@finnapp/shared";
import type { ClienteBanco } from "../config/supabase";
import { apagarMeusDados, listarCheckins } from "../repositories/operacoes.repository";
import {
  cartoesRepository,
  contasFixasRepository,
  ganhosExtrasRepository,
  gastosDiariosRepository,
  itensDesejoRepository,
  pagamentosContasRepository,
  pagamentosFaturasRepository,
  parcelamentosRepository,
  rendasFixasRepository,
} from "../repositories/recursos.repository";

export async function carregarEstado(banco: ClienteBanco): Promise<DadosUsuario> {
  // Consultas independentes: em paralelo
  const [
    rendasFixas,
    ganhosExtras,
    contasFixas,
    pagamentosContas,
    cartoes,
    pagamentosFaturas,
    parcelamentos,
    gastosDiarios,
    itensDesejo,
    checkinsSemGasto,
  ] = await Promise.all([
    rendasFixasRepository.listar(banco),
    ganhosExtrasRepository.listar(banco),
    contasFixasRepository.listar(banco),
    pagamentosContasRepository.listar(banco),
    cartoesRepository.listar(banco),
    pagamentosFaturasRepository.listar(banco),
    parcelamentosRepository.listar(banco),
    gastosDiariosRepository.listar(banco),
    itensDesejoRepository.listar(banco),
    listarCheckins(banco),
  ]);

  return {
    rendasFixas,
    ganhosExtras,
    contasFixas,
    pagamentosContas,
    cartoes,
    pagamentosFaturas,
    parcelamentos,
    gastosDiarios,
    itensDesejo,
    checkinsSemGasto,
  };
}

export async function apagarTudo(banco: ClienteBanco): Promise<void> {
  await apagarMeusDados(banco);
}
