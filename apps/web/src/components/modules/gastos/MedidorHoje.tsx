"use client";

/**
 * Medidor do orçamento de HOJE: um "tanque" que esvazia conforme você gasta.
 * Inclui o check-in "hoje não gastei nada", que mantém a sequência viva.
 */
import { formatarMoeda } from "@finnapp/shared";
import { BarraProgresso } from "@/components/ui/BarraProgresso";
import { Botao } from "@/components/ui/Botao";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";

export function MedidorHoje() {
  const { orcamentoHoje, estado, hoje, sequencia } = useFinancas();
  const { alternarCheckinSemGasto } = useAcoes();

  // Medidor só faz sentido no mês atual
  if (!orcamentoHoje) return null;

  const { limite, gastoHoje, restante, percentualUsado } = orcamentoHoje;
  const fezCheckin = estado.checkinsSemGasto.includes(hoje);
  const estourou = restante < 0;

  return (
    <Cartao cor={estourou ? "rosa" : "ceu"} className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-2">
        <TituloCartao>Orçamento de hoje</TituloCartao>
        <span className="rounded-full border-2 border-tinta bg-white px-2.5 py-0.5 text-sm font-bold">
          🔥 {sequencia} {sequencia === 1 ? "dia" : "dias"}
        </span>
      </div>

      <p className="font-display text-4xl font-extrabold">
        {estourou ? `-${formatarMoeda(-restante)}` : formatarMoeda(restante)}
      </p>
      <p className="-mt-2 text-sm text-tinta/70">
        {estourou
          ? "passou do limite de hoje — amanhã a gente compensa"
          : `ainda dá pra gastar hoje (limite: ${formatarMoeda(limite)})`}
      </p>

      <BarraProgresso
        percentual={percentualUsado}
        cor={percentualUsado >= 100 ? "perigo" : percentualUsado >= 75 ? "laranja" : "menta"}
        rotulo="Quanto do orçamento de hoje já foi usado"
      />
      <p className="text-xs font-bold text-tinta/60">
        Gasto hoje: {formatarMoeda(gastoHoje)} ({percentualUsado}%)
      </p>

      {/* Check-in só aparece se não houve gasto hoje */}
      {gastoHoje === 0 && (
        <Botao variante={fezCheckin ? "sucesso" : "neutro"} onClick={alternarCheckinSemGasto}>
          {fezCheckin ? "😮‍💨 Hoje não gastei nada! (feito)" : "😮‍💨 Hoje não gastei nada"}
        </Botao>
      )}
    </Cartao>
  );
}
