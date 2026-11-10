"use client";

/**
 * Seção de PARCELADOS, apresentados como "chefões" a derrotar:
 * cada parcela paga tira vida do chefão, e a grade de parcelas
 * funciona como o checkout de quais já foram pagas.
 */
import {
  calcularProgressoParcelamento,
  converterTextoParaCentavos,
  formatarMoeda,
  numeroParcelaNaCompetencia,
  somarMeses,
  type Competencia,
  type Parcelamento,
} from "@finnapp/shared";
import { useState } from "react";
import { BarraProgresso } from "@/components/ui/BarraProgresso";
import { Botao } from "@/components/ui/Botao";
import { Campo, CampoDinheiro, CampoSelecao } from "@/components/ui/Campos";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Expansivel } from "@/components/ui/Expansivel";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";
import { cx } from "@/lib/classes";
import { competenciaCurta, nomeDaCompetencia } from "@/lib/datas";

const MAXIMO_PARCELAS = 72;

function FormParcelamento({ aoSalvar }: { aoSalvar: () => void }) {
  const { competencia, estado } = useFinancas();
  const { adicionarParcelamento } = useAcoes();
  const [cartaoId, setCartaoId] = useState(""); // "" = boleto/carnê/outro
  const [descricao, setDescricao] = useState("");
  const [valorTexto, setValorTexto] = useState("");
  const [total, setTotal] = useState("10");
  const [primeira, setPrimeira] = useState<string>(competencia);
  const [dia, setDia] = useState("10");
  const [jaPagas, setJaPagas] = useState("0");

  const valor = converterTextoParaCentavos(valorTexto);
  const totalNumero = Number(total);
  const jaPagasNumero = Number(jaPagas);
  const cartao = estado.cartoes.find((c) => c.id === cartaoId);
  // No cartão, a parcela vence junto com a fatura
  const diaNumero = cartao ? cartao.diaVencimento : Number(dia);
  const valido =
    descricao.trim() !== "" &&
    valor !== null && valor > 0 &&
    Number.isInteger(totalNumero) && totalNumero >= 2 && totalNumero <= MAXIMO_PARCELAS &&
    jaPagasNumero >= 0 && jaPagasNumero <= totalNumero &&
    diaNumero >= 1 && diaNumero <= 31 &&
    /^\d{4}-\d{2}$/.test(primeira);

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!valido || valor === null) return;
    adicionarParcelamento({
      descricao: descricao.trim(),
      valorParcela: valor,
      totalParcelas: totalNumero,
      primeiraCompetencia: primeira as Competencia,
      diaVencimento: diaNumero,
      // Marca as primeiras N parcelas como já pagas (útil para compras antigas)
      parcelasPagas: Array.from({ length: jaPagasNumero }, (_, i) => i + 1),
      cartaoId: cartao?.id,
    });
    aoSalvar();
  }

  return (
    <form onSubmit={enviar} className="grid gap-3 sm:grid-cols-2">
      <Campo
        rotulo="O que você comprou?"
        placeholder="Ex.: Notebook"
        value={descricao}
        onChange={(e) => setDescricao(e.target.value)}
        maxLength={50}
        className="sm:col-span-2"
      />
      {estado.cartoes.length > 0 && (
        <CampoSelecao
          rotulo="Onde parcelou?"
          value={cartaoId}
          onChange={(e) => setCartaoId(e.target.value)}
          opcoes={[
            { valor: "", rotulo: "🧾 Boleto / carnê / outro" },
            ...estado.cartoes.map((c) => ({ valor: c.id, rotulo: `💳 ${c.nome}` })),
          ]}
          className="sm:col-span-2"
        />
      )}
      <CampoDinheiro rotulo="Valor de cada parcela" value={valorTexto} onChange={(e) => setValorTexto(e.target.value)} />
      <Campo rotulo="Em quantas vezes?" type="number" min={2} max={MAXIMO_PARCELAS} value={total} onChange={(e) => setTotal(e.target.value)} />
      <Campo
        rotulo="Mês da 1ª parcela"
        dica={cartao ? "Mês da primeira fatura em que ela aparece." : undefined}
        type="month"
        value={primeira}
        onChange={(e) => setPrimeira(e.target.value)}
      />
      {cartao ? (
        <p className="self-center rounded-2xl bg-ceu-claro px-3 py-2 text-sm">
          Vence com a fatura: <strong>dia {cartao.diaVencimento}</strong>
        </p>
      ) : (
        <Campo rotulo="Dia do vencimento" type="number" min={1} max={31} value={dia} onChange={(e) => setDia(e.target.value)} />
      )}
      <Campo
        rotulo="Quantas já pagou?"
        dica="Se a compra é antiga, marcamos as primeiras como pagas."
        type="number"
        min={0}
        max={totalNumero || undefined}
        value={jaPagas}
        onChange={(e) => setJaPagas(e.target.value)}
      />
      {valor !== null && valor > 0 && totalNumero > 0 && (
        <p className="self-center rounded-2xl bg-lavanda px-3 py-2 text-sm font-bold sm:self-end">
          Total da compra: {formatarMoeda(valor * totalNumero)}
        </p>
      )}
      <Botao type="submit" variante="sucesso" disabled={!valido} className="sm:col-span-2">
        Invocar chefão 👾
      </Botao>
    </form>
  );
}

