/**
 * Ponte entre o estado local e a API.
 *
 * O app usa ATUALIZAÇÃO OTIMISTA: cada ação muda a tela na hora (redutor)
 * e, em paralelo, vira uma requisição à API. Este arquivo diz QUAL
 * requisição corresponde a cada ação do redutor.
 */
import { parcelaEstaPaga, type DadosUsuario } from "@finnapp/shared";
import type { Acao } from "@/estado/redutor";
import type { EstadoApp } from "@/estado/tipos";
import { financasApi } from "./financasApi";

export type Requisicao = () => Promise<unknown>;

/**
 * Requisição equivalente a uma ação do redutor.
 * @param estadoAntes Estado ANTES da ação (para ações do tipo "alternar").
 * @returns null para ações que não vão ao servidor (ex.: substituirTudo).
 */
export function requisicaoDaAcao(acao: Acao, estadoAntes: EstadoApp): Requisicao | null {
  switch (acao.tipo) {
    case "substituirTudo":
      return null; // usada para carregar do servidor / dados em lote: tratada à parte

    case "adicionar":
      return () => financasApi.criar(acao.colecao, acao.item);
    case "atualizar":
      return () => financasApi.atualizar(acao.colecao, acao.id, acao.mudancas);
    case "remover":
      return () => financasApi.remover(acao.colecao, acao.id);

    case "pagarConta": {
      const { contaFixaId, competencia, valorPago, pagoEm } = acao.pagamento;
      return () => financasApi.pagarConta(contaFixaId, competencia, valorPago, pagoEm);
    }
    case "desfazerPagamentoConta":
      return () => financasApi.desfazerPagamentoConta(acao.contaFixaId, acao.competencia);

    case "pagarFatura": {
      const { cartaoId, competencia, pagoEm } = acao.pagamento;
      return () => financasApi.pagarFatura(cartaoId, competencia, pagoEm);
    }
    case "desfazerPagamentoFatura":
      return () => financasApi.desfazerPagamentoFatura(acao.cartaoId, acao.competencia);

    case "alternarParcela": {
      const parcelamento = estadoAntes.parcelamentos.find((p) => p.id === acao.parcelamentoId);
      if (!parcelamento) return null;
      const vaiPagar = !parcelaEstaPaga(parcelamento, acao.numeroParcela);
      return () => financasApi.marcarParcela(acao.parcelamentoId, acao.numeroParcela, vaiPagar);
    }

    case "alternarCheckinSemGasto": {
      const vaiMarcar = !estadoAntes.checkinsSemGasto.includes(acao.data);
      return () => financasApi.marcarCheckin(acao.data, vaiMarcar);
    }

    case "guardarNoDesejo":
      return () => financasApi.guardarNoDesejo(acao.id, acao.valor);
  }
}

/**
 * Envia um conjunto inteiro de dados (ex.: dados de exemplo) para a conta.
 * Respeita a ordem das dependências: cartões e contas antes das compras
 * e dos pagamentos que apontam para eles. Dentro de cada etapa, em paralelo.
 */
export async function importarDados(dados: DadosUsuario): Promise<void> {
  const emParalelo = (requisicoes: Promise<unknown>[]) => Promise.all(requisicoes);

  // Etapa 1: registros independentes
  await emParalelo([
    ...dados.rendasFixas.map((r) => financasApi.criar("rendasFixas", r)),
    ...dados.ganhosExtras.map((g) => financasApi.criar("ganhosExtras", g)),
    ...dados.contasFixas.map((c) => financasApi.criar("contasFixas", c)),
    ...dados.cartoes.map((c) => financasApi.criar("cartoes", c)),
    ...dados.itensDesejo.map((d) => financasApi.criar("itensDesejo", d)),
    ...dados.checkinsSemGasto.map((data) => financasApi.marcarCheckin(data, true)),
  ]);
  // Etapa 2: compras (podem apontar para cartões) e pagamentos de contas
  await emParalelo([
    ...dados.parcelamentos.map((p) => financasApi.criar("parcelamentos", p)),
    ...dados.gastosDiarios.map((g) => financasApi.criar("gastosDiarios", g)),
    ...dados.pagamentosContas.map((p) =>
      financasApi.pagarConta(p.contaFixaId, p.competencia, p.valorPago, p.pagoEm),
    ),
  ]);
  // Etapa 3: faturas (dependem das compras do cartão)
  await emParalelo(
    dados.pagamentosFaturas.map((p) => financasApi.pagarFatura(p.cartaoId, p.competencia, p.pagoEm)),
  );
}
