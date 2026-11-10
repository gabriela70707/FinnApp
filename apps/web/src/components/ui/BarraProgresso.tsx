/**
 * Barra de progresso com borda grossa. Usada em metas, parcelas e orçamento.
 */
import { cx } from "@/lib/classes";

type CorBarra = "menta" | "roxo" | "limao" | "rosa" | "perigo" | "ceu" | "laranja";

const CORES: Record<CorBarra, string> = {
  menta: "bg-menta",
  roxo: "bg-roxo",
  limao: "bg-limao",
  rosa: "bg-rosa",
  perigo: "bg-perigo",
  ceu: "bg-ceu",
  laranja: "bg-laranja",
};

interface BarraProgressoProps {
  percentual: number; // valores fora de 0..100 são limitados
  cor?: CorBarra;
  rotulo: string; // texto para leitores de tela
  altura?: "fina" | "grossa";
}

export function BarraProgresso({ percentual, cor = "menta", rotulo, altura = "grossa" }: BarraProgressoProps) {
  const limitado = Math.min(100, Math.max(0, percentual));
  return (
    <div
      role="progressbar"
      aria-label={rotulo}
      aria-valuenow={Math.round(limitado)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cx(
        "w-full overflow-hidden rounded-full border-2 border-tinta bg-white",
        altura === "grossa" ? "h-5" : "h-3",
      )}
    >
      <div
        className={cx("h-full rounded-full transition-[width] duration-700 ease-out", CORES[cor])}
        style={{ width: `${limitado}%` }}
      />
    </div>
  );
}
