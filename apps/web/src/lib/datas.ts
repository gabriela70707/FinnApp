/**
 * Funções de data que dependem do relógio/fuso do navegador.
 * (As regras puras de data ficam no pacote compartilhado.)
 */
import { separarCompetencia, type Competencia, type DataISO } from "@finnapp/shared";

/** Data de hoje no fuso LOCAL do usuário, no formato "AAAA-MM-DD". */
export function dataDeHoje(): DataISO {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${agora.getFullYear()}-${mes}-${dia}`;
}

const NOMES_MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

/** Ex.: "2026-11" => "Novembro 2026". */
export function nomeDaCompetencia(competencia: Competencia): string {
  const { ano, mes } = separarCompetencia(competencia);
  return `${NOMES_MESES[mes - 1]} ${ano}`;
}

/** Ex.: "2026-11" => "nov/26" (versão curta, para a grade de parcelas). */
export function competenciaCurta(competencia: Competencia): string {
  const { ano, mes } = separarCompetencia(competencia);
  return `${NOMES_MESES[mes - 1].slice(0, 3).toLowerCase()}/${String(ano).slice(2)}`;
}

/** Ex.: "2026-11-09" => "09/11". */
export function diaMes(data: DataISO): string {
  return `${data.slice(8, 10)}/${data.slice(5, 7)}`;
}

/** Gera um id único para novos registros. */
export function gerarId(): string {
  return crypto.randomUUID();
}
