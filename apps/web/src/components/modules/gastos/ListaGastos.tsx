"use client";

/**
 * Lista dos gastos do mês selecionado, agrupados por dia (mais recentes primeiro),
 * e um resumo por categoria.
 */
import { competenciaDaData, formatarMoeda, somar, type GastoDiario } from "@finnapp/shared";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";
import { CATEGORIAS_GASTO } from "@/lib/categorias";
import { diaMes } from "@/lib/datas";

/** Agrupa os gastos por data, do dia mais recente para o mais antigo. */
function agruparPorDia(gastos: GastoDiario[]): Array<[string, GastoDiario[]]> {
  const grupos = new Map<string, GastoDiario[]>();
  for (const gasto of gastos) {
    grupos.set(gasto.data, [...(grupos.get(gasto.data) ?? []), gasto]);
  }
  return [...grupos.entries()].sort(([a], [b]) => b.localeCompare(a));
}

export function ListaGastos() {
  const { estado, competencia, hoje } = useFinancas();
  const { remover } = useAcoes();

  const gastosDoMes = estado.gastosDiarios.filter((g) => competenciaDaData(g.data) === competencia);
  const nomesCartoes = new Map(estado.cartoes.map((c) => [c.id, c.nome]));

  if (gastosDoMes.length === 0) {
    return (
      <Cartao>
        <EstadoVazio emoji="🍃" titulo="Nenhum gasto neste mês" texto="Mês tranquilo até agora. Será que dura?" />
      </Cartao>
    );
  }

  return (
    <Cartao className="flex flex-col gap-4">
      <TituloCartao>Histórico do mês</TituloCartao>
      {agruparPorDia(gastosDoMes).map(([data, gastos]) => (
        <section key={data} className="flex flex-col gap-2">
          <h3 className="flex justify-between border-b-2 border-dashed border-tinta/20 pb-1 text-sm font-bold text-tinta/70">
            <span>{data === hoje ? "Hoje" : diaMes(data)}</span>
            <span>{formatarMoeda(somar(gastos, (g) => g.valor))}</span>
          </h3>
          <ul className="flex flex-col gap-1.5">
            {gastos.map((gasto) => (
              <li key={gasto.id} className="group flex items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-tinta/5">
                <span className="text-xl" aria-hidden>
                  {CATEGORIAS_GASTO[gasto.categoria].emoji}
                </span>
                <span className="flex-1 truncate">
                  {gasto.descricao}
                  {gasto.cartaoId && (
                    <span className="ml-1.5 rounded-full bg-ceu-claro px-1.5 py-0.5 text-[11px] font-bold">
                      💳 {nomesCartoes.get(gasto.cartaoId) ?? "cartão"}
                    </span>
                  )}
                </span>
                <span className="font-display font-bold">{formatarMoeda(gasto.valor)}</span>
                <button
                  type="button"
                  onClick={() => remover("gastosDiarios", gasto.id, gasto.descricao)}
                  aria-label={`Remover ${gasto.descricao}`}
                  className="cursor-pointer rounded-lg px-1.5 text-tinta/40 hover:bg-rosa-claro hover:text-perigo"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Cartao>
  );
}

/** Ranking de categorias do mês, com barras proporcionais. */
export function GastosPorCategoria() {
  const { resumo } = useFinancas();
  const categorias = Object.entries(resumo.gastosDiarios.porCategoria)
    .map(([chave, valor]) => ({ chave: chave as keyof typeof CATEGORIAS_GASTO, valor: valor ?? 0 }))
    .sort((a, b) => b.valor - a.valor);

  if (categorias.length === 0) return null;
  const maior = categorias[0].valor;

  return (
    <Cartao cor="lavanda" className="flex flex-col gap-3">
      <TituloCartao>Pra onde foi?</TituloCartao>
      <ul className="flex flex-col gap-2.5">
        {categorias.map(({ chave, valor }) => (
          <li key={chave} className="flex flex-col gap-1">
            <div className="flex justify-between text-sm font-bold">
              <span>
                {CATEGORIAS_GASTO[chave].emoji} {CATEGORIAS_GASTO[chave].rotulo}
              </span>
              <span>{formatarMoeda(valor)}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full border-2 border-tinta bg-white">
              <div className="h-full bg-roxo" style={{ width: `${(valor / maior) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="text-xs font-bold text-tinta/60">
        Média: {formatarMoeda(resumo.gastosDiarios.mediaPorDia)} por dia
      </p>
    </Cartao>
  );
}
