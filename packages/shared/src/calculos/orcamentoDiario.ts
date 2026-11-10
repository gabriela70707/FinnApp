/**
 * ORÇAMENTO DE HOJE: quanto o usuário pode gastar hoje para chegar
 * ao fim do mês sem ficar no vermelho, e quanto disso já usou.
 */
import type { Centavos, DataISO } from "../tipos/comum";
import type { GastoDiario } from "../tipos/despesas";
import { competenciaDaData } from "../utils/datas";
import { somar } from "../utils/dinheiro";
import type { ResumoMensal } from "./resumoMensal";

export interface OrcamentoDeHoje {
  limite: Centavos; // quanto dá para gastar hoje
  gastoHoje: Centavos; // quanto já foi gasto hoje
  restante: Centavos; // limite - gastoHoje (negativo = estourou)
  percentualUsado: number; // 0 a 100+ (pode passar de 100)
}

/**
 * Retorna `null` se o resumo não for do mês atual
 * (não faz sentido falar em "hoje" num mês passado ou futuro).
 */
export function calcularOrcamentoDeHoje(
  resumo: ResumoMensal,
  gastosDiarios: readonly GastoDiario[],
  hoje: DataISO,
): OrcamentoDeHoje | null {
  if (competenciaDaData(hoje) !== resumo.competencia || resumo.diasRestantes === 0) {
    return null;
  }

  const gastoHoje = somar(
    gastosDiarios.filter((g) => g.data === hoje),
    (g) => g.valor,
  );

  // A sobra já desconta o que foi gasto hoje; devolvemos esse valor
  // para dividir o "bolo" do dia de hoje em diante de forma justa.
  const saldoAntesDeHoje = resumo.oQueSobra + gastoHoje;
  const limite = Math.max(0, Math.floor(saldoAntesDeHoje / resumo.diasRestantes));

  return {
    limite,
    gastoHoje,
    restante: limite - gastoHoje,
    percentualUsado: limite > 0 ? Math.round((gastoHoje / limite) * 100) : gastoHoje > 0 ? 100 : 0,
  };
}
