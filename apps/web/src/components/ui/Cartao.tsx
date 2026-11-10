/**
 * Cartão base: borda grossa + sombra dura. Bloco de construção de quase todas as telas.
 */
import type { HTMLAttributes } from "react";
import { cx } from "@/lib/classes";

/** Cores de fundo disponíveis para os cartões. */
export type CorCartao = "branco" | "limao" | "menta" | "rosa" | "ceu" | "lavanda" | "tinta";

const FUNDOS: Record<CorCartao, string> = {
  branco: "bg-white",
  limao: "bg-limao-claro",
  menta: "bg-menta-clara",
  rosa: "bg-rosa-claro",
  ceu: "bg-ceu-claro",
  lavanda: "bg-lavanda",
  tinta: "bg-tinta text-creme",
};

interface CartaoProps extends HTMLAttributes<HTMLDivElement> {
  cor?: CorCartao;
}

export function Cartao({ cor = "branco", className, ...resto }: CartaoProps) {
  return (
    <div
      className={cx(
        "rounded-3xl border-2 border-tinta p-5 shadow-dura animate-surgir",
        FUNDOS[cor],
        className,
      )}
      {...resto}
    />
  );
}

/** Título padrão dentro de um cartão. */
export function TituloCartao({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cx("font-display text-lg font-bold", className)}>{children}</h2>;
}
