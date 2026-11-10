/**
 * Coração do app: monta o RESUMO DO MÊS com os feedbacks
 * "o que falta", "o que sobra" e "gastos diários".
 *
 * Funções puras: recebem os dados e devolvem o resultado, sem acessar banco.
 * Assim podem ser usadas tanto na API quanto no front (e são fáceis de testar).
 */
import type { Centavos, Competencia, DataISO, Id } from "../tipos/comum";
import type {
  CategoriaGasto,
  CartaoCredito,
  ContaFixa,
  GastoDiario,
  PagamentoFatura,
  PagamentoContaFixa,
  Parcelamento,
} from "../tipos/despesas";
import type { GanhoExtra, RendaFixa } from "../tipos/receitas";
import { competenciaDaData, diasDecorridosNoMes, diasRestantesNoMes } from "../utils/datas";
import { somar } from "../utils/dinheiro";
import { calcularFatura } from "./cartoes";
import { numeroParcelaNaCompetencia, parcelaEstaPaga } from "./parcelamentos";

/** Todos os dados do usuário necessários para calcular o resumo. */
export interface DadosFinanceiros {
  rendasFixas: RendaFixa[];
  ganhosExtras: GanhoExtra[];
  contasFixas: ContaFixa[];
  pagamentosContas: PagamentoContaFixa[];
  cartoes: CartaoCredito[];
  pagamentosFaturas: PagamentoFatura[];
  parcelamentos: Parcelamento[];
  gastosDiarios: GastoDiario[];
}

/**
 * Um item a pagar no mês:
 *  - "conta_fixa" e "parcela" são CUSTOS do mês (entram no "o que sobra");
 *  - "fatura" é só um LEMBRETE de pagamento: as compras dela já foram
 *    contadas como gasto/parcela, então ela aparece apenas no "o que falta".
 */
export interface Compromisso {
  tipo: "conta_fixa" | "parcela" | "fatura";
  referenciaId: Id; // id da ContaFixa, do Parcelamento ou do CartaoCredito
  descricao: string;
  valor: Centavos; // valor real (se pago) ou previsto (se pendente)
  diaVencimento: number;
  pago: boolean;
  numeroParcela?: number; // só para parcelas, ex.: 3
  totalParcelas?: number; // só para parcelas, ex.: 12 => "3/12"
  cartaoId?: Id; // parcela feita no cartão (é paga junto com a fatura)
}

export interface ResumoMensal {
  competencia: Competencia;
  entradas: {
    rendaFixa: Centavos;
    extras: Centavos;
    total: Centavos;
  };
  /** Custos do mês: contas fixas + parcelas (inclusive as do cartão). */
  compromissos: {
    itens: Compromisso[];
    total: Centavos;
  };
  /**
   * O QUE FALTA PAGAR no mês: contas e parcelas pendentes fora do cartão
   * + faturas de cartão pendentes (que já incluem as parcelas do cartão).
   */
  oQueFalta: {
    itens: Compromisso[];
    total: Centavos;
  };
  /** GASTOS DIÁRIOS do mês. */
  gastosDiarios: {
    total: Centavos;
    porCategoria: Partial<Record<CategoriaGasto, Centavos>>;
    mediaPorDia: Centavos;
  };
  /** O QUE SOBRA: entradas - compromissos - gastos diários (pode ser negativo). */
  oQueSobra: Centavos;
  /** Quanto dá para gastar por dia até o fim do mês sem ficar no vermelho. */
  orcamentoDiario: Centavos;
  diasRestantes: number;
}

/* ------------------------------------------------------------------ */
/* Blocos internos do cálculo (cada um com uma única responsabilidade) */
/* ------------------------------------------------------------------ */

function calcularEntradas(dados: DadosFinanceiros, competencia: Competencia) {
  const rendaFixa = somar(
    dados.rendasFixas.filter((r) => r.ativa),
    (r) => r.valor,
  );
  const extras = somar(
    dados.ganhosExtras.filter((g) => competenciaDaData(g.data) === competencia),
    (g) => g.valor,
  );
  return { rendaFixa, extras, total: rendaFixa + extras };
}

function compromissosDeContasFixas(
  dados: DadosFinanceiros,
  competencia: Competencia,
): Compromisso[] {
  return dados.contasFixas
    .filter((conta) => conta.ativa)
    .map((conta) => {
      const pagamento = dados.pagamentosContas.find(
        (p) => p.contaFixaId === conta.id && p.competencia === competencia,
      );
      return {
        tipo: "conta_fixa",
        referenciaId: conta.id,
        descricao: conta.nome,
        // Se já pagou, usa o valor real; senão, usa a média como previsão
        valor: pagamento?.valorPago ?? conta.valorMedio,
        diaVencimento: conta.diaVencimento,
        pago: pagamento !== undefined,
      };
    });
}

