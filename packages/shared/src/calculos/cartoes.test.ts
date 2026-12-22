import { describe, expect, it } from "vitest";
import { criarCartao, criarDados, criarGasto, criarParcelamento } from "../testes/fabricas";
import { calcularFatura, calcularLimiteUsado, competenciaDaFatura } from "./cartoes";

const pagamentoDeDezembro = {
  id: "pagamento",
  cartaoId: "cartao",
  competencia: "2026-12" as const,
  valorPago: 25_000,
  pagoEm: "2026-12-10",
  parcelasQuitadas: [],
};

describe("competenciaDaFatura", () => {
  it("manda para a fatura seguinte a compra feita no dia do fechamento", () => {
    const cartao = criarCartao({ diaFechamento: 3, diaVencimento: 10 });
    expect(competenciaDaFatura(cartao, "2026-12-02")).toBe("2026-12");
    expect(competenciaDaFatura(cartao, "2026-12-03")).toBe("2027-01");
  });

  it("considera o cartão que fecha num mês e vence no outro", () => {
    const cartao = criarCartao({ diaFechamento: 28, diaVencimento: 5 });
    expect(competenciaDaFatura(cartao, "2026-11-27")).toBe("2026-12");
    expect(competenciaDaFatura(cartao, "2026-11-28")).toBe("2027-01");
  });

  it("antecipa o fechamento do dia 31 em meses mais curtos", () => {
    const cartao = criarCartao({ diaFechamento: 31, diaVencimento: 10 });
    expect(competenciaDaFatura(cartao, "2027-02-27")).toBe("2027-03");
    expect(competenciaDaFatura(cartao, "2027-02-28")).toBe("2027-04");
  });
});

describe("calcularFatura", () => {
  it("soma as compras do ciclo e a parcela do mês, só do próprio cartão", () => {
    const dados = criarDados({
      gastosDiarios: [
        criarGasto({ id: "no-ciclo", cartaoId: "cartao", data: "2026-12-02", valor: 5_000 }),
        criarGasto({ id: "proximo-ciclo", cartaoId: "cartao", data: "2026-12-03", valor: 7_000 }),
        criarGasto({ id: "outro-cartao", cartaoId: "outro", data: "2026-12-02", valor: 9_000 }),
        criarGasto({ id: "pix", data: "2026-12-02", valor: 1_000 }),
      ],
      parcelamentos: [criarParcelamento({ cartaoId: "cartao" })],
    });

    const fatura = calcularFatura(criarCartao(), dados, "2026-12");

    expect(fatura.total).toBe(25_000);
    expect(fatura.comprasAVista.map((g) => g.id)).toEqual(["no-ciclo"]);
    expect(fatura.parcelas[0]?.numeroParcela).toBe(2);
    expect(fatura.fechamento).toBe("2026-12-03");
    expect(fatura.vencimento).toBe("2026-12-10");
    expect(fatura.paga).toBe(false);
  });
});

describe("calcularLimiteUsado", () => {
  it("libera o que foi pago e prende as parcelas futuras", () => {
    const dados = criarDados({
      gastosDiarios: [
        criarGasto({ cartaoId: "cartao", data: "2026-12-02", valor: 5_000 }),
        criarGasto({ cartaoId: "cartao", data: "2026-12-20", valor: 3_000 }),
      ],
      parcelamentos: [criarParcelamento({ cartaoId: "cartao", totalParcelas: 4, parcelasPagas: [1, 2] })],
      pagamentosFaturas: [pagamentoDeDezembro],
    });

    expect(calcularLimiteUsado(criarCartao(), dados)).toBe(3_000 + 2 * 20_000);
  });
});
