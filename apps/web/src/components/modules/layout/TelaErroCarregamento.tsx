/**
 * Tela exibida quando os dados não puderam ser carregados da API.
 */
import { Mascote } from "@/components/modules/mascote/Mascote";
import { Botao } from "@/components/ui/Botao";

interface TelaErroCarregamentoProps {
  mensagem: string;
  aoTentarDeNovo: () => void;
}

export function TelaErroCarregamento({ mensagem, aoTentarDeNovo }: TelaErroCarregamentoProps) {
  return (
    <div className="grid min-h-[70vh] place-items-center" role="alert">
      <div className="flex max-w-sm flex-col items-center gap-4 text-center">
        <Mascote nivel="no_vermelho" tamanho={96} />
        <p className="font-display text-xl font-bold">Ih, não consegui buscar seus dados</p>
        <p className="text-sm text-tinta/70">{mensagem}</p>
        <Botao onClick={aoTentarDeNovo}>Tentar de novo</Botao>
      </div>
    </div>
  );
}
