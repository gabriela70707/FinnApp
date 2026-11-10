"use client";

/**
 * Seção de CONTAS FIXAS (água, luz, internet...).
 * Para o mês selecionado, cada conta pode ser marcada como paga com o valor REAL.
 */
import {
  converterTextoParaCentavos,
  formatarMoeda,
  type CategoriaContaFixa,
  type ContaFixa,
} from "@finnapp/shared";
import { useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { Campo, CampoDinheiro, CampoSelecao } from "@/components/ui/Campos";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Expansivel } from "@/components/ui/Expansivel";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";
import { CATEGORIAS_CONTA_FIXA, listaCategoriasContaFixa } from "@/lib/categorias";
import { cx } from "@/lib/classes";
import { centavosParaTexto } from "@/lib/dinheiroTexto";

function FormContaFixa({ aoSalvar }: { aoSalvar: () => void }) {
  const { adicionarContaFixa } = useAcoes();
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState<CategoriaContaFixa>("luz");
  const [valorTexto, setValorTexto] = useState("");
  const [dia, setDia] = useState("10");

  const valor = converterTextoParaCentavos(valorTexto);
  const diaNumero = Number(dia);
  const valido = valor !== null && valor > 0 && diaNumero >= 1 && diaNumero <= 31;

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!valido || valor === null) return;
    adicionarContaFixa({
      nome: nome.trim() || CATEGORIAS_CONTA_FIXA[categoria].rotulo,
      categoria,
      valorMedio: valor,
      diaVencimento: diaNumero,
      ativa: true,
    });
    aoSalvar();
  }

  return (
    <form onSubmit={enviar} className="grid gap-3 sm:grid-cols-2">
      <CampoSelecao
        rotulo="Tipo"
        value={categoria}
        onChange={(e) => setCategoria(e.target.value as CategoriaContaFixa)}
        opcoes={listaCategoriasContaFixa.map(([chave, info]) => ({ valor: chave, rotulo: `${info.emoji} ${info.rotulo}` }))}
      />
      <Campo
        rotulo="Nome (opcional)"
        placeholder={CATEGORIAS_CONTA_FIXA[categoria].rotulo}
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        maxLength={40}
      />
      <CampoDinheiro
        rotulo="Valor médio por mês"
        dica="Uma estimativa; na hora de pagar você informa o valor real."
        value={valorTexto}
        onChange={(e) => setValorTexto(e.target.value)}
      />
      <Campo rotulo="Dia do vencimento" type="number" min={1} max={31} value={dia} onChange={(e) => setDia(e.target.value)} />
      <Botao type="submit" variante="sucesso" disabled={!valido} className="sm:col-span-2">
        Salvar conta fixa
      </Botao>
    </form>
  );
}

/** Uma linha da lista: mostra status do mês e permite pagar/desfazer. */
function LinhaContaFixa({ conta }: { conta: ContaFixa }) {
  const { estado, competencia } = useFinancas();
  const { pagarConta, desfazerPagamentoConta, remover } = useAcoes();
  const [valorTexto, setValorTexto] = useState(centavosParaTexto(conta.valorMedio));

  const pagamento = estado.pagamentosContas.find(
    (p) => p.contaFixaId === conta.id && p.competencia === competencia,
  );
  const valorReal = converterTextoParaCentavos(valorTexto);
  const info = CATEGORIAS_CONTA_FIXA[conta.categoria];

  return (
    <li
      className={cx(
        "flex flex-wrap items-center gap-3 rounded-2xl border-2 border-tinta px-4 py-3 transition-colors",
        pagamento ? "bg-menta-clara" : "bg-white",
      )}
    >
      <span className="text-2xl" aria-hidden>
        {pagamento ? "✅" : info.emoji}
      </span>
      <div className="min-w-32 flex-1">
        <p className={cx("font-bold", pagamento && "line-through decoration-2")}>{conta.nome}</p>
        <p className="text-xs text-tinta/60">
          Vence dia {conta.diaVencimento} · média {formatarMoeda(conta.valorMedio)}
        </p>
      </div>

      {pagamento ? (
        <div className="flex items-center gap-2">
          <span className="font-display text-lg font-extrabold">{formatarMoeda(pagamento.valorPago)}</span>
          <Botao variante="neutro" tamanho="pequeno" onClick={() => desfazerPagamentoConta(conta)}>
            Desfazer
          </Botao>
        </div>
      ) : (
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (valorReal !== null && valorReal > 0) pagarConta(conta, valorReal);
          }}
        >
          <label className="sr-only" htmlFor={`valor-${conta.id}`}>
            Valor pago de {conta.nome}
          </label>
          <input
            id={`valor-${conta.id}`}
            inputMode="decimal"
            value={valorTexto}
            onChange={(e) => setValorTexto(e.target.value)}
            className="w-24 rounded-xl border-2 border-tinta px-2 py-1.5 text-right font-display font-bold"
          />
          <Botao type="submit" variante="sucesso" tamanho="pequeno" disabled={valorReal === null || valorReal <= 0}>
            Paguei!
          </Botao>
        </form>
      )}
      <Botao
        variante="fantasma"
        tamanho="pequeno"
        onClick={() => remover("contasFixas", conta.id, conta.nome)}
        aria-label={`Remover ${conta.nome}`}
      >
        🗑️
      </Botao>
    </li>
  );
}

export function ContasFixas() {
  const { estado, resumo } = useFinancas();
  const contas = estado.contasFixas
    .filter((c) => c.ativa)
    .sort((a, b) => a.diaVencimento - b.diaVencimento);

  const contasDoMes = resumo.compromissos.itens.filter((c) => c.tipo === "conta_fixa");
  const pagas = contasDoMes.filter((c) => c.pago).length;

  return (
    <Cartao className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <TituloCartao>🧾 Contas fixas</TituloCartao>
          <p className="text-sm text-tinta/70">Chegam todo mês, sem fim definido.</p>
        </div>
        {contas.length > 0 && (
          <span className="rounded-full border-2 border-tinta bg-limao px-3 py-1 text-sm font-bold">
            {pagas}/{contasDoMes.length} pagas
          </span>
        )}
      </div>

      {contas.length === 0 ? (
        <EstadoVazio emoji="💡" titulo="Nenhuma conta fixa" texto="Água, luz, internet, aluguel... cadastra pra não esquecer!" />
      ) : (
        <ul className="flex flex-col gap-2">
          {contas.map((conta) => (
            <LinhaContaFixa key={conta.id} conta={conta} />
          ))}
        </ul>
      )}

      <Expansivel rotuloBotao="Nova conta fixa">{(fechar) => <FormContaFixa aoSalvar={fechar} />}</Expansivel>
    </Cartao>
  );
}
