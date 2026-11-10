/**
 * Regras dos CARTÕES DE CRÉDITO.
 *
 * O cartão é uma forma de pagar, não um gasto a mais. Por isso:
 *  - cada compra continua pesando no dia/mês em que aconteceu
 *    (gasto diário na data da compra, parcela no mês da parcela);
 *  - a FATURA só agrupa essas compras para lembrar de pagar e mostrar
 *    o uso do cartão de forma centralizada — ela não é somada de novo.
 *
 * Convenção de mês: uma fatura é identificada pelo mês em que VENCE.
 */
import type { Centavos, Competencia, DataISO, Id } from "../tipos/comum";
import type {
  CartaoCredito,
  GastoDiario,
  PagamentoFatura,
  Parcelamento,
} from "../tipos/despesas";
import { competenciaDaData, diasNoMes, somarMeses } from "../utils/datas";
import { somar } from "../utils/dinheiro";
import { numeroParcelaNaCompetencia, parcelaEstaPaga } from "./parcelamentos";

/** Dados que as regras de cartão consultam. */
export interface DadosCartoes {
  gastosDiarios: GastoDiario[];
  parcelamentos: Parcelamento[];
  pagamentosFaturas: PagamentoFatura[];
}

/** Uma parcela que cai numa fatura. */
export interface ParcelaNaFatura {
  parcelamentoId: Id;
  descricao: string;
  numeroParcela: number;
  totalParcelas: number;
  valor: Centavos;
}

export interface Fatura {
  cartaoId: Id;
  competencia: Competencia; // mês do vencimento
  fechamento: DataISO; // data em que a fatura fecha
  vencimento: DataISO;
  comprasAVista: GastoDiario[];
  parcelas: ParcelaNaFatura[];
  total: Centavos;
  pagamento?: PagamentoFatura;
  paga: boolean;
}

/* ------------------------------------------------------------------ */
/* Datas da fatura                                                     */
/* ------------------------------------------------------------------ */

/** Monta "AAAA-MM-DD" limitando o dia ao tamanho do mês (dia 31 em fevereiro vira 28/29). */
function dataNoMes(competencia: Competencia, dia: number): DataISO {
  const diaReal = Math.min(dia, diasNoMes(competencia));
  return `${competencia}-${String(diaReal).padStart(2, "0")}`;
}

/**
 * Quantos meses depois do FECHAMENTO a fatura vence.
 * Fecha dia 3 e vence dia 10 → mesmo mês (0). Fecha dia 28 e vence dia 5 → mês seguinte (1).
 */
function mesesEntreFechamentoEVencimento(cartao: CartaoCredito): number {
  return cartao.diaFechamento < cartao.diaVencimento ? 0 : 1;
}

/** Mês em que fecha a fatura que vence em `competencia`. */
function competenciaDoFechamento(cartao: CartaoCredito, competencia: Competencia): Competencia {
  return somarMeses(competencia, -mesesEntreFechamentoEVencimento(cartao));
}

/**
 * Em qual fatura (mês de vencimento) cai uma compra feita em `data`.
 * Compras NO dia do fechamento ou depois já vão para a fatura seguinte
 * (é o famoso "melhor dia de compra").
 */
export function competenciaDaFatura(cartao: CartaoCredito, data: DataISO): Competencia {
  const competenciaCompra = competenciaDaData(data);
  const dia = Number(data.slice(8, 10));
  const diaFechamento = Math.min(cartao.diaFechamento, diasNoMes(competenciaCompra));

  const fechaEm = dia < diaFechamento ? competenciaCompra : somarMeses(competenciaCompra, 1);
  return somarMeses(fechaEm, mesesEntreFechamentoEVencimento(cartao));
}

/* ------------------------------------------------------------------ */
/* Fatura                                                              */
/* ------------------------------------------------------------------ */

/** Parcelas de parcelados deste cartão que caem na fatura do mês. */
function parcelasDaFatura(
  cartao: CartaoCredito,
  parcelamentos: readonly Parcelamento[],
  competencia: Competencia,
): ParcelaNaFatura[] {
  return parcelamentos
    .filter((p) => p.cartaoId === cartao.id)
    .flatMap((p) => {
      const numeroParcela = numeroParcelaNaCompetencia(p, competencia);
      if (numeroParcela === null) return [];
      return [
        {
          parcelamentoId: p.id,
          descricao: p.descricao,
          numeroParcela,
          totalParcelas: p.totalParcelas,
          valor: p.valorParcela,
        },
      ];
    });
}

/**
 * Monta a fatura de um cartão que vence em `competencia`:
 * compras à vista do ciclo + parcelas do mês.
 */
export function calcularFatura(
  cartao: CartaoCredito,
  dados: DadosCartoes,
  competencia: Competencia,
): Fatura {
  const comprasAVista = dados.gastosDiarios
    .filter((g) => g.cartaoId === cartao.id && competenciaDaFatura(cartao, g.data) === competencia)
    .sort((a, b) => a.data.localeCompare(b.data));
  const parcelas = parcelasDaFatura(cartao, dados.parcelamentos, competencia);
  const pagamento = dados.pagamentosFaturas.find(
    (p) => p.cartaoId === cartao.id && p.competencia === competencia,
  );

  return {
    cartaoId: cartao.id,
    competencia,
    fechamento: dataNoMes(competenciaDoFechamento(cartao, competencia), cartao.diaFechamento),
    vencimento: dataNoMes(competencia, cartao.diaVencimento),
    comprasAVista,
    parcelas,
    total: somar(comprasAVista, (g) => g.valor) + somar(parcelas, (p) => p.valor),
    pagamento,
    paga: pagamento !== undefined,
  };
}

/** A fatura já fechou (não entra mais nenhuma compra)? */
export function faturaFechada(fatura: Fatura, hoje: DataISO): boolean {
  return hoje >= fatura.fechamento;
}

/* ------------------------------------------------------------------ */
/* Limite                                                              */
/* ------------------------------------------------------------------ */

/**
 * Quanto do limite está em uso: compras à vista em faturas ainda não pagas
 * + todas as parcelas ainda não pagas (inclusive as futuras, que "prendem" limite).
 */
export function calcularLimiteUsado(cartao: CartaoCredito, dados: DadosCartoes): Centavos {
  const faturasPagas = new Set(
    dados.pagamentosFaturas.filter((p) => p.cartaoId === cartao.id).map((p) => p.competencia),
  );

  const aVistaEmAberto = somar(
    dados.gastosDiarios.filter(
      (g) => g.cartaoId === cartao.id && !faturasPagas.has(competenciaDaFatura(cartao, g.data)),
    ),
    (g) => g.valor,
  );

  const parcelasEmAberto = somar(
    dados.parcelamentos.filter((p) => p.cartaoId === cartao.id),
    (p) => {
      const naoPagas = Array.from({ length: p.totalParcelas }, (_, i) => i + 1).filter(
        (n) => !parcelaEstaPaga(p, n),
      );
      return naoPagas.length * p.valorParcela;
    },
  );

  return aVistaEmAberto + parcelasEmAberto;
}
