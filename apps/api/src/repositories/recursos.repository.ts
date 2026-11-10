/**
 * Repositórios CRUD de cada tabela (gerados pela fábrica).
 */
import type {
  CartaoCredito,
  ContaFixa,
  GanhoExtra,
  GastoDiario,
  ItemDesejo,
  PagamentoContaFixa,
  PagamentoFatura,
  Parcelamento,
  RendaFixa,
} from "@finnapp/shared";
import { criarRepositorio } from "./criarRepositorio";

/** `criado_em` técnico (timestamp) que não faz parte do domínio. */
const CRIADO_EM = ["criado_em"];

export const rendasFixasRepository = criarRepositorio<RendaFixa>({
  tabela: "rendas_fixas",
  nome: "Renda",
  ocultar: CRIADO_EM,
});

export const ganhosExtrasRepository = criarRepositorio<GanhoExtra>({
  tabela: "ganhos_extras",
  nome: "Ganho extra",
  ocultar: CRIADO_EM,
  ordenarPor: "data",
});

export const contasFixasRepository = criarRepositorio<ContaFixa>({
  tabela: "contas_fixas",
  nome: "Conta fixa",
  ocultar: CRIADO_EM,
});

export const cartoesRepository = criarRepositorio<CartaoCredito>({
  tabela: "cartoes",
  nome: "Cartão",
  ocultar: CRIADO_EM,
});

export const parcelamentosRepository = criarRepositorio<Parcelamento>({
  tabela: "parcelamentos",
  nome: "Parcelado",
  ocultar: CRIADO_EM,
});

export const gastosDiariosRepository = criarRepositorio<GastoDiario>({
  tabela: "gastos_diarios",
  nome: "Gasto",
  ocultar: CRIADO_EM,
  ordenarPor: "data",
});

// Em itens_desejo, `criado_em` é uma data do domínio (não é escondida)
export const itensDesejoRepository = criarRepositorio<ItemDesejo>({
  tabela: "itens_desejo",
  nome: "Desejo",
});

// Pagamentos: aqui só usamos a listagem (gravação tem repositório próprio)
export const pagamentosContasRepository = criarRepositorio<PagamentoContaFixa>({
  tabela: "pagamentos_contas",
  nome: "Pagamento",
  ordenarPor: "competencia",
});

export const pagamentosFaturasRepository = criarRepositorio<PagamentoFatura>({
  tabela: "pagamentos_faturas",
  nome: "Pagamento de fatura",
  ordenarPor: "competencia",
});
