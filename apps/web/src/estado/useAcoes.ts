"use client";

/**
 * Casos de uso do app: cada função representa uma ação do usuário.
 * Aqui juntamos três coisas: gerar os dados, despachar a ação para o
 * estado e dar o feedback divertido (aviso ou confete).
 *
 * Os componentes de tela só chamam estas funções — não precisam saber
 * como o estado é guardado nem quais mensagens mostrar.
 */
import {
  calcularFatura,
  calcularProgressoParcelamento,
  formatarMoeda,
  parcelaEstaPaga,
  type CartaoCredito,
  type Centavos,
  type ContaFixa,
  type GanhoExtra,
  type GastoDiario,
  type ItemDesejo,
  type Parcelamento,
  type RendaFixa,
} from "@finnapp/shared";
import { useCelebracao } from "@/components/modules/celebracao/CelebracaoProvider";
import { gerarDadosExemplo } from "@/lib/dadosExemplo";
import { gerarId } from "@/lib/datas";
import { MENSAGENS, sortear } from "@/lib/mensagens";
import { useFinancas } from "./FinancasProvider";
import type { Colecao } from "./tipos";

/** Dados de um novo registro: tudo menos o id (gerado aqui). */
type Novo<T> = Omit<T, "id">;

export function useAcoes() {
  const { estado, despachar, hoje, competencia, orcamentoHoje } = useFinancas();
  const { avisar, celebrar } = useCelebracao();

  return {
    /* ---------------- Entradas ---------------- */

    adicionarRendaFixa(dados: Novo<RendaFixa>) {
      despachar({ tipo: "adicionar", colecao: "rendasFixas", item: { ...dados, id: gerarId() } });
      avisar(`Renda de ${formatarMoeda(dados.valor)} cadastrada!`, "💼", "sucesso");
    },

    adicionarGanhoExtra(dados: Novo<GanhoExtra>) {
      despachar({ tipo: "adicionar", colecao: "ganhosExtras", item: { ...dados, id: gerarId() } });
      avisar(sortear(MENSAGENS.ganhoExtra), dados.emoji ?? "🤑", "sucesso");
    },

    /* ---------------- Contas fixas ---------------- */

    adicionarContaFixa(dados: Novo<ContaFixa>) {
      despachar({ tipo: "adicionar", colecao: "contasFixas", item: { ...dados, id: gerarId() } });
      avisar(`"${dados.nome}" entrou na lista de contas fixas.`, "🧾", "sucesso");
    },

    pagarConta(conta: ContaFixa, valorPago: Centavos) {
      despachar({
        tipo: "pagarConta",
        pagamento: { id: gerarId(), contaFixaId: conta.id, competencia, valorPago, pagoEm: hoje },
      });
      avisar(sortear(MENSAGENS.contaPaga), "✅", "sucesso");
    },

    desfazerPagamentoConta(conta: ContaFixa) {
      despachar({ tipo: "desfazerPagamentoConta", contaFixaId: conta.id, competencia });
      avisar(`Pagamento de "${conta.nome}" desfeito.`, "↩️");
    },

    /* ---------------- Cartões de crédito ---------------- */

    adicionarCartao(dados: Novo<CartaoCredito>) {
      despachar({ tipo: "adicionar", colecao: "cartoes", item: { ...dados, id: gerarId() } });
      avisar(`${dados.nome} na carteira! Agora é só escolher ele nas compras.`, "💳", "sucesso");
    },

    /** Paga a fatura do mês selecionado (e, junto, as parcelas do cartão daquele mês). */
    pagarFatura(cartao: CartaoCredito) {
      const fatura = calcularFatura(cartao, estado, competencia);
      // Guarda só as parcelas que ainda não estavam pagas (para o "desfazer" ser exato)
      const parcelasQuitadas = fatura.parcelas
        .filter((p) => {
          const parcelamento = estado.parcelamentos.find((x) => x.id === p.parcelamentoId);
          return parcelamento && !parcelaEstaPaga(parcelamento, p.numeroParcela);
        })
        .map(({ parcelamentoId, numeroParcela }) => ({ parcelamentoId, numeroParcela }));

      despachar({
        tipo: "pagarFatura",
        pagamento: {
          id: gerarId(),
          cartaoId: cartao.id,
          competencia,
          valorPago: fatura.total,
          pagoEm: hoje,
          parcelasQuitadas,
        },
      });

      const qtd = parcelasQuitadas.length;
      if (qtd > 0) {
        celebrar(
          `Fatura paga! E ${qtd === 1 ? "1 chefão levou" : `${qtd} chefões levaram`} um golpe junto.`,
          "💳",
        );
      } else {
        avisar(`Fatura do ${cartao.nome} paga!`, "💳", "sucesso");
      }
    },

    desfazerPagamentoFatura(cartao: CartaoCredito) {
      despachar({ tipo: "desfazerPagamentoFatura", cartaoId: cartao.id, competencia });
      avisar(`Pagamento da fatura do ${cartao.nome} desfeito.`, "↩️");
    },

    /* ---------------- Parcelamentos ---------------- */

    adicionarParcelamento(dados: Novo<Parcelamento>) {
      despachar({ tipo: "adicionar", colecao: "parcelamentos", item: { ...dados, id: gerarId() } });
      avisar(`Um chefão apareceu: ${dados.descricao}! Bora derrotar?`, "👾");
    },

    alternarParcela(parcelamento: Parcelamento, numeroParcela: number) {
      const vaiPagar = !parcelaEstaPaga(parcelamento, numeroParcela);
      despachar({ tipo: "alternarParcela", parcelamentoId: parcelamento.id, numeroParcela });

      if (!vaiPagar) {
        avisar(`Parcela ${numeroParcela} desmarcada.`, "↩️");
        return;
      }

      // Calcula o progresso "depois" do clique para dar o feedback certo
      const depois = calcularProgressoParcelamento({
        ...parcelamento,
        parcelasPagas: [...parcelamento.parcelasPagas, numeroParcela],
      });

      if (depois.quitado) {
        celebrar(`${parcelamento.descricao} QUITADO! Chefão derrotado!`, "⚔️");
      } else {
        avisar(
          `Golpe certeiro! ${parcelamento.descricao} perdeu vida. Faltam ${depois.restantes}.`,
          "💥",
          "sucesso",
        );
      }
    },

    /* ---------------- Gastos diários ---------------- */

    adicionarGasto(dados: Novo<GastoDiario>) {
      despachar({ tipo: "adicionar", colecao: "gastosDiarios", item: { ...dados, id: gerarId() } });

      // Feedback baseado no orçamento de hoje (só quando o gasto é de hoje)
      if (!orcamentoHoje || dados.data !== hoje) {
        avisar("Gasto anotado!", "📝", "sucesso");
        return;
      }
      const restanteDepois = orcamentoHoje.restante - dados.valor;
      if (restanteDepois > 0) avisar(sortear(MENSAGENS.gastoTranquilo), "👌", "sucesso");
      else if (restanteDepois === 0) avisar(sortear(MENSAGENS.gastoNoLimite), "😬", "alerta");
      else avisar(sortear(MENSAGENS.gastoEstourou), "🫠", "alerta");
    },

    alternarCheckinSemGasto() {
      const jaFez = estado.checkinsSemGasto.includes(hoje);
      despachar({ tipo: "alternarCheckinSemGasto", data: hoje });
      if (!jaFez) avisar(sortear(MENSAGENS.checkin), "🧘", "sucesso");
    },

    /* ---------------- Lista de desejos ---------------- */

    adicionarDesejo(dados: Omit<ItemDesejo, "id" | "criadoEm">) {
      despachar({
        tipo: "adicionar",
        colecao: "itensDesejo",
        item: { ...dados, id: gerarId(), criadoEm: hoje },
      });
      avisar(`"${dados.nome}" foi pra lista de desejos!`, dados.emoji ?? "💭", "sucesso");
    },

    guardarNoDesejo(item: ItemDesejo, valor: Centavos) {
      despachar({ tipo: "guardarNoDesejo", id: item.id, valor });

      const novoGuardado = item.valorGuardado + valor;
      const acabouDeCompletar = item.valorGuardado < item.valorAlvo && novoGuardado >= item.valorAlvo;

      if (acabouDeCompletar) celebrar(`Você juntou tudo para ${item.nome}!`, "🏆");
      else if (valor > 0) avisar(`+${formatarMoeda(valor)} no cofrinho de ${item.nome}`, "🐷", "sucesso");
      else avisar(`${formatarMoeda(-valor)} retirado do cofrinho.`, "🐷");
    },

    marcarDesejoComprado(item: ItemDesejo) {
      despachar({ tipo: "atualizar", colecao: "itensDesejo", id: item.id, mudancas: { compradoEm: hoje } });
      celebrar(`${item.nome} conquistado! Aproveita!`, item.emoji ?? "🛍️");
    },

    /* ---------------- Genéricas ---------------- */

    remover(colecao: Colecao, id: string, descricao: string) {
      despachar({ tipo: "remover", colecao, id });
      avisar(`"${descricao}" removido.`, "🗑️");
    },

    carregarExemplo() {
      despachar({ tipo: "substituirTudo", estado: gerarDadosExemplo(hoje) });
      avisar("Dados de exemplo carregados! Explore à vontade.", "🧪", "sucesso");
    },
  };
}
