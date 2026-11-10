import type { Metadata } from "next";
import { ComDados } from "@/estado/FinancasProvider";
import { ContasFixas } from "@/components/modules/contas/ContasFixas";
import { Cartoes } from "@/components/modules/contas/Cartoes";
import { Parcelamentos } from "@/components/modules/contas/Parcelamentos";
import { SeletorMes } from "@/components/modules/layout/SeletorMes";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";

export const metadata: Metadata = { title: "Contas · FinnApp" };

/** Compromissos do mês: contas fixas, parcelados e cartões de crédito (em seções separadas). */
export default function PaginaContas() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina emoji="🧾" titulo="Contas" subtitulo="Fixas, parceladas e cartões, cada um no seu canto.">
        <SeletorMes />
      </CabecalhoPagina>
      <ComDados>
        <ContasFixas />
        <Parcelamentos />
        <Cartoes />
      </ComDados>
    </div>
  );
}
