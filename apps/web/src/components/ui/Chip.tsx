/**
 * Chip selecionável (ex.: escolher categoria de um gasto com um toque).
 */
import { cx } from "@/lib/classes";

interface ChipProps {
  selecionado: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

export function Chip({ selecionado, onClick, children }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selecionado}
      onClick={onClick}
      className={cx(
        "rounded-full border-2 border-tinta px-3 py-1.5 text-sm font-bold transition-all cursor-pointer",
        selecionado ? "bg-tinta text-creme -translate-y-0.5 shadow-dura-sm" : "bg-white hover:bg-limao-claro",
      )}
    >
      {children}
    </button>
  );
}
