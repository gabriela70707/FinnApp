"use client";

/**
 * Navegação principal: barra lateral no desktop e barra inferior no celular.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSair } from "@/components/modules/auth/useSair";
import { cx } from "@/lib/classes";

/** Itens do menu. Para criar uma nova aba, basta adicionar aqui. */
export const ITENS_MENU = [
  { href: "/inicio", rotulo: "Início", emoji: "🏠" },
  { href: "/entradas", rotulo: "Entradas", emoji: "💸" },
  { href: "/contas", rotulo: "Contas", emoji: "🧾" },
  { href: "/gastos", rotulo: "Gastos", emoji: "🍔" },
  { href: "/desejos", rotulo: "Desejos", emoji: "🎯" },
  { href: "/conquistas", rotulo: "Troféus", emoji: "🏅" },
] as const;

export function Navegacao() {
  const caminho = usePathname();
  const { sair, saindo } = useSair();

  return (
    <nav
      aria-label="Menu principal"
      className={cx(
        // Celular: barra fixa embaixo
        "fixed inset-x-0 bottom-0 z-40 border-t-2 border-tinta bg-white px-2 pb-[env(safe-area-inset-bottom)]",
        // Desktop: barra lateral
        "md:inset-y-0 md:left-0 md:right-auto md:w-60 md:border-t-0 md:border-r-2 md:bg-creme md:px-4 md:py-6",
      )}
    >
      <Link href="/inicio" className="mb-8 hidden items-center gap-2 px-2 md:flex">
        <span className="grid size-10 place-items-center rounded-xl border-2 border-tinta bg-limao text-xl shadow-dura-sm">
          🪙
        </span>
        <span className="font-display text-2xl font-extrabold">FinnApp</span>
      </Link>

      <ul className="flex justify-between md:flex-col md:gap-2">
        {ITENS_MENU.map((item) => {
          const ativo = caminho?.startsWith(item.href) ?? false;
          return (
            <li key={item.href} className="flex-1 md:flex-none">
              <Link
                href={item.href}
                aria-current={ativo ? "page" : undefined}
                className={cx(
                  "flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold transition-all",
                  "md:flex-row md:gap-3 md:border-2 md:px-3 md:py-2.5 md:text-base",
                  ativo
                    ? "text-roxo md:border-tinta md:bg-white md:text-tinta md:shadow-dura-sm"
                    : "text-tinta/70 md:border-transparent hover:text-tinta md:hover:bg-white/60",
                )}
              >
                <span className={cx("text-xl", ativo && "animate-balancar")} aria-hidden>
                  {item.emoji}
                </span>
                {item.rotulo}
              </Link>
            </li>
          );
        })}
      </ul>

      {/* Sair (só no desktop; no celular fica no cartão "Sua conta" em Troféus) */}
      <button
        type="button"
        onClick={sair}
        disabled={saindo}
        className="absolute inset-x-4 bottom-6 hidden items-center gap-3 rounded-2xl px-3 py-2.5 font-bold text-tinta/60 transition-colors hover:bg-white/60 hover:text-tinta disabled:opacity-50 md:flex"
      >
        <span className="text-xl" aria-hidden>👋</span>
        {saindo ? "Saindo..." : "Sair"}
      </button>
    </nav>
  );
}
