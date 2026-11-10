import type { Metadata } from "next";
import { ComDados } from "@/estado/FinancasProvider";
import { GanhosExtras } from "@/components/modules/entradas/GanhosExtras";
import { RendasFixas } from "@/components/modules/entradas/RendasFixas";
import { SeletorMes } from "@/components/modules/layout/SeletorMes";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";

export const metadata: Metadata = { title: "Entradas · FinnApp" };

/** Entradas de dinheiro: salário fixo e bicos. */
export default function PaginaEntradas() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina emoji="💸" titulo="Entradas" subtitulo="Salário e todos os corres extras.">
        <SeletorMes />
      </CabecalhoPagina>
      <ComDados>
        <RendasFixas />
        <GanhosExtras />
      </ComDados>
    </div>
  );
}