function compromissosDeParcelas(
  dados: DadosFinanceiros,
  competencia: Competencia,
): Compromisso[] {
  return dados.parcelamentos.flatMap((parcelamento): Compromisso[] => {
    const numeroParcela = numeroParcelaNaCompetencia(parcelamento, competencia);
    if (numeroParcela === null) return []; // sem parcela neste mês

    return [
      {
        tipo: "parcela",
        referenciaId: parcelamento.id,
        descricao: parcelamento.descricao,
        valor: parcelamento.valorParcela,
        diaVencimento: parcelamento.diaVencimento,
        pago: parcelaEstaPaga(parcelamento, numeroParcela),
        numeroParcela,
        totalParcelas: parcelamento.totalParcelas,
        cartaoId: parcelamento.cartaoId,
      },
    ];
  });
}

/** Faturas que vencem no mês (só as que têm algum valor), como lembretes de pagamento. */
function faturasDoMes(dados: DadosFinanceiros, competencia: Competencia): Compromisso[] {
  return dados.cartoes.flatMap((cartao): Compromisso[] => {
    const fatura = calcularFatura(cartao, dados, competencia);
    if (fatura.total === 0 && !fatura.paga) return [];
    return [
      {
        tipo: "fatura",
        referenciaId: cartao.id,
        descricao: `Fatura ${cartao.nome}`,
        valor: fatura.pagamento?.valorPago ?? fatura.total,
        diaVencimento: Number(fatura.vencimento.slice(8, 10)),
        pago: fatura.paga,
      },
    ];
  });
}

/** Parcela de um cartão que ainda existe (cartão apagado = parcela volta a ser paga à parte). */
function ehParcelaDeCartao(item: Compromisso, dados: DadosFinanceiros): boolean {
  return item.tipo === "parcela" && dados.cartoes.some((c) => c.id === item.cartaoId);
}

function calcularGastosDiarios(
  dados: DadosFinanceiros,
  competencia: Competencia,
  hoje: DataISO,
) {
  const gastosDoMes = dados.gastosDiarios.filter(
    (g) => competenciaDaData(g.data) === competencia,
  );

  const porCategoria: Partial<Record<CategoriaGasto, Centavos>> = {};
  for (const gasto of gastosDoMes) {
    porCategoria[gasto.categoria] = (porCategoria[gasto.categoria] ?? 0) + gasto.valor;
  }

  const total = somar(gastosDoMes, (g) => g.valor);
  const diasDecorridos = diasDecorridosNoMes(competencia, hoje);

  return {
    total,
    porCategoria,
    mediaPorDia: diasDecorridos > 0 ? Math.round(total / diasDecorridos) : 0,
  };
}

/* ------------------------------------------------------------------ */
/* Função principal                                                    */
/* ------------------------------------------------------------------ */

/**
 * Calcula o resumo financeiro de um mês.
 * @param dados       Todos os registros do usuário.
 * @param competencia Mês a ser analisado ("AAAA-MM").
 * @param hoje        Data atual ("AAAA-MM-DD"), recebida por parâmetro para facilitar testes.
 */
export function calcularResumoMensal(
  dados: DadosFinanceiros,
  competencia: Competencia,
  hoje: DataISO,
): ResumoMensal {
  const entradas = calcularEntradas(dados, competencia);

  // Ordena por vencimento para a UI mostrar "o que vence primeiro"
  const itensCompromisso = [
    ...compromissosDeContasFixas(dados, competencia),
    ...compromissosDeParcelas(dados, competencia),
  ].sort((a, b) => a.diaVencimento - b.diaVencimento);

  const totalCompromissos = somar(itensCompromisso, (c) => c.valor);
  // "O que falta": parcelas do cartão saem da lista (vão pela fatura) e as faturas entram
  const pendentes = [
    ...itensCompromisso.filter((c) => !c.pago && !ehParcelaDeCartao(c, dados)),
    ...faturasDoMes(dados, competencia).filter((f) => !f.pago),
  ].sort((a, b) => a.diaVencimento - b.diaVencimento);
  const gastosDiarios = calcularGastosDiarios(dados, competencia, hoje);

  const oQueSobra = entradas.total - totalCompromissos - gastosDiarios.total;
  const diasRestantes = diasRestantesNoMes(competencia, hoje);

  return {
    competencia,
    entradas,
    compromissos: { itens: itensCompromisso, total: totalCompromissos },
    oQueFalta: { itens: pendentes, total: somar(pendentes, (c) => c.valor) },
    gastosDiarios,
    oQueSobra,
    // Sem saldo positivo ou sem dias restantes, não há orçamento diário
    orcamentoDiario:
      oQueSobra > 0 && diasRestantes > 0 ? Math.floor(oQueSobra / diasRestantes) : 0,
    diasRestantes,
  };
}
