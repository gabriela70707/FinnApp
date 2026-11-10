/**
 * Regras da aba de PLANEJAMENTO DE COMPRAS (lista de desejos).
 */
import type { Centavos } from "../tipos/comum";
import type { ItemDesejo, Prioridade } from "../tipos/metas";

export interface ProgressoMeta {
  percentual: number; // 0 a 100
  faltaJuntar: Centavos;
  conquistado: boolean; // já juntou tudo
  /**
   * Estimativa de quantos meses faltam guardando `economiaMensal`.
   * `null` quando não dá para estimar (economia zero ou negativa).
   */
  mesesEstimados: number | null;
}

/**
 * Calcula o progresso de um item da lista de desejos.
 * @param economiaMensal Quanto o usuário pretende separar por mês para este item.
 */
export function calcularProgressoMeta(item: ItemDesejo, economiaMensal: Centavos): ProgressoMeta {
  const faltaJuntar = Math.max(0, item.valorAlvo - item.valorGuardado);
  const percentual =
    item.valorAlvo > 0 ? Math.min(100, Math.round((item.valorGuardado / item.valorAlvo) * 100)) : 100;

  let mesesEstimados: number | null = null;
  if (faltaJuntar === 0) mesesEstimados = 0;
  else if (economiaMensal > 0) mesesEstimados = Math.ceil(faltaJuntar / economiaMensal);

  return { percentual, faltaJuntar, conquistado: faltaJuntar === 0, mesesEstimados };
}

/** Peso de cada prioridade na ordenação (maior = aparece primeiro). */
const PESO_PRIORIDADE: Record<Prioridade, number> = { alta: 3, media: 2, baixa: 1 };

/**
 * Ordena a lista de desejos: primeiro por prioridade,
 * depois pelo que está mais perto de ser conquistado.
 */
export function ordenarListaDesejos(itens: readonly ItemDesejo[]): ItemDesejo[] {
  const percentual = (i: ItemDesejo) => (i.valorAlvo > 0 ? i.valorGuardado / i.valorAlvo : 1);

  return [...itens].sort(
    (a, b) =>
      PESO_PRIORIDADE[b.prioridade] - PESO_PRIORIDADE[a.prioridade] ||
      percentual(b) - percentual(a),
  );
}
