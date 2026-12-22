import type { Metadata } from "next";
import { Suspense } from "react";
import { BotaoEntrarGoogle } from "@/components/modules/auth/BotaoEntrarGoogle";
import { InstalarApp } from "@/components/modules/instalar/InstalarApp";
import { Mascote } from "@/components/modules/mascote/Mascote";
import { Botao } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";

export const metadata: Metadata = { title: "Entrar · FinnApp" };

/** Tela de login (pública). Quem já está logado é levado ao app pelo proxy. */
export default function PaginaEntrar() {
  return (
    <main className="grid min-h-dvh place-items-center px-4 py-10">
      <Cartao className="flex w-full max-w-sm flex-col items-center gap-5 text-center">
        <div className="animate-flutuar">
          <Mascote nivel="de_boa" tamanho={110} />
        </div>
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-3xl font-extrabold">Bora cuidar da grana?</h1>
          <p className="text-sm text-tinta/70">Entra aí que o Pila já tá te esperando.</p>
        </div>
        {/* O botão lê "?proximo" e "?erro" da URL, por isso fica dentro de Suspense */}
        <Suspense fallback={<Botao variante="neutro" tamanho="grande" disabled className="w-full">Entrar com Google</Botao>}>
          <BotaoEntrarGoogle />
        </Suspense>
        <InstalarApp />
        <p className="text-xs text-tinta/50">FinnApp — sua grana sem drama.</p>
      </Cartao>
    </main>
  );
}
