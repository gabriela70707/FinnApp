import { describe, expect, it } from "vitest";
import { diasDecorridosNoMes, diasNoMes, diasRestantesNoMes, diferencaEmMeses, somarMeses } from "./datas";

describe("meses", () => {
  it("atravessa a virada do ano nos dois sentidos", () => {
    expect(somarMeses("2026-11", 3)).toBe("2027-02");
    expect(somarMeses("2027-01", -1)).toBe("2026-12");
    expect(diferencaEmMeses("2026-11", "2027-02")).toBe(3);
  });

  it("reconhece anos bissextos", () => {
    expect(diasNoMes("2027-02")).toBe(28);
    expect(diasNoMes("2028-02")).toBe(29);
  });
});

describe("dias do mês em relação a hoje", () => {
  it("conta o dia de hoje como restante e como decorrido", () => {
    expect(diasRestantesNoMes("2026-12", "2026-12-22")).toBe(10);
    expect(diasRestantesNoMes("2026-12", "2026-12-31")).toBe(1);
    expect(diasDecorridosNoMes("2026-12", "2026-12-22")).toBe(22);
  });

  it("trata meses passados e futuros", () => {
    expect(diasRestantesNoMes("2026-11", "2026-12-22")).toBe(0);
    expect(diasRestantesNoMes("2027-01", "2026-12-22")).toBe(31);
    expect(diasDecorridosNoMes("2026-11", "2026-12-22")).toBe(30);
    expect(diasDecorridosNoMes("2027-01", "2026-12-22")).toBe(0);
  });
});
