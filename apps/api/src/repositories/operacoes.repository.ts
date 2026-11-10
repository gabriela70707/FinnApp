/**
 * Operações que não são CRUD simples: pagamentos, parcelas, cofrinho,
 * check-ins e "apagar tudo". As que mexem em várias linhas chamam as
 * funções atômicas do banco (supabase/migrations/*_funcoes_atomicas.sql).
 */
import type {
  Competencia,
  DataISO,
  GastoDiario,
  ItemDesejo,
  PagamentoContaFixa,
  PagamentoFatura,
  Parcelamento,
} from "@finnapp/shared";
import type { ClienteBanco } from "../config/supabase";
import { paraDominio } from "../utils/conversaoChaves";
import { ErroHttp } from "../utils/ErroHttp";
import { lancarErroBanco } from "./erroBanco";

const SEM_USUARIO = ["user_id"];
const SEM_USUARIO_E_CRIACAO = ["user_id", "criado_em"];

/* ------------------------------------------------------------------ */
/* Contas fixas                                                        */
/* ------------------------------------------------------------------ */

/** Grava o pagamento de uma conta num mês (substitui se já existir). */
export async function salvarPagamentoConta(
  banco: ClienteBanco,
  dados: { contaFixaId: string; competencia: Competencia; valorPago: number; pagoEm: DataISO },
): Promise<PagamentoContaFixa> {
  const { data, error } = await banco
    .from("pagamentos_contas")
    .upsert(
      {
        conta_fixa_id: dados.contaFixaId,
        competencia: dados.competencia,
        valor_pago: dados.valorPago,
        pago_em: dados.pagoEm,
      },
      { onConflict: "conta_fixa_id,competencia" },
    )
    .select("*")
    .single();
  if (error) {
    // FK inválida aqui significa conta inexistente (ou de outro usuário)
    if (error.code === "23503") throw ErroHttp.naoEncontrado("Conta fixa");
    lancarErroBanco(error);
  }
  return paraDominio(data, SEM_USUARIO);
}

/** Remove o pagamento de uma conta num mês. Retorna false se não havia. */
export async function removerPagamentoConta(
  banco: ClienteBanco,
  contaFixaId: string,
  competencia: Competencia,
): Promise<boolean> {
  const { data, error } = await banco
    .from("pagamentos_contas")
    .delete()
    .eq("conta_fixa_id", contaFixaId)
    .eq("competencia", competencia)
    .select("id");
  if (error) lancarErroBanco(error);
  return data.length > 0;
}

/* ------------------------------------------------------------------ */
/* Cartões e faturas                                                   */
/* ------------------------------------------------------------------ */

/** Compras à vista e parcelados de um cartão (para montar a fatura). */
export async function comprasDoCartao(
  banco: ClienteBanco,
  cartaoId: string,
): Promise<{ gastosDiarios: GastoDiario[]; parcelamentos: Parcelamento[] }> {
  const [gastos, parcelados] = await Promise.all([
    banco.from("gastos_diarios").select("*").eq("cartao_id", cartaoId),
    banco.from("parcelamentos").select("*").eq("cartao_id", cartaoId),
  ]);
  if (gastos.error) lancarErroBanco(gastos.error);
  if (parcelados.error) lancarErroBanco(parcelados.error);
  return {
    gastosDiarios: gastos.data.map((l) => paraDominio<GastoDiario>(l, SEM_USUARIO_E_CRIACAO)),
    parcelamentos: parcelados.data.map((l) => paraDominio<Parcelamento>(l, SEM_USUARIO_E_CRIACAO)),
  };
}

/** Grava o pagamento da fatura e marca as parcelas, numa transação só. */
export async function pagarFatura(
  banco: ClienteBanco,
  dados: Omit<PagamentoFatura, "id">,
): Promise<PagamentoFatura> {
  const { data, error } = await banco
    .rpc("pagar_fatura", {
      p_cartao_id: dados.cartaoId,
      p_competencia: dados.competencia,
      p_valor_pago: dados.valorPago,
      p_pago_em: dados.pagoEm,
      p_parcelas: dados.parcelasQuitadas,
    })
    .single();
  if (error) lancarErroBanco(error);
  return paraDominio(data as Record<string, unknown>, SEM_USUARIO);
}

/** Desfaz o pagamento da fatura (desmarcando só as parcelas que ele marcou). */
export async function desfazerPagamentoFatura(
  banco: ClienteBanco,
  cartaoId: string,
  competencia: Competencia,
): Promise<boolean> {
  const { data, error } = await banco.rpc("desfazer_pagamento_fatura", {
    p_cartao_id: cartaoId,
    p_competencia: competencia,
  });
  if (error) lancarErroBanco(error);
  return data === true;
}

/* ------------------------------------------------------------------ */
/* Parcelas e cofrinho                                                 */
/* ------------------------------------------------------------------ */

/** Marca/desmarca uma parcela. Retorna null se o parcelado não existe ou o número é inválido. */
export async function marcarParcela(
  banco: ClienteBanco,
  parcelamentoId: string,
  numeroParcela: number,
  paga: boolean,
): Promise<Parcelamento | null> {
  const { data, error } = await banco
    .rpc("marcar_parcela", { p_parcelamento_id: parcelamentoId, p_numero: numeroParcela, p_paga: paga })
    .maybeSingle();
  if (error) lancarErroBanco(error);
  return data ? paraDominio(data as Record<string, unknown>, SEM_USUARIO_E_CRIACAO) : null;
}

/** Soma (ou subtrai) no cofrinho de forma atômica. Retorna null se o item não existe. */
export async function guardarNoDesejo(
  banco: ClienteBanco,
  itemId: string,
  valor: number,
): Promise<ItemDesejo | null> {
  const { data, error } = await banco
    .rpc("guardar_no_desejo", { p_item_id: itemId, p_valor: valor })
    .maybeSingle();
  if (error) lancarErroBanco(error);
  return data ? paraDominio(data as Record<string, unknown>, SEM_USUARIO) : null;
}

/* ------------------------------------------------------------------ */
/* Check-ins "não gastei nada"                                         */
/* ------------------------------------------------------------------ */

export async function listarCheckins(banco: ClienteBanco): Promise<DataISO[]> {
  const { data, error } = await banco.from("checkins_sem_gasto").select("data").order("data");
  if (error) lancarErroBanco(error);
  return data.map((linha) => linha.data as DataISO);
}

export async function marcarCheckin(banco: ClienteBanco, data: DataISO): Promise<void> {
  // ignoreDuplicates: marcar duas vezes o mesmo dia não é erro
  const { error } = await banco
    .from("checkins_sem_gasto")
    .upsert({ data }, { onConflict: "user_id,data", ignoreDuplicates: true });
  if (error) lancarErroBanco(error);
}

export async function desmarcarCheckin(banco: ClienteBanco, data: DataISO): Promise<void> {
  const { error } = await banco.from("checkins_sem_gasto").delete().eq("data", data);
  if (error) lancarErroBanco(error);
}

/* ------------------------------------------------------------------ */
/* Conta inteira                                                       */
/* ------------------------------------------------------------------ */

/** "Recomeçar do zero": apaga todos os dados do usuário logado. */
export async function apagarMeusDados(banco: ClienteBanco): Promise<void> {
  const { error } = await banco.rpc("apagar_meus_dados");
  if (error) lancarErroBanco(error);
}
