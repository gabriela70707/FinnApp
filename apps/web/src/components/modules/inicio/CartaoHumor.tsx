"use client";

/**
 * Destaque da tela inicial: o mascote Pila mostrando o "humor" do mês.
 */
import type { NivelHumor } from "@finnapp/shared";
import { Mascote } from "@/components/modules/mascote/Mascote";
import { Cartao, type CorCartao } from "@/components/ui/Cartao";
import { useFinancas } from "@/estado/FinancasProvider";

/** Cor de fundo do cartão para cada humor. */
const COR_POR_HUMOR: Record<NivelHumor, CorCartao> = {
  de_boa: "menta",
  atento: "limao",
  apertado: "rosa",
  no_vermelho: "rosa",
};

export function CartaoHumor() {
  const { humor, sequencia, conquistas } = useFinancas();
  const desbloqueadas = conquistas.filter((c) => c.desbloqueada).length;

  return (
    <Cartao cor={COR_POR_HUMOR[humor.nivel]} className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
      {/* key: reinicia a animação de "balançar" quando o humor muda */}
      <div key={humor.nivel} className="animate-flutuar">
        <Mascote nivel={humor.nivel} tamanho={110} />
      </div>
      <div className="flex flex-1 flex-col gap-2 text-center sm:text-left">
        <p className="text-xs font-bold uppercase tracking-widest text-tinta/60">O Pila diz:</p>
        <h2 className="font-display text-3xl font-extrabold leading-tight">
          {humor.titulo} <span aria-hidden>{humor.emoji}</span>
        </h2>
        <p className="text-tinta/80">{humor.mensagem}</p>
        <div className="mt-1 flex flex-wrap justify-center gap-2 sm:justify-start">
          <span className="rounded-full border-2 border-tinta bg-white px-3 py-1 text-sm font-bold">
            🔥 {sequencia} {sequencia === 1 ? "dia seguido" : "dias seguidos"}
          </span>
          <span className="rounded-full border-2 border-tinta bg-white px-3 py-1 text-sm font-bold">
            🏅 {desbloqueadas}/{conquistas.length} troféus
          </span>
        </div>
      </div>
    </Cartao>
  );
}
