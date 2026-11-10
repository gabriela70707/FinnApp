/**
 * Regras de negócio dos PARCELAMENTOS e do "checkout" de parcelas pagas.
 */
import type { Centavos, Competencia } from "../tipos/comum";
import type { Parcelamento } from "../tipos/despesas";
import { diferencaEmMeses, somarMeses } from "../utils/datas";

/**
 * Descobre qual parcela vence em determinada competência.
 * Retorna `null` se o parcelamento não tem parcela naquele mês
 * (ainda não começou ou já terminou).
 */
export function numeroParcelaNaCompetencia(
  parcelamento: Parcelamento,
  competencia: Competencia,
): number | null {
  const numero = diferencaEmMeses(parcelamento.primeiraCompetencia, competencia) + 1;
  const dentroDoPrazo = numero >= 1 && numero <= parcelamento.totalParcelas;
  return dentroDoPrazo ? numero : null;
}

/** Verifica se uma parcela específica já foi marcada como paga. */
export function parcelaEstaPaga(parcelamento: Parcelamento, numeroParcela: number): boolean {
  return parcelamento.parcelasPagas.includes(numeroParcela);
}

/** Mês em que vence a última parcela ("quando fico livre disso?"). */
export function competenciaUltimaParcela(parcelamento: Parcelamento): Competencia {
  return somarMeses(parcelamento.primeiraCompetencia, parcelamento.totalParcelas - 1);
}

/** Resumo do progresso de um parcelamento, pronto para virar barra de progresso na UI. */
export interface ProgressoParcelamento {
  pagas: number;
  restantes: number;
  percentual: number; // 0 a 100
  valorTotal: Centavos;
  valorPago: Centavos;
  valorRestante: Centavos;
  quitado: boolean;
  terminaEm: Competencia;
}

export function calcularProgressoParcelamento(parcelamento: Parcelamento): ProgressoParcelamento {
  // Remove duplicados e números inválidos para não distorcer o cálculo
  const pagasValidas = new Set(
    parcelamento.parcelasPagas.filter((n) => n >= 1 && n <= parcelamento.totalParcelas),
  );

  const pagas = pagasValidas.size;
  const restantes = parcelamento.totalParcelas - pagas;
  const valorTotal = parcelamento.valorParcela * parcelamento.totalParcelas;
  const valorPago = parcelamento.valorParcela * pagas;

  return {
    pagas,
    restantes,
    percentual: Math.round((pagas / parcelamento.totalParcelas) * 100),
    valorTotal,
    valorPago,
    valorRestante: valorTotal - valorPago,
    quitado: restantes === 0,
    terminaEm: competenciaUltimaParcela(parcelamento),
  };
}

/**
 * Marca/desmarca uma parcela como paga (o "check" do checkout).
 * Função pura: retorna um NOVO parcelamento, sem alterar o original.
 */
export function alternarParcelaPaga(parcelamento: Parcelamento, numeroParcela: number): Parcelamento {
  if (numeroParcela < 1 || numeroParcela > parcelamento.totalParcelas) {
    throw new RangeError(
      `Parcela ${numeroParcela} não existe (o parcelamento tem ${parcelamento.totalParcelas} parcelas).`,
    );
  }

  const parcelasPagas = parcelaEstaPaga(parcelamento, numeroParcela)
    ? parcelamento.parcelasPagas.filter((n) => n !== numeroParcela)
    : [...parcelamento.parcelasPagas, numeroParcela].sort((a, b) => a - b);

  return { ...parcelamento, parcelasPagas };
}
