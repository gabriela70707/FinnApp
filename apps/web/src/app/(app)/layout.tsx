/**
 * Layout das telas do app: provedores globais + navegação.
 * O grupo de rotas "(app)" não aparece na URL.
 */
import { CelebracaoProvider } from "@/components/modules/celebracao/CelebracaoProvider";
import { Navegacao } from "@/components/modules/layout/Navegacao";
import { FinancasProvider } from "@/estado/FinancasProvider";

export default function LayoutApp({ children }: { children: React.ReactNode }) {
  return (
    <CelebracaoProvider>
      <Navegacao />
      {/* Espaço para a barra inferior (celular) e lateral (desktop) */}
      <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6 md:pb-10 md:pl-64 md:pr-8 lg:max-w-6xl">
        <FinancasProvider>{children}</FinancasProvider>
      </main>
    </CelebracaoProvider>
  );
}
