/**
 * Redutor do estado global: única porta de entrada para alterar os dados.
 * Cada ação é imutável (sempre devolve um novo objeto).
 */
import {
  alternarParcelaPaga,
  type Centavos,
  type Competencia,
  type DataISO,
  type Id,
  type PagamentoContaFixa,
  type PagamentoFatura,
} from "@finnapp/shared";
import type { Colecao, EstadoApp, ItemDe } from "./tipos";

/**
 * Marca (ou desmarca) várias parcelas como pagas de uma vez.
 * Idempotente: marcar uma parcela já paga não duplica.
 */
function marcarParcelas(
  estado: EstadoApp,
  parcelas: PagamentoFatura["parcelasQuitadas"],
  pagas: boolean,
): EstadoApp["parcelamentos"] {
  return estado.parcelamentos.map((p) => {
    const numeros = parcelas.filter((q) => q.parcelamentoId === p.id).map((q) => q.numeroParcela);
    if (numeros.length === 0) return p;
    const conjunto = new Set(p.parcelasPagas);
    for (const n of numeros) {
      if (pagas) conjunto.add(n);
      else conjunto.delete(n);
    }
    return { ...p, parcelasPagas: [...conjunto].sort((a, b) => a - b) };
  });
}

/* ------------------------------------------------------------------ */
/* Ações                                                               */
/* ------------------------------------------------------------------ */

/** Ação "adicionar" tipada por coleção (o item precisa bater com a coleção). */
type AcaoAdicionar = {
  [C in Colecao]: { tipo: "adicionar"; colecao: C; item: ItemDe<C> };
}[Colecao];

type AcaoAtualizar = {
  [C in Colecao]: { tipo: "atualizar"; colecao: C; id: Id; mudancas: Partial<ItemDe<C>> };
}[Colecao];

export type Acao =
  | { tipo: "substituirTudo"; estado: EstadoApp }
  | AcaoAdicionar
  | AcaoAtualizar
  | { tipo: "remover"; colecao: Colecao; id: Id }
  | { tipo: "pagarConta"; pagamento: PagamentoContaFixa }
  | { tipo: "desfazerPagamentoConta"; contaFixaId: Id; competencia: Competencia }
  | { tipo: "pagarFatura"; pagamento: PagamentoFatura }
  | { tipo: "desfazerPagamentoFatura"; cartaoId: Id; competencia: Competencia }
  | { tipo: "alternarParcela"; parcelamentoId: Id; numeroParcela: number }
  | { tipo: "alternarCheckinSemGasto"; data: DataISO }
  | { tipo: "guardarNoDesejo"; id: Id; valor: Centavos };

/* ------------------------------------------------------------------ */
/* Redutor                                                             */
/* ------------------------------------------------------------------ */

export function redutor(estado: EstadoApp, acao: Acao): EstadoApp {
  switch (acao.tipo) {
    case "substituirTudo":
      return acao.estado;

    case "adicionar":
      return {
        ...estado,
        [acao.colecao]: [...estado[acao.colecao], acao.item],
      };

    case "atualizar":
      return {
        ...estado,
        [acao.colecao]: (estado[acao.colecao] as ItemDe<Colecao>[]).map((item) =>
          item.id === acao.id ? { ...item, ...acao.mudancas } : item,
        ),
      };

    case "remover":
      return {
        ...estado,
        [acao.colecao]: (estado[acao.colecao] as ItemDe<Colecao>[]).filter(
          (item) => item.id !== acao.id,
        ),
        // Ao remover uma conta fixa, remove também seus pagamentos (evita "lixo")
        ...(acao.colecao === "contasFixas" && {
          pagamentosContas: estado.pagamentosContas.filter((p) => p.contaFixaId !== acao.id),
        }),
        // Ao remover um cartão: some o histórico de faturas e as compras viram
        // "pagas à parte" (não apagamos gastos nem parcelados da pessoa)
        ...(acao.colecao === "cartoes" && {
          pagamentosFaturas: estado.pagamentosFaturas.filter((p) => p.cartaoId !== acao.id),
          gastosDiarios: estado.gastosDiarios.map((g) =>
            g.cartaoId === acao.id ? { ...g, cartaoId: undefined } : g,
          ),
          parcelamentos: estado.parcelamentos.map((p) =>
            p.cartaoId === acao.id ? { ...p, cartaoId: undefined } : p,
          ),
        }),
      };

    case "pagarConta": {
      // Garante no máximo um pagamento por conta por mês
      const outros = estado.pagamentosContas.filter(
        (p) =>
          !(
            p.contaFixaId === acao.pagamento.contaFixaId &&
            p.competencia === acao.pagamento.competencia
          ),
      );
      return { ...estado, pagamentosContas: [...outros, acao.pagamento] };
    }

    case "desfazerPagamentoConta":
      return {
        ...estado,
        pagamentosContas: estado.pagamentosContas.filter(
          (p) => !(p.contaFixaId === acao.contaFixaId && p.competencia === acao.competencia),
        ),
      };

    case "pagarFatura": {
      const { cartaoId, competencia, parcelasQuitadas } = acao.pagamento;
      // No máximo um pagamento por cartão por mês
      const outros = estado.pagamentosFaturas.filter(
        (p) => !(p.cartaoId === cartaoId && p.competencia === competencia),
      );
      return {
        ...estado,
        pagamentosFaturas: [...outros, acao.pagamento],
        // Pagar a fatura paga junto as parcelas do cartão daquele mês
        parcelamentos: marcarParcelas(estado, parcelasQuitadas, true),
      };
    }

    case "desfazerPagamentoFatura": {
      const pagamento = estado.pagamentosFaturas.find(
        (p) => p.cartaoId === acao.cartaoId && p.competencia === acao.competencia,
      );
      if (!pagamento) return estado;
      return {
        ...estado,
        pagamentosFaturas: estado.pagamentosFaturas.filter((p) => p !== pagamento),
        // Desmarca só as parcelas que ESTE pagamento marcou
        parcelamentos: marcarParcelas(estado, pagamento.parcelasQuitadas, false),
      };
    }

    case "alternarParcela":
      return {
        ...estado,
        parcelamentos: estado.parcelamentos.map((p) =>
          p.id === acao.parcelamentoId ? alternarParcelaPaga(p, acao.numeroParcela) : p,
        ),
      };

    case "alternarCheckinSemGasto": {
      const jaFez = estado.checkinsSemGasto.includes(acao.data);
      return {
        ...estado,
        checkinsSemGasto: jaFez
          ? estado.checkinsSemGasto.filter((d) => d !== acao.data)
          : [...estado.checkinsSemGasto, acao.data],
      };
    }

    case "guardarNoDesejo":
      return {
        ...estado,
        itensDesejo: estado.itensDesejo.map((item) =>
          item.id === acao.id
            ? // Nunca deixa o valor guardado ficar negativo
              { ...item, valorGuardado: Math.max(0, item.valorGuardado + acao.valor) }
            : item,
        ),
      };
  }
}
