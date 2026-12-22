import type { Metadata } from "next";
import { ComDados } from "@/estado/FinancasProvider";
import { CartaoConta } from "@/components/modules/auth/CartaoConta";
import { GradeConquistas, ZonaDePerigo } from "@/components/modules/conquistas/GradeConquistas";
import { InstalarApp } from "@/components/modules/instalar/InstalarApp";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";

export const metadata: Metadata = { title: "Troféus · FinnApp" };

/** Conquistas, sequência de dias e configurações. */
export default function PaginaConquistas() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina emoji="🏅" titulo="Troféus" subtitulo="Cada passo conta. Literalmente." />
      <ComDados>
        <GradeConquistas />
        <CartaoConta />
        <InstalarApp />
        <ZonaDePerigo />
      </ComDados>
    </div>
  );
}
