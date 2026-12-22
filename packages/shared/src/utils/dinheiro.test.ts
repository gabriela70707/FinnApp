import { describe, expect, it } from "vitest";
import { converterTextoParaCentavos, reaisParaCentavos } from "./dinheiro";

describe("converterTextoParaCentavos", () => {
  it.each([
    ["12", 1_200],
    ["12,5", 1_250],
    ["0,01", 1],
    ["1.234,56", 123_456],
    ["R$ 1.234,56", 123_456],
    ["1234.56", 123_456],
    ["12.5", 1_250],
    ["1.200", 120_000],
    ["1.234.567", 123_456_700],
    ["0.500", 50],
  ])("converte %s em %i centavos", (texto, centavos) => {
    expect(converterTextoParaCentavos(texto)).toBe(centavos);
  });

  it.each(["", "abc", "1,2,3"])("recusa o texto inválido '%s'", (texto) => {
    expect(converterTextoParaCentavos(texto)).toBeNull();
  });
});

describe("reaisParaCentavos", () => {
  it("não perde centavos com ponto flutuante", () => {
    expect(reaisParaCentavos(0.1 + 0.2)).toBe(30);
    expect(reaisParaCentavos(19.99)).toBe(1_999);
  });
});
