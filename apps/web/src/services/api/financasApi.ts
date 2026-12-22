/**
 * Endpoints da API, um por operação (espelham apps/api/src/routes).
 * Só sabem montar URL e corpo: não conhecem estado nem tela.
 */
import type { Competencia, DadosUsuario, DataISO } from "@finnapp/shared";
import type { Colecao } from "@/estado/tipos";
import { chamarApi } from "./clienteApi";

/** Rota de cada coleção do estado na API. */
const ROTAS: Record<Colecao, string> = {
  rendasFixas: "/api/rendas-fixas",
  ganhosExtras: "/api/ganhos-extras",
  contasFixas: "/api/contas-fixas",
  cartoes: "/api/cartoes",
  parcelamentos: "/api/parcelamentos",
  gastosDiarios: "/api/gastos",
  itensDesejo: "/api/desejos",
};

const id = (valor: string) => encodeURIComponent(valor);

export const financasApi = {
  /* Estado completo */
  carregarEstado: () => chamarApi<DadosUsuario>("GET", "/api/estado"),
  apagarTudo: () => chamarApi("DELETE", "/api/estado"),

  /* CRUD genérico (o id é gerado no front e enviado junto) */
  criar: (colecao: Colecao, item: object) => chamarApi("POST", ROTAS[colecao], item),
  atualizar: (colecao: Colecao, itemId: string, mudancas: object) =>
    chamarApi("PATCH", `${ROTAS[colecao]}/${id(itemId)}`, mudancas),
  remover: (colecao: Colecao, itemId: string) => chamarApi("DELETE", `${ROTAS[colecao]}/${id(itemId)}`),

  /* Contas fixas */
  pagarConta: (contaId: string, competencia: Competencia, valorPago: number, pagoEm: DataISO) =>
    chamarApi("PUT", `/api/contas-fixas/${id(contaId)}/pagamentos/${competencia}`, { valorPago, pagoEm }),
  desfazerPagamentoConta: (contaId: string, competencia: Competencia) =>
    chamarApi("DELETE", `/api/contas-fixas/${id(contaId)}/pagamentos/${competencia}`),

  /* Faturas (o valor é calculado pela API) */
  pagarFatura: (cartaoId: string, competencia: Competencia, pagoEm: DataISO) =>
    chamarApi("PUT", `/api/cartoes/${id(cartaoId)}/faturas/${competencia}/pagamento`, { pagoEm }),
  desfazerPagamentoFatura: (cartaoId: string, competencia: Competencia) =>
    chamarApi("DELETE", `/api/cartoes/${id(cartaoId)}/faturas/${competencia}/pagamento`),

  /* Parcelas */
  marcarParcela: (parcelamentoId: string, numero: number, paga: boolean) =>
    chamarApi(paga ? "PUT" : "DELETE", `/api/parcelamentos/${id(parcelamentoId)}/parcelas-pagas/${numero}`),

  /* Cofrinho */
  guardarNoDesejo: (itemId: string, valor: number) =>
    chamarApi("POST", `/api/desejos/${id(itemId)}/cofrinho`, { valor }),

  /* Check-ins */
  marcarCheckin: (data: DataISO, feito: boolean) =>
    chamarApi(feito ? "PUT" : "DELETE", `/api/checkins/${data}`),
};
