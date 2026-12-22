import { describe, expect, it } from "vitest";
import { criarParcelamento } from "../testes/fabricas";
import { alternarParcelaPaga, calcularProgressoParcelamento, numeroParcelaNaCompetencia } from "./parcelamentos";

describe("numeroParcelaNaCompetencia", () => {
  it("encontra a parcela do mês e ignora meses fora do prazo", () => {
    const parcelamento = criarParcelamento({ primeiraCompetencia: "2026-11", totalParcelas: 3 });
    expect(numeroParcelaNaCompetencia(parcelamento, "2026-10")).toBeNull();
    expect(numeroParcelaNaCompetencia(parcelamento, "2026-11")).toBe(1);
    expect(numeroParcelaNaCompetencia(parcelamento, "2027-01")).toBe(3);
    expect(numeroParcelaNaCompetencia(parcelamento, "2027-02")).toBeNull();
  });
});

describe("calcularProgressoParcelamento", () => {
  it("ignora parcelas repetidas ou inexistentes", () => {
    const progresso = calcularProgressoParcelamento(
      criarParcelamento({ totalParcelas: 4, parcelasPagas: [1, 1, 2, 99] }),
    );
    expect(progresso).toMatchObject({ pagas: 2, restantes: 2, percentual: 50, valorRestante: 40_000, quitado: false });
  });
});

describe("alternarParcelaPaga", () => {
  it("marca e desmarca sem alterar o original", () => {
    const original = criarParcelamento({ parcelasPagas: [3] });
    const marcado = alternarParcelaPaga(original, 1);
    expect(marcado.parcelasPagas).toEqual([1, 3]);
    expect(alternarParcelaPaga(marcado, 1).parcelasPagas).toEqual([3]);
    expect(original.parcelasPagas).toEqual([3]);
  });

  it("recusa uma parcela que não existe", () => {
    expect(() => alternarParcelaPaga(criarParcelamento(), 11)).toThrow(RangeError);
  });
});
