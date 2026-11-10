"use client";

/**
 * "Pra onde vai o dinheiro": uma barra única dividida em fatias
 * (já pago, falta pagar, gastos do dia a dia e sobra).
 */
import { formatarMoeda, somar } from "@finnapp/shared";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { useFinancas } from "@/estado/FinancasProvider";

export function BarraDoMes() {
  const { resumo } = useFinancas();

  // Usa os CUSTOS do mês (compromissos), não o "o que falta": este inclui a fatura
  // do cartão, cujas compras já estão em "gastos do dia a dia" (contaria duas vezes).
  const jaPago = somar(
    resumo.compromissos.itens.filter((c) => c.pago),
    (c) => c.valor,
  );
  const aPagar = resumo.compromissos.total - jaPago;
  const fatias = [
    { rotulo: "Contas pagas", valor: jaPago, cor: "bg-roxo" },
    { rotulo: "Falta pagar", valor: aPagar, cor: "bg-rosa" },
    { rotulo: "Gastos do dia a dia", valor: resumo.gastosDiarios.total, cor: "bg-laranja" },
    { rotulo: "Sobra", valor: Math.max(0, resumo.oQueSobra), cor: "bg-menta" },
  ].filter((f) => f.valor > 0);

  // Base da barra: o maior entre entradas e saídas (se gastou mais do que ganhou, a barra "transborda")
  const base = Math.max(resumo.entradas.total, somar(fatias, (f) => f.valor));
  if (base === 0) return null;

  const usoPercentual = resumo.entradas.total > 0
    ? Math.round(((resumo.compromissos.total + resumo.gastosDiarios.total) / resumo.entradas.total) * 100)
    : 100;

  return (
    <Cartao className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <TituloCartao>Pra onde vai a grana</TituloCartao>
        <span className="text-sm font-bold text-tinta/70">{usoPercentual}% das entradas comprometido</span>
      </div>

      <div className="flex h-8 w-full overflow-hidden rounded-full border-2 border-tinta bg-white" aria-hidden>
        {fatias.map((f) => (
          <div
            key={f.rotulo}
            className={`${f.cor} h-full border-r-2 border-tinta transition-[width] duration-700 last:border-r-0`}
            style={{ width: `${(f.valor / base) * 100}%` }}
          />
        ))}
      </div>

      {/* Legenda: também é a versão acessível do gráfico */}
      <ul className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
        {fatias.map((f) => (
          <li key={f.rotulo} className="flex items-center gap-2">
            <span className={`size-3.5 shrink-0 rounded-full border-2 border-tinta ${f.cor}`} aria-hidden />
            <span>
              <span className="block text-xs text-tinta/70">{f.rotulo}</span>
              <span className="font-bold">{formatarMoeda(f.valor)}</span>
            </span>
          </li>
        ))}
      </ul>
    </Cartao>
  );
}
