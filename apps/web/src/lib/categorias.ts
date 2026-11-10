/**
 * Rótulos e emojis das categorias, usados na interface.
 */
import type { CategoriaContaFixa, CategoriaGasto } from "@finnapp/shared";

interface InfoCategoria {
  rotulo: string;
  emoji: string;
}

export const CATEGORIAS_GASTO: Record<CategoriaGasto, InfoCategoria> = {
  comida: { rotulo: "Comida", emoji: "🍔" },
  mercado: { rotulo: "Mercado", emoji: "🛒" },
  transporte: { rotulo: "Transporte", emoji: "🚌" },
  lazer: { rotulo: "Lazer", emoji: "🎮" },
  compras: { rotulo: "Compras", emoji: "🛍️" },
  saude: { rotulo: "Saúde", emoji: "💊" },
  outros: { rotulo: "Outros", emoji: "✨" },
};

export const CATEGORIAS_CONTA_FIXA: Record<CategoriaContaFixa, InfoCategoria> = {
  moradia: { rotulo: "Moradia", emoji: "🏠" },
  agua: { rotulo: "Água", emoji: "💧" },
  luz: { rotulo: "Luz", emoji: "💡" },
  internet: { rotulo: "Internet", emoji: "📶" },
  telefone: { rotulo: "Telefone", emoji: "📱" },
  assinatura: { rotulo: "Assinatura", emoji: "📺" },
  transporte: { rotulo: "Transporte", emoji: "🚗" },
  educacao: { rotulo: "Educação", emoji: "📚" },
  saude: { rotulo: "Saúde", emoji: "🩺" },
  outros: { rotulo: "Outros", emoji: "🧾" },
};

/** Lista [chave, info] pronta para gerar chips/selects. */
export const listaCategoriasGasto = Object.entries(CATEGORIAS_GASTO) as [
  CategoriaGasto,
  InfoCategoria,
][];

export const listaCategoriasContaFixa = Object.entries(CATEGORIAS_CONTA_FIXA) as [
  CategoriaContaFixa,
  InfoCategoria,
][];
