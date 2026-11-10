import type { Metadata } from "next";
import { ComDados } from "@/estado/FinancasProvider";
import { SeletorMes } from "@/components/modules/layout/SeletorMes";
import { PainelInicio } from "@/components/modules/inicio/PainelInicio";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";

export const metadata: Metadata = { title: "Início · FinnApp" };

/** Painel inicial: humor do mês, números principais e o que falta pagar. */
export default function PaginaInicio() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina emoji="🏠" titulo="Seu mês" subtitulo="Tudo que importa, num olhar só.">
        <SeletorMes />
      </CabecalhoPagina>
      <ComDados>
        <PainelInicio />
      </ComDados>
    </div>
  );
}
