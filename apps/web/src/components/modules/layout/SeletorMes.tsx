"use client";

/**
 * Seletor do mês exibido (◀ Novembro 2026 ▶), compartilhado por todas as telas.
 */
import { useFinancasOpcional } from "@/estado/FinancasProvider";
import { nomeDaCompetencia } from "@/lib/datas";

export function SeletorMes() {
  const financas = useFinancasOpcional();
  // Enquanto os dados carregam, não há mês definido (fica no cabeçalho sem quebrar a página)
  if (!financas) return null;
  const { competencia, navegarMes, ehMesAtual, voltarParaMesAtual } = financas;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center rounded-2xl border-2 border-tinta bg-white shadow-dura-sm">
        <button
          type="button"
          onClick={() => navegarMes(-1)}
          aria-label="Mês anterior"
          className="cursor-pointer rounded-l-2xl px-3 py-2 font-bold hover:bg-limao-claro"
        >
          ◀
        </button>
        <span className="min-w-36 px-2 text-center font-display font-bold" aria-live="polite">
          {nomeDaCompetencia(competencia)}
        </span>
        <button
          type="button"
          onClick={() => navegarMes(1)}
          aria-label="Próximo mês"
          className="cursor-pointer rounded-r-2xl px-3 py-2 font-bold hover:bg-limao-claro"
        >
          ▶
        </button>
      </div>
      {!ehMesAtual && (
        <button
          type="button"
          onClick={voltarParaMesAtual}
          className="cursor-pointer text-sm font-bold text-roxo underline underline-offset-4"
        >
          Voltar pra hoje
        </button>
      )}
    </div>
  );
}
