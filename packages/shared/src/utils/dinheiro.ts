/**
 * Utilitários para lidar com dinheiro em centavos.
 */
import type { Centavos } from "../tipos/comum";

const formatadorBRL = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/** Converte reais (ex.: 12.34) para centavos (1234), arredondando corretamente. */
export function reaisParaCentavos(reais: number): Centavos {
  return Math.round(reais * 100);
}

/** Converte centavos (1234) para reais (12.34). Use apenas para exibição/inputs. */
export function centavosParaReais(centavos: Centavos): number {
  return centavos / 100;
}

/** Formata centavos como moeda brasileira. Ex.: 1234 => "R$ 12,34". */
export function formatarMoeda(centavos: Centavos): string {
  return formatadorBRL.format(centavosParaReais(centavos));
}

/** Só pontos de milhar, sem decimais: "1.200", "1.234.567". */
const PADRAO_MILHAR = /^[1-9]\d{0,2}(\.\d{3})+$/;

/**
 * Converte o texto digitado pelo usuário em centavos.
 * Aceita formatos como "12", "12,5", "1.200", "1.234,56", "R$ 1.234,56" e "1234.56".
 * Retorna `null` quando o texto não representa um valor válido.
 */
export function converterTextoParaCentavos(texto: string): Centavos | null {
  const limpo = texto.replace(/[^\d.,]/g, "");
  if (limpo === "") return null;

  // Padrão brasileiro: ponto = milhar, vírgula = decimal
  const pontoEhMilhar = limpo.includes(",") || PADRAO_MILHAR.test(limpo);
  const normalizado = pontoEhMilhar
    ? limpo.replace(/\./g, "").replace(",", ".")
    : limpo;

  const reais = Number(normalizado);
  return Number.isFinite(reais) ? reaisParaCentavos(reais) : null;
}

/** Soma uma lista de itens a partir de um seletor de valor. */
export function somar<T>(itens: readonly T[], seletor: (item: T) => Centavos): Centavos {
  return itens.reduce((total, item) => total + seletor(item), 0);
}
