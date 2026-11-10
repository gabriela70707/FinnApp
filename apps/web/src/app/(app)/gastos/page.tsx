import type { Metadata } from "next";
import { ComDados } from "@/estado/FinancasProvider";
import { FormGasto } from "@/components/modules/gastos/FormGasto";
import { GastosPorCategoria, ListaGastos } from "@/components/modules/gastos/ListaGastos";
import { MedidorHoje } from "@/components/modules/gastos/MedidorHoje";
import { SeletorMes } from "@/components/modules/layout/SeletorMes";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";

export const metadata: Metadata = { title: "Gastos · FinnApp" };

/** Gastos do dia a dia: registro, orçamento de hoje e histórico. */
export default function PaginaGastos() {
  return (
    <div className="flex flex-col gap-6">
      <CabecalhoPagina emoji="🍔" titulo="Gastos diários" subtitulo="Anotou, controlou.">
        <SeletorMes />
      </CabecalhoPagina>
      <ComDados>
        <div className="grid gap-5 lg:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col gap-5">
            <Cartao className="flex flex-col gap-3">
              <TituloCartao>Novo gasto</TituloCartao>
              <FormGasto comData />
            </Cartao>
            <ListaGastos />
          </div>
          <div className="flex flex-col gap-5">
            <MedidorHoje />
            <GastosPorCategoria />
          </div>
        </div>
      </ComDados>
    </div>
  );
}
