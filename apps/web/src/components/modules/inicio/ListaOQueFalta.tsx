"use client";

/**
 * "O que falta": compromissos pendentes do mês, em ordem de vencimento,
 * com botão de pagamento rápido (conta fixa usa o valor médio;
 * para informar o valor exato, use a aba Contas). Parcelas feitas no
 * cartão não aparecem soltas: entram na linha da fatura do cartão.
 */
import { formatarMoeda, type Compromisso } from "@finnapp/shared";
import Link from "next/link";
import { Botao } from "@/components/ui/Botao";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";
import { cx } from "@/lib/classes";

/** Como cada tipo de compromisso aparece na lista. */
const ROTULO_TIPO: Record<Compromisso["tipo"], string> = {
  conta_fixa: "Conta fixa",
  parcela: "Parcela",
  fatura: "Fatura do cartão",
};

export function ListaOQueFalta() {
  const { resumo, estado, hoje, ehMesAtual } = useFinancas();
  const { pagarConta, alternarParcela, pagarFatura } = useAcoes();
  const diaHoje = Number(hoje.slice(8, 10));

  function pagar(item: Compromisso) {
    if (item.tipo === "conta_fixa") {
      const conta = estado.contasFixas.find((c) => c.id === item.referenciaId);
      if (conta) pagarConta(conta, conta.valorMedio);
    } else if (item.tipo === "fatura") {
      const cartao = estado.cartoes.find((c) => c.id === item.referenciaId);
      if (cartao) pagarFatura(cartao);
    } else {
      const parcelamento = estado.parcelamentos.find((p) => p.id === item.referenciaId);
      if (parcelamento && item.numeroParcela) alternarParcela(parcelamento, item.numeroParcela);
    }
  }

  return (
    <Cartao className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-2">
        <TituloCartao>⏳ O que falta pagar</TituloCartao>
        <Link href="/contas" className="text-sm font-bold text-roxo underline underline-offset-4">
          Ver todas
        </Link>
      </div>

      {resumo.oQueFalta.itens.length === 0 ? (
        <EstadoVazio
          emoji={resumo.compromissos.itens.length > 0 ? "🙌" : "📭"}
          titulo={resumo.compromissos.itens.length > 0 ? "Tudo pago neste mês!" : "Nenhuma conta cadastrada"}
          texto={resumo.compromissos.itens.length > 0 ? "Pode respirar aliviado(a)." : "Cadastre suas contas fixas e parcelados."}
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {resumo.oQueFalta.itens.map((item) => {
            // Só faz sentido falar em "atrasada" no mês atual
            const atrasada = ehMesAtual && item.diaVencimento < diaHoje;
            const venceHoje = ehMesAtual && item.diaVencimento === diaHoje;
            return (
              <li
                key={`${item.tipo}-${item.referenciaId}`}
                className={cx(
                  "flex items-center gap-3 rounded-2xl border-2 border-tinta px-3 py-2.5",
                  atrasada ? "bg-rosa-claro" : "bg-white",
                )}
              >
                <span
                  className={cx(
                    "grid size-11 shrink-0 place-items-center rounded-xl border-2 border-tinta text-center font-display text-sm font-extrabold leading-none",
                    atrasada ? "bg-perigo text-white" : venceHoje ? "bg-limao" : "bg-lavanda",
                  )}
                >
                  {item.diaVencimento}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">
                    {item.descricao}
                    {item.tipo === "parcela" && (
                      <span className="ml-1.5 text-xs text-tinta/60">
                        {item.numeroParcela}/{item.totalParcelas}
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-tinta/60">
                    {atrasada ? "⚠️ Venceu!" : venceHoje ? "Vence hoje" : ROTULO_TIPO[item.tipo]}
                  </p>
                </div>
                <span className="font-display font-bold">{formatarMoeda(item.valor)}</span>
                <Botao variante="sucesso" tamanho="pequeno" onClick={() => pagar(item)}>
                  Paguei
                </Botao>
              </li>
            );
          })}
        </ul>
      )}
    </Cartao>
  );
}
