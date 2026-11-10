import type { Metadata } from "next";
import { ComDados } from "@/estado/FinancasProvider";
import { ListaDesejos } from "@/components/modules/desejos/ListaDesejos";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";

export const metadata: Metadata = { title: "Desejos · FinnApp" };

/** Aba separada de planejamento de compras (lista de desejos). */
export default function PaginaDesejos() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina emoji="🎯" titulo="Lista de desejos" subtitulo="Planeje, junte e conquiste." />
      <ComDados>
        <ListaDesejos />
      </ComDados>
    </div>
  );
}
