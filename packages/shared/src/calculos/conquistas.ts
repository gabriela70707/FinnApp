/**
 * CONQUISTAS (badges) desbloqueadas pelo usuário.
 *
 * Cada conquista é descrita de forma declarativa: um texto e uma regra
 * (`desbloqueada`). Para criar uma nova, basta adicionar um item à lista.
 */
import type { ItemDesejo } from "../tipos/metas";
import { calcularProgressoParcelamento } from "./parcelamentos";
import { MARCOS_SEQUENCIA } from "./sequencia";
import type { DadosFinanceiros, ResumoMensal } from "./resumoMensal";

/** Tudo que as regras de conquista podem consultar. */
export interface ContextoConquistas {
  dados: DadosFinanceiros;
  itensDesejo: ItemDesejo[];
  resumoAtual: ResumoMensal;
  sequenciaAtual: number;
  /** Recorde de dias seguidos (troféus de sequência usam o recorde, não a atual). */
  maiorSequencia: number;
}

export interface DefinicaoConquista {
  id: string;
  emoji: string;
  titulo: string;
  descricao: string;
  desbloqueada: (ctx: ContextoConquistas) => boolean;
}

/** Texto e emoji de cada marco de sequência (ver MARCOS_SEQUENCIA). */
const TEXTOS_SEQUENCIA: Record<(typeof MARCOS_SEQUENCIA)[number], { emoji: string; titulo: string }> = {
  3: { emoji: "🕯️", titulo: "Faísca acesa" },
  7: { emoji: "🔥", titulo: "Semana em chamas" },
  14: { emoji: "☄️", titulo: "Duas semanas on fire" },
  30: { emoji: "🌋", titulo: "Mês inteirinho" },
  60: { emoji: "🐉", titulo: "Dragão da grana" },
  100: { emoji: "💯", titulo: "Centenário" },
};

/**
 * Gera um troféu para cada marco de sequência.
 * Os ids seguem o padrão "sequencia_N" (mantém compatível o "sequencia_7" antigo).
 */
function conquistasDeSequencia(): DefinicaoConquista[] {
  return MARCOS_SEQUENCIA.map((dias) => ({
    id: `sequencia_${dias}`,
    ...TEXTOS_SEQUENCIA[dias],
    descricao: `${dias} dias seguidos cuidando da grana.`,
    desbloqueada: ({ maiorSequencia }) => maiorSequencia >= dias,
  }));
}

export const CONQUISTAS: readonly DefinicaoConquista[] = [
  {
    id: "primeiro_passo",
    emoji: "👣",
    titulo: "Primeiro passo",
    descricao: "Cadastrou sua renda fixa.",
    desbloqueada: ({ dados }) => dados.rendasFixas.length > 0,
  },
  {
    id: "corre_extra",
    emoji: "🛵",
    titulo: "Corre extra",
    descricao: "Registrou o primeiro bico.",
    desbloqueada: ({ dados }) => dados.ganhosExtras.length > 0,
  },
  {
    id: "organizado",
    emoji: "🗂️",
    titulo: "Organizadão",
    descricao: "Cadastrou 3 ou mais contas fixas.",
    desbloqueada: ({ dados }) => dados.contasFixas.length >= 3,
  },
  {
    id: "anotador",
    emoji: "📝",
    titulo: "Anotador oficial",
    descricao: "Registrou 10 gastos diários.",
    desbloqueada: ({ dados }) => dados.gastosDiarios.length >= 10,
  },
  ...conquistasDeSequencia(),
  {
    id: "chefao_derrotado",
    emoji: "⚔️",
    titulo: "Chefão derrotado",
    descricao: "Quitou um parcelamento inteirinho.",
    desbloqueada: ({ dados }) =>
      dados.parcelamentos.some((p) => calcularProgressoParcelamento(p).quitado),
  },
  {
    id: "mes_no_azul",
    emoji: "💙",
    titulo: "Mês no azul",
    descricao: "Pagou todos os compromissos do mês e ainda sobrou.",
    desbloqueada: ({ resumoAtual }) =>
      resumoAtual.compromissos.itens.length > 0 &&
      resumoAtual.oQueFalta.itens.length === 0 &&
      resumoAtual.oQueSobra > 0,
  },
  {
    id: "sonhador",
    emoji: "💭",
    titulo: "Sonhador",
    descricao: "Colocou 3 itens na lista de desejos.",
    desbloqueada: ({ itensDesejo }) => itensDesejo.length >= 3,
  },
  {
    id: "meta_batida",
    emoji: "🏆",
    titulo: "Meta batida",
    descricao: "Juntou o valor total de um desejo.",
    desbloqueada: ({ itensDesejo }) =>
      itensDesejo.some((i) => i.valorGuardado >= i.valorAlvo && i.valorAlvo > 0),
  },
];

export interface ConquistaAvaliada extends Omit<DefinicaoConquista, "desbloqueada"> {
  desbloqueada: boolean;
}

/** Avalia todas as conquistas e diz quais estão desbloqueadas. */
export function avaliarConquistas(ctx: ContextoConquistas): ConquistaAvaliada[] {
  return CONQUISTAS.map(({ desbloqueada, ...info }) => ({
    ...info,
    desbloqueada: desbloqueada(ctx),
  }));
}
