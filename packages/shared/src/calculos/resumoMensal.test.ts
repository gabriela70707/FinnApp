import { describe, expect, it } from "vitest";
import { criarCartao, criarConta, criarDados, criarGasto, criarParcelamento } from "../testes/fabricas";
import { calcularOrcamentoDeHoje } from "./orcamentoDiario";
import { calcularResumoMensal } from "./resumoMensal";

const HOJE = "2026-12-22"; // restam 10 dias no mês
const salario = { id: "renda", descricao: "Salário", valor: 300_000, diaRecebimento: 5, ativa: true };

describe("calcularResumoMensal", () => {
  it("calcula a sobra e o orçamento por dia", () => {
    const dados = criarDados({
      rendasFixas: [salario, { ...salario, id: "pausada", ativa: false }],
      ganhosExtras: [
        { id: "bico", descricao: "Bico", valor: 20_000, data: "2026-12-10" },
        { id: "antigo", descricao: "Bico", valor: 99_000, data: "2026-11-10" },
      ],
      contasFixas: [criarConta()],
      gastosDiarios: [criarGasto({ valor: 5_000 })],
    });

    const resumo = calcularResumoMensal(dados, "2026-12", HOJE);

    expect(resumo.entradas.total).toBe(320_000);
    expect(resumo.oQueSobra).toBe(320_000 - 10_000 - 5_000);
    expect(resumo.orcamentoDiario).toBe(30_500);
  });

  it("não conta a compra no cartão duas vezes", () => {
    const dados = criarDados({
      rendasFixas: [salario],
      cartoes: [criarCartao()],
      gastosDiarios: [criarGasto({ cartaoId: "cartao", valor: 5_000 })],
      parcelamentos: [criarParcelamento({ cartaoId: "cartao" })],
    });

    const resumo = calcularResumoMensal(dados, "2026-12", HOJE);

    expect(resumo.oQueSobra).toBe(300_000 - 5_000 - 20_000);
    expect(resumo.oQueFalta.itens.map((i) => i.tipo)).toEqual(["fatura"]);
    expect(resumo.oQueFalta.total).toBe(25_000);
  });

  it("usa o valor real da conta paga e a tira do que falta", () => {
    const dados = criarDados({
      contasFixas: [criarConta({ valorMedio: 10_000 })],
      pagamentosContas: [
        { id: "p", contaFixaId: "conta", competencia: "2026-12", valorPago: 12_345, pagoEm: HOJE },
      ],
    });

    const resumo = calcularResumoMensal(dados, "2026-12", HOJE);

    expect(resumo.compromissos.total).toBe(12_345);
    expect(resumo.oQueFalta.itens).toEqual([]);
  });

  it("zera o orçamento diário quando o mês está no vermelho", () => {
    const resumo = calcularResumoMensal(criarDados({ contasFixas: [criarConta()] }), "2026-12", HOJE);

    expect(resumo.oQueSobra).toBe(-10_000);
    expect(resumo.orcamentoDiario).toBe(0);
  });
});

describe("calcularOrcamentoDeHoje", () => {
  const gastosDiarios = [criarGasto({ data: HOJE, valor: 6_000 })];
  const dados = criarDados({ rendasFixas: [{ ...salario, valor: 100_000 }], gastosDiarios });

  it("não encolhe o limite do dia por causa do que já foi gasto hoje", () => {
    const resumo = calcularResumoMensal(dados, "2026-12", HOJE);

    expect(calcularOrcamentoDeHoje(resumo, gastosDiarios, HOJE)).toEqual({
      limite: 10_000,
      gastoHoje: 6_000,
      restante: 4_000,
      percentualUsado: 60,
    });
  });

  it("não existe para outro mês", () => {
    const resumo = calcularResumoMensal(dados, "2026-11", HOJE);
    expect(calcularOrcamentoDeHoje(resumo, gastosDiarios, HOJE)).toBeNull();
  });
});
