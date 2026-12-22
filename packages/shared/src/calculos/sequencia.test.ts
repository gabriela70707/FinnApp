import { describe, expect, it } from "vitest";
import { calcularMaiorSequencia, calcularSequenciaAtual } from "./sequencia";

const HOJE = "2027-01-02";

describe("calcularSequenciaAtual", () => {
  it("conta dias seguidos na virada do ano, sem repetir dias", () => {
    expect(calcularSequenciaAtual(["2026-12-31", "2027-01-01", "2027-01-01", HOJE], HOJE)).toBe(3);
  });

  it("mantém a sequência enquanto hoje não acabou, mas zera após um dia perdido", () => {
    expect(calcularSequenciaAtual(["2026-12-31", "2027-01-01"], HOJE)).toBe(2);
    expect(calcularSequenciaAtual(["2026-12-31"], HOJE)).toBe(0);
  });
});

describe("calcularMaiorSequencia", () => {
  it("guarda o recorde e ignora datas futuras", () => {
    const dias = ["2026-12-01", "2026-12-02", "2026-12-03", "2027-01-01", HOJE, "2027-01-03", "2027-01-04"];
    expect(calcularMaiorSequencia(dias, HOJE)).toBe(3);
  });
});
