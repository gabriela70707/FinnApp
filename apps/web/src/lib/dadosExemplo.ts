/**
 * Dados de exemplo para o usuário "ver o app vivo" antes de cadastrar os seus.
 * Tudo é gerado relativo à data de hoje, para sempre parecer atual.
 */
import {
  competenciaDaData,
  somarDias,
  somarMeses,
  type DataISO,
  type GastoDiario,
} from "@finnapp/shared";
import type { EstadoApp } from "@/estado/tipos";
import { gerarId } from "./datas";

export function gerarDadosExemplo(hoje: DataISO): EstadoApp {
  const competencia = competenciaDaData(hoje);
  const diaHoje = Number(hoje.slice(8, 10));

  // Gera uma data no mês atual sem passar de hoje
  const diaDoMes = (dia: number): DataISO =>
    `${competencia}-${String(Math.min(dia, diaHoje)).padStart(2, "0")}`;

  const idLuz = gerarId();
  const idInternet = gerarId();
  const idCartao = gerarId();

  return {
    rendasFixas: [
      { id: gerarId(), descricao: "Salário", valor: 320000, diaRecebimento: 5, ativa: true },
    ],
    ganhosExtras: [
      { id: gerarId(), descricao: "Freela de design", valor: 45000, data: diaDoMes(3), emoji: "🎨" },
      { id: gerarId(), descricao: "Venda no brechó", valor: 8000, data: diaDoMes(7), emoji: "👕" },
    ],
    contasFixas: [
      { id: gerarId(), nome: "Aluguel", categoria: "moradia", valorMedio: 120000, diaVencimento: 10, ativa: true },
      { id: idLuz, nome: "Luz", categoria: "luz", valorMedio: 14000, diaVencimento: 12, ativa: true },
      { id: gerarId(), nome: "Água", categoria: "agua", valorMedio: 6000, diaVencimento: 15, ativa: true },
      { id: idInternet, nome: "Internet", categoria: "internet", valorMedio: 9990, diaVencimento: 5, ativa: true },
      { id: gerarId(), nome: "Streaming", categoria: "assinatura", valorMedio: 3990, diaVencimento: 20, ativa: true },
    ],
    pagamentosContas: [
      { id: gerarId(), contaFixaId: idInternet, competencia, valorPago: 9990, pagoEm: diaDoMes(5) },
    ],
    // Cartão com o celular parcelado nele; faturas dos meses passados já pagas
    cartoes: [
      { id: idCartao, nome: "Cartão roxo", diaFechamento: 3, diaVencimento: 10, limite: 250000 },
    ],
    pagamentosFaturas: [-3, -2, -1].map((meses) => ({
      id: gerarId(),
      cartaoId: idCartao,
      competencia: somarMeses(competencia, meses),
      valorPago: 18000,
      pagoEm: `${somarMeses(competencia, meses)}-10`,
      parcelasQuitadas: [], // as parcelas já vêm marcadas no parcelado abaixo
    })),
    parcelamentos: [
      {
        id: gerarId(),
        descricao: "Celular novo",
        valorParcela: 18000,
        totalParcelas: 10,
        primeiraCompetencia: somarMeses(competencia, -3),
        diaVencimento: 10,
        parcelasPagas: [1, 2, 3],
        cartaoId: idCartao,
      },
      {
        id: gerarId(),
        descricao: "Tênis de corrida",
        valorParcela: 9950,
        totalParcelas: 4,
        primeiraCompetencia: somarMeses(competencia, -2),
        diaVencimento: 8,
        parcelasPagas: [1, 2],
      },
    ],
    gastosDiarios: ([
      { id: gerarId(), descricao: "Açaí", valor: 1800, data: somarDias(hoje, -1), categoria: "comida" },
      { id: gerarId(), descricao: "Mercado da semana", valor: 18750, data: somarDias(hoje, -2), categoria: "mercado", cartaoId: idCartao },
      { id: gerarId(), descricao: "Uber", valor: 2340, data: somarDias(hoje, -3), categoria: "transporte" },
      { id: gerarId(), descricao: "Cinema", valor: 3200, data: somarDias(hoje, -4), categoria: "lazer", cartaoId: idCartao },
      { id: gerarId(), descricao: "Café", valor: 900, data: hoje, categoria: "comida" },
    ] satisfies GastoDiario[]).filter((g) => competenciaDaData(g.data) === competencia), // só gastos deste mês
    itensDesejo: [
      { id: gerarId(), nome: "Fone bluetooth", valorAlvo: 35000, valorGuardado: 21000, prioridade: "alta", emoji: "🎧", criadoEm: hoje },
      { id: gerarId(), nome: "Viagem pra praia", valorAlvo: 150000, valorGuardado: 30000, prioridade: "media", emoji: "🏖️", criadoEm: hoje },
      { id: gerarId(), nome: "Teclado mecânico", valorAlvo: 42000, valorGuardado: 0, prioridade: "baixa", emoji: "⌨️", criadoEm: hoje },
    ],
    checkinsSemGasto: [somarDias(hoje, -5), somarDias(hoje, -6)],
  };
}
