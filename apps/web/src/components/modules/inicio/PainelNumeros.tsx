"use client";

/**
 * Os quatro números principais do mês: entra, falta, sobra e "pode gastar por dia".
 */
import { formatarMoeda } from "@finnapp/shared";
import { Cartao, type CorCartao } from "@/components/ui/Cartao";
import { useFinancas } from "@/estado/FinancasProvider";
import { cx } from "@/lib/classes";

interface BlocoNumeroProps {
  emoji: string;
  rotulo: string;
  valor: string;
  detalhe: string;
  cor: CorCartao;
  negativo?: boolean;
}

function BlocoNumero({ emoji, rotulo, valor, detalhe, cor, negativo }: BlocoNumeroProps) {
  return (
    <Cartao cor={cor} className="flex flex-col gap-1 p-4">
      <p className="text-sm font-bold">
        <span aria-hidden>{emoji}</span> {rotulo}
      </p>
      <p className={cx("font-display text-2xl font-extrabold sm:text-3xl", negativo && "text-perigo")}>{valor}</p>
      <p className="text-xs text-tinta/70">{detalhe}</p>
    </Cartao>
  );
}

export function PainelNumeros() {
  const { resumo, ehMesAtual } = useFinancas();
  const sobraNegativa = resumo.oQueSobra < 0;
  const qtdPendentes = resumo.oQueFalta.itens.length;

  return (
    <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
      <BlocoNumero
        emoji="💸"
        rotulo="Entra"
        valor={formatarMoeda(resumo.entradas.total)}
        detalhe={`${formatarMoeda(resumo.entradas.extras)} de bicos`}
        cor="menta"
      />
      <BlocoNumero
        emoji="⏳"
        rotulo="O que falta pagar"
        valor={formatarMoeda(resumo.oQueFalta.total)}
        detalhe={qtdPendentes === 0 ? "Tudo pago! 🙌" : `${qtdPendentes} ${qtdPendentes === 1 ? "conta" : "contas"} na fila`}
        cor="rosa"
      />
      <BlocoNumero
        emoji={sobraNegativa ? "🚨" : "🪙"}
        rotulo="O que sobra"
        valor={formatarMoeda(resumo.oQueSobra)}
        detalhe="depois de contas e gastos"
        cor="limao"
        negativo={sobraNegativa}
      />
      <BlocoNumero
        emoji="📅"
        rotulo="Pode gastar por dia"
        valor={formatarMoeda(resumo.orcamentoDiario)}
        detalhe={
          ehMesAtual
            ? `pelos próximos ${resumo.diasRestantes} ${resumo.diasRestantes === 1 ? "dia" : "dias"}`
            : resumo.diasRestantes === 0
              ? "mês encerrado"
              : `ao longo de ${resumo.diasRestantes} dias`
        }
        cor="ceu"
      />
    </div>
  );
}
