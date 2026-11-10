/**
 * Botão com efeito de "apertar" (a sombra some e o botão desce ao clicar).
 */
import type { ButtonHTMLAttributes } from "react";
import { cx } from "@/lib/classes";

type Variante = "primario" | "sucesso" | "destaque" | "perigo" | "neutro" | "fantasma";
type Tamanho = "pequeno" | "medio" | "grande";

const VARIANTES: Record<Variante, string> = {
  primario: "bg-roxo text-white",
  sucesso: "bg-menta text-tinta",
  destaque: "bg-limao text-tinta",
  perigo: "bg-perigo text-white",
  neutro: "bg-white text-tinta",
  fantasma: "bg-transparent text-tinta border-transparent shadow-none hover:bg-tinta/5",
};

const TAMANHOS: Record<Tamanho, string> = {
  pequeno: "px-3 py-1.5 text-sm rounded-xl",
  medio: "px-4 py-2.5 text-sm rounded-2xl",
  grande: "px-6 py-3.5 text-base rounded-2xl",
};

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  tamanho?: Tamanho;
}

export function Botao({
  variante = "primario",
  tamanho = "medio",
  className,
  type = "button",
  ...resto
}: BotaoProps) {
  return (
    <button
      type={type}
      className={cx(
        "inline-flex items-center justify-center gap-2 border-2 border-tinta font-bold",
        "shadow-dura-sm transition-all duration-100 cursor-pointer select-none",
        "hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0",
        "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-roxo",
        VARIANTES[variante],
        TAMANHOS[tamanho],
        className,
      )}
      {...resto}
    />
  );
}
