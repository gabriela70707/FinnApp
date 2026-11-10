/**
 * Pagamentos: contas fixas (valor informado pelo usuário) e faturas de
 * cartão (valor CALCULADO aqui, com as regras do @finnapp/shared).
 */
import {
  calcularFatura,
  parcelaEstaPaga,
  type Competencia,
  type DataISO,
  type PagamentoContaFixa,
  type PagamentoFatura,
} from "@finnapp/shared";
import type { ClienteBanco } from "../config/supabase";
import * as operacoes from "../repositories/operacoes.repository";
import { cartoesRepository } from "../repositories/recursos.repository";
import { ErroHttp } from "../utils/ErroHttp";

/* ------------------------------------------------------------------ */
/* Contas fixas                                                        */
/* ------------------------------------------------------------------ */

export function pagarConta(
  banco: ClienteBanco,
  contaFixaId: string,
  competencia: Competencia,
  dados: { valorPago: number; pagoEm: DataISO },
): Promise<PagamentoContaFixa> {
  return operacoes.salvarPagamentoConta(banco, { contaFixaId, competencia, ...dados });
}

export async function desfazerPagamentoConta(
  banco: ClienteBanco,
  contaFixaId: string,
  competencia: Competencia,
): Promise<void> {
  const havia = await operacoes.removerPagamentoConta(banco, contaFixaId, competencia);
  if (!havia) throw ErroHttp.naoEncontrado("Pagamento");
}

/* ------------------------------------------------------------------ */
/* Faturas de cartão                                                   */
/* ------------------------------------------------------------------ */

/**
 * Paga a fatura do cartão que vence em `competencia`.
 * O valor NÃO vem do cliente: é a soma das compras e parcelas da fatura,
 * calculada com a mesma função que o front usa para exibir.
 */
export async function pagarFatura(
  banco: ClienteBanco,
  cartaoId: string,
  competencia: Competencia,
  pagoEm: DataISO,
): Promise<PagamentoFatura> {
  const cartao = await cartoesRepository.buscar(banco, cartaoId); // 404 se não for do usuário
  const compras = await operacoes.comprasDoCartao(banco, cartaoId);
  const fatura = calcularFatura(cartao, { ...compras, pagamentosFaturas: [] }, competencia);

  if (fatura.total === 0) throw new ErroHttp(422, "Essa fatura está zerada: não há o que pagar.");

  // Só as parcelas ainda não pagas (para o "desfazer" desmarcar exatamente estas)
  const parcelasQuitadas = fatura.parcelas
    .filter((p) => {
      const parcelamento = compras.parcelamentos.find((x) => x.id === p.parcelamentoId);
      return parcelamento !== undefined && !parcelaEstaPaga(parcelamento, p.numeroParcela);
    })
    .map(({ parcelamentoId, numeroParcela }) => ({ parcelamentoId, numeroParcela }));

  return operacoes.pagarFatura(banco, {
    cartaoId,
    competencia,
    valorPago: fatura.total,
    pagoEm,
    parcelasQuitadas,
  });
}

export async function desfazerPagamentoFatura(
  banco: ClienteBanco,
  cartaoId: string,
  competencia: Competencia,
): Promise<void> {
  const havia = await operacoes.desfazerPagamentoFatura(banco, cartaoId, competencia);
  if (!havia) throw ErroHttp.naoEncontrado("Pagamento da fatura");
}
