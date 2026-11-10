/**
 * Banco de mensagens divertidas. Separado da lógica para facilitar
 * mudar o tom, adicionar variações ou traduzir no futuro.
 */

/** Escolhe uma mensagem aleatória da lista (usar só em eventos, nunca no render). */
export function sortear(lista: readonly string[]): string {
  return lista[Math.floor(Math.random() * lista.length)];
}

export const MENSAGENS = {
  gastoTranquilo: [
    "Anotado! Tá dentro do orçamento de hoje 👌",
    "Registrado! Seu eu do futuro agradece.",
    "Gasto consciente detectado ✅",
  ],
  gastoNoLimite: [
    "Anotado... mas o orçamento de hoje acabou, hein?",
    "Opa, chegou no limite do dia. Segura a onda!",
  ],
  gastoEstourou: [
    "Eita! Esse passou do orçamento de hoje 😅",
    "Orçamento do dia estourado. Amanhã a gente compensa!",
  ],
  ganhoExtra: [
    "Corre bem-sucedido! 💪",
    "Dinheirinho extra na conta, é isso!",
    "Bico registrado. Empreendedor(a) demais!",
  ],
  contaPaga: [
    "Conta paga, menos uma preocupação!",
    "Boleto derrotado ✔️",
    "Pagou em dia? Respeito.",
    "Slk sempre acreditei.",
  ],
  checkin: [
    "Dia sem gastos? Lenda!",
    "Zero gastos hoje. O Pila tá orgulhoso.",
  ],
} as const;