/** Rosto do chefão conforme a "vida" que resta. */
function rostoDoChefao(vidaRestante: number): string {
  if (vidaRestante === 0) return "💀";
  if (vidaRestante <= 33) return "🥴";
  if (vidaRestante <= 66) return "😵‍💫";
  return "👾";
}

function CartaoChefao({ parcelamento }: { parcelamento: Parcelamento }) {
  const { competencia, estado } = useFinancas();
  const cartao = estado.cartoes.find((c) => c.id === parcelamento.cartaoId);
  const { alternarParcela, remover } = useAcoes();
  const progresso = calcularProgressoParcelamento(parcelamento);
  const vidaRestante = 100 - progresso.percentual;
  const parcelaDoMes = numeroParcelaNaCompetencia(parcelamento, competencia);

  return (
    <article
      className={cx(
        "flex flex-col gap-3 rounded-3xl border-2 border-tinta p-4 shadow-dura-sm animate-surgir",
        progresso.quitado ? "bg-menta-clara" : "bg-white",
      )}
    >
      <header className="flex items-start gap-3">
        <span key={progresso.pagas} className="text-4xl animate-balancar" aria-hidden>
          {rostoDoChefao(vidaRestante)}
        </span>
        <div className="flex-1">
          <h3 className="font-display text-lg font-bold leading-tight">{parcelamento.descricao}</h3>
          {cartao && (
            <span className="mt-0.5 inline-block rounded-full border-2 border-tinta bg-ceu-claro px-2 text-[11px] font-bold">
              💳 {cartao.nome} · paga junto com a fatura
            </span>
          )}
          <p className="text-xs text-tinta/60">
            {progresso.quitado
              ? "Derrotado! Você está livre dessa 🎉"
              : `${formatarMoeda(parcelamento.valorParcela)}/mês · acaba em ${nomeDaCompetencia(progresso.terminaEm)}`}
          </p>
        </div>
        <Botao
          variante="fantasma"
          tamanho="pequeno"
          onClick={() => remover("parcelamentos", parcelamento.id, parcelamento.descricao)}
          aria-label={`Remover ${parcelamento.descricao}`}
        >
          🗑️
        </Botao>
      </header>

      {/* Barra de vida: diminui a cada parcela paga */}
      <div className="flex items-center gap-2">
        <span className="text-xs font-extrabold">HP</span>
        <BarraProgresso
          percentual={vidaRestante}
          cor={vidaRestante > 66 ? "perigo" : vidaRestante > 33 ? "laranja" : "limao"}
          rotulo={`Vida restante do chefão ${parcelamento.descricao}`}
          altura="fina"
        />
        <span className="w-12 text-right text-xs font-bold">{progresso.restantes} rest.</span>
      </div>

      {/* Checkout: um botão por parcela */}
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(3.25rem,1fr))] gap-1.5" aria-label="Parcelas">
        {Array.from({ length: parcelamento.totalParcelas }, (_, i) => {
          const numero = i + 1;
          const paga = parcelamento.parcelasPagas.includes(numero);
          const ehDoMes = numero === parcelaDoMes;
          const mes = somarMeses(parcelamento.primeiraCompetencia, i);
          return (
            <li key={numero}>
              <button
                type="button"
                onClick={() => alternarParcela(parcelamento, numero)}
                aria-pressed={paga}
                aria-label={`Parcela ${numero} de ${parcelamento.totalParcelas} (${nomeDaCompetencia(mes)})${paga ? ", paga" : ""}`}
                className={cx(
                  "flex w-full cursor-pointer flex-col items-center rounded-xl border-2 border-tinta py-1 text-xs font-bold transition-all",
                  "hover:-translate-y-0.5 active:translate-y-0",
                  paga ? "bg-menta" : "bg-white hover:bg-limao-claro",
                  ehDoMes && "ring-4 ring-roxo/50",
                )}
              >
                <span>{paga ? "✓" : numero}</span>
                <span className="text-[10px] font-medium opacity-70">{competenciaCurta(mes)}</span>
              </button>
            </li>
          );
        })}
      </ol>

      <footer className="flex justify-between text-xs font-bold text-tinta/70">
        <span>Pago: {formatarMoeda(progresso.valorPago)}</span>
        <span>Falta: {formatarMoeda(progresso.valorRestante)}</span>
      </footer>
    </article>
  );
}

export function Parcelamentos() {
  const { estado } = useFinancas();

  // Ativos primeiro; quitados vão para o fim ("hall dos derrotados")
  const ordenados = [...estado.parcelamentos].sort(
    (a, b) =>
      Number(calcularProgressoParcelamento(a).quitado) - Number(calcularProgressoParcelamento(b).quitado),
  );

  return (
    <Cartao cor="rosa" className="flex flex-col gap-4">
      <div>
        <TituloCartao>⚔️ Parcelados</TituloCartao>
        <p className="text-sm text-tinta/70">
          Cada parcelado é um chefão. Toque nas parcelas pagas pra tirar vida dele! A borda roxa marca a parcela do mês.
        </p>
      </div>

      {ordenados.length === 0 ? (
        <EstadoVazio emoji="👾" titulo="Nenhum chefão à vista" texto="Comprou algo parcelado? Cadastra e acompanha as parcelas." />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {ordenados.map((p) => (
            <CartaoChefao key={p.id} parcelamento={p} />
          ))}
        </div>
      )}

      <Expansivel rotuloBotao="Novo parcelado">{(fechar) => <FormParcelamento aoSalvar={fechar} />}</Expansivel>
    </Cartao>
  );
}
