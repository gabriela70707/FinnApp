/**
 * Regras dos parcelados que dependem do registro já salvo
 * (o schema Zod sozinho não conhece o total atual de parcelas).
 */
import type { Parcelamento } from "@finnapp/shared";
import type { ClienteBanco } from "../config/supabase";
import { marcarParcela as marcarParcelaNoBanco } from "../repositories/operacoes.repository";
import { parcelamentosRepository } from "../repositories/recursos.repository";
import { ErroHttp } from "../utils/ErroHttp";

/** Atualiza garantindo que nenhuma parcela paga passe do total de parcelas. */
export async function atualizarParcelamento(
  banco: ClienteBanco,
  id: string,
  mudancas: Partial<Omit<Parcelamento, "id">> & { cartaoId?: string | null },
): Promise<Parcelamento> {
  if (mudancas.totalParcelas !== undefined || mudancas.parcelasPagas !== undefined) {
    const atual = await parcelamentosRepository.buscar(banco, id);
    const total = mudancas.totalParcelas ?? atual.totalParcelas;
    const pagas = mudancas.parcelasPagas ?? atual.parcelasPagas;
    if (pagas.some((n) => n > total)) {
      throw new ErroHttp(422, `Há parcela paga acima do total (${total}).`);
    }
  }
  return parcelamentosRepository.atualizar(banco, id, mudancas);
}

/** Marca/desmarca uma parcela de forma atômica. */
export async function marcarParcela(
  banco: ClienteBanco,
  id: string,
  numeroParcela: number,
  paga: boolean,
): Promise<Parcelamento> {
  const atualizado = await marcarParcelaNoBanco(banco, id, numeroParcela, paga);
  if (atualizado) return atualizado;

  // Nada mudou: descobre se o parcelado não existe (404) ou se o número é inválido (422)
  const parcelamento = await parcelamentosRepository.buscar(banco, id);
  throw new ErroHttp(422, `Parcela ${numeroParcela} não existe (total: ${parcelamento.totalParcelas}).`);
}
