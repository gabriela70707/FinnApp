"use client";

/**
 * Monta a tela inicial: boas-vindas (sem dados) ou o painel completo do mês.
 */
import { FormGasto } from "@/components/modules/gastos/FormGasto";
import { MedidorHoje } from "@/components/modules/gastos/MedidorHoje";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { useFinancas } from "@/estado/FinancasProvider";
import { BarraDoMes } from "./BarraDoMes";
import { BoasVindas } from "./BoasVindas";
import { CartaoHumor } from "./CartaoHumor";
import { ListaOQueFalta } from "./ListaOQueFalta";
import { PainelNumeros } from "./PainelNumeros";

export function PainelInicio() {
  const { estado, ehMesAtual } = useFinancas();

  const semNadaCadastrado =
    estado.rendasFixas.length === 0 &&
    estado.ganhosExtras.length === 0 &&
    estado.contasFixas.length === 0 &&
    estado.cartoes.length === 0 &&
    estado.parcelamentos.length === 0 &&
    estado.gastosDiarios.length === 0;

  if (semNadaCadastrado) return <BoasVindas />;

  return (
    <div className="flex flex-col gap-5">
      <CartaoHumor />
      <PainelNumeros />
      <BarraDoMes />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <ListaOQueFalta />
        <div className="flex flex-col gap-5">
          <MedidorHoje />
          {ehMesAtual && (
            <Cartao className="flex flex-col gap-3">
              <TituloCartao>⚡ Registro rápido</TituloCartao>
              <FormGasto />
            </Cartao>
          )}
        </div>
      </div>
    </div>
  );
}
