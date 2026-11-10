"use client";

/**
 * Campos de formulário padronizados: texto, dinheiro, número, data e seleção.
 */
import { useId, type InputHTMLAttributes, type SelectHTMLAttributes } from "react";
import { cx } from "@/lib/classes";

const ESTILO_CAMPO =
  "w-full rounded-2xl border-2 border-tinta bg-white px-3.5 py-2.5 text-base " +
  "placeholder:text-tinta/40 focus:outline-none focus:ring-4 focus:ring-roxo/30";

interface RotuloProps {
  rotulo: string;
  dica?: string;
}

/** Envolve um campo com rótulo e dica, ligando o <label> ao input pelo id. */
function ComRotulo({
  rotulo,
  dica,
  id,
  children,
  className,
}: RotuloProps & { id: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cx("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-bold">
        {rotulo}
      </label>
      {children}
      {dica && <span className="text-xs text-tinta/60">{dica}</span>}
    </div>
  );
}

type PropsInput = InputHTMLAttributes<HTMLInputElement> & RotuloProps;

/** Campo de texto/número/data genérico. */
export function Campo({ rotulo, dica, className, ...resto }: PropsInput) {
  const id = useId();
  return (
    <ComRotulo rotulo={rotulo} dica={dica} id={id} className={className}>
      <input id={id} className={ESTILO_CAMPO} {...resto} />
    </ComRotulo>
  );
}

/**
 * Campo de dinheiro: o usuário digita livremente ("12,50", "1.200")
 * e a conversão para centavos é feita por quem usa o componente.
 */
export function CampoDinheiro({ rotulo, dica, className, ...resto }: PropsInput) {
  const id = useId();
  return (
    <ComRotulo rotulo={rotulo} dica={dica} id={id} className={className}>
      <div className="relative">
        <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 font-bold text-tinta/60">
          R$
        </span>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          placeholder="0,00"
          className={cx(ESTILO_CAMPO, "pl-11 font-display font-bold")}
          {...resto}
        />
      </div>
    </ComRotulo>
  );
}

type PropsSelect = SelectHTMLAttributes<HTMLSelectElement> &
  RotuloProps & { opcoes: Array<{ valor: string; rotulo: string }> };

/** Caixa de seleção. */
export function CampoSelecao({ rotulo, dica, opcoes, className, ...resto }: PropsSelect) {
  const id = useId();
  return (
    <ComRotulo rotulo={rotulo} dica={dica} id={id} className={className}>
      <select id={id} className={ESTILO_CAMPO} {...resto}>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
    </ComRotulo>
  );
}
