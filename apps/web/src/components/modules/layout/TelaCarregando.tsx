/**
 * Tela exibida enquanto os dados são carregados do armazenamento.
 */
import { Mascote } from "@/components/modules/mascote/Mascote";

export function TelaCarregando() {
  return (
    <div className="grid min-h-[70vh] place-items-center" role="status">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-pulinho">
          <Mascote nivel="de_boa" tamanho={96} />
        </div>
        <p className="font-display text-lg font-bold">Contando as moedinhas...</p>
      </div>
    </div>
  );
}
