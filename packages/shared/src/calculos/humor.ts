/**
 * O "HUMOR" do mês: traduz os números do resumo em um estado amigável
 * que a interface pode mostrar com mascote, cores e mensagens divertidas.
 *
 * A lógica decide apenas o NÍVEL; textos e emojis ficam em um mapa separado
 * para que seja fácil trocar o tom (ou traduzir) sem mexer na regra.
 */
import type { ResumoMensal } from "./resumoMensal";

export type NivelHumor = "de_boa" | "atento" | "apertado" | "no_vermelho";

export interface Humor {
  nivel: NivelHumor;
  emoji: string;
  titulo: string;
  mensagem: string;
}

/** Textos de cada nível. */
const TEXTOS_HUMOR: Record<NivelHumor, Omit<Humor, "nivel">> = {
  de_boa: {
    emoji: "😎",
    titulo: "Tá de boa!",
    mensagem: "Contas sob controle e ainda sobra uma grana. Que tal turbinar uma meta?",
  },
  atento: {
    emoji: "🧐",
    titulo: "De olho!",
    mensagem: "Ainda sobra, mas é bom segurar os gastinhos até o fim do mês.",
  },
  apertado: {
    emoji: "😬",
    titulo: "Tá apertado...",
    mensagem: "A margem está curtinha. Bora priorizar só o essencial?",
  },
  no_vermelho: {
    emoji: "🚨",
    titulo: "Alerta vermelho!",
    mensagem: "Os gastos passaram das entradas. Vamos ver o que dá pra cortar?",
  },
};

/**
 * Limites (em % das entradas que ainda sobram) para mudar de nível.
 * Ex.: sobrando 20% ou mais das entradas => "de_boa".
 */
const LIMITE_DE_BOA = 0.2;
const LIMITE_ATENTO = 0.08;

/** Decide o nível de humor a partir do resumo do mês. */
export function calcularNivelHumor(resumo: ResumoMensal): NivelHumor {
  if (resumo.oQueSobra < 0) return "no_vermelho";

  // Sem entradas registradas não dá para calcular proporção
  if (resumo.entradas.total === 0) return resumo.oQueSobra > 0 ? "atento" : "apertado";

  const proporcaoQueSobra = resumo.oQueSobra / resumo.entradas.total;
  if (proporcaoQueSobra >= LIMITE_DE_BOA) return "de_boa";
  if (proporcaoQueSobra >= LIMITE_ATENTO) return "atento";
  return "apertado";
}

/** Retorna o humor completo (nível + textos) pronto para exibir. */
export function calcularHumor(resumo: ResumoMensal): Humor {
  const nivel = calcularNivelHumor(resumo);
  return { nivel, ...TEXTOS_HUMOR[nivel] };
}
