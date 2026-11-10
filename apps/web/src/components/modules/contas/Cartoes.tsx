"use client";

/**
 * Seção de CARTÕES DE CRÉDITO.
 *
 * O cartão é uma forma de pagar: as compras são registradas em Gastos
 * (à vista) ou em Parcelados, escolhendo o cartão. Aqui a fatura de cada
 * mês aparece montada sozinha, para lembrar de pagar e ver o uso do cartão.
 */
import {
  calcularFatura,
  calcularLimiteUsado,
  converterTextoParaCentavos,
  faturaFechada,
  formatarMoeda,
  somarMeses,
  type CartaoCredito,
  type Fatura,
} from "@finnapp/shared";
import { useState } from "react";
import { BarraProgresso } from "@/components/ui/BarraProgresso";
import { Botao } from "@/components/ui/Botao";
import { Campo, CampoDinheiro } from "@/components/ui/Campos";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Expansivel } from "@/components/ui/Expansivel";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";
import { cx } from "@/lib/classes";
import { competenciaCurta, diaMes, nomeDaCompetencia } from "@/lib/datas";

/** Cores dos "plásticos", na ordem em que os cartões foram cadastrados. */
const CORES_PLASTICO = [
  "bg-roxo text-white",
  "bg-rosa text-tinta",
  "bg-ceu text-tinta",
  "bg-menta text-tinta",
  "bg-laranja text-tinta",
  "bg-limao text-tinta",
];

/** Quantas faturas futuras mostrar na prévia. */
const FATURAS_FUTURAS = 3;

/* ------------------------------------------------------------------ */
/* Formulário                                                          */
/* ------------------------------------------------------------------ */

function FormCartao({ aoSalvar }: { aoSalvar: () => void }) {
  const { adicionarCartao } = useAcoes();
  const [nome, setNome] = useState("");
  const [fechamento, setFechamento] = useState("3");
  const [vencimento, setVencimento] = useState("10");
  const [limiteTexto, setLimiteTexto] = useState("");

  const diaFechamento = Number(fechamento);
  const diaVencimento = Number(vencimento);
  const limite = limiteTexto.trim() === "" ? undefined : converterTextoParaCentavos(limiteTexto);
  const diaValido = (dia: number) => Number.isInteger(dia) && dia >= 1 && dia <= 31;
  const diasIguais = diaFechamento === diaVencimento;
  const valido =
    nome.trim() !== "" &&
    diaValido(diaFechamento) &&
    diaValido(diaVencimento) &&
    !diasIguais &&
    limite !== null; // null = texto de limite inválido

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!valido || limite === null) return;
    adicionarCartao({ nome: nome.trim(), diaFechamento, diaVencimento, limite });
    aoSalvar();
  }

  return (
    <form onSubmit={enviar} className="grid gap-3 sm:grid-cols-2">
      <Campo
        rotulo="Nome do cartão"
        placeholder="Ex.: Cartão roxo"
        value={nome}
        onChange={(e) => setNome(e.target.value)}
        maxLength={30}
        className="sm:col-span-2"
      />
      <Campo
        rotulo="Dia que a fatura fecha"
        dica="Compras a partir desse dia vão para a próxima fatura."
        type="number"
        min={1}
        max={31}
        value={fechamento}
        onChange={(e) => setFechamento(e.target.value)}
      />
      <Campo
        rotulo="Dia que a fatura vence"
        type="number"
        min={1}
        max={31}
        value={vencimento}
        onChange={(e) => setVencimento(e.target.value)}
      />
      <CampoDinheiro
        rotulo="Limite (opcional)"
        value={limiteTexto}
        onChange={(e) => setLimiteTexto(e.target.value)}
      />
      {diasIguais && (
        <p className="self-end pb-2 text-sm font-bold text-perigo">
          Fechamento e vencimento não podem ser no mesmo dia.
        </p>
      )}
      <Botao type="submit" variante="sucesso" disabled={!valido} className="sm:col-span-2">
        Adicionar cartão 💳
      </Botao>
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Fatura                                                              */
/* ------------------------------------------------------------------ */

/** Etiqueta de status da fatura: paga, aberta (ainda entra compra) ou fechada. */
function StatusFatura({ fatura }: { fatura: Fatura }) {
  const { hoje } = useFinancas();
  const [texto, estilo] = fatura.paga
    ? ["✅ Paga", "bg-menta"]
    : faturaFechada(fatura, hoje)
      ? [`Fechada · vence ${diaMes(fatura.vencimento)}`, "bg-rosa"]
      : [`Aberta · fecha ${diaMes(fatura.fechamento)}`, "bg-ceu-claro"];
  return (
    <span className={cx("rounded-full border-2 border-tinta px-2.5 py-0.5 text-xs font-bold", estilo)}>
      {texto}
    </span>
  );
}

/** Lista de itens da fatura: compras à vista e parcelas. */
function ItensFatura({ fatura }: { fatura: Fatura }) {
  if (fatura.comprasAVista.length === 0 && fatura.parcelas.length === 0) {
    return <p className="text-sm text-tinta/60">Nenhuma compra nesta fatura.</p>;
  }
  return (
    <ul className="flex flex-col gap-1 text-sm">
      {fatura.parcelas.map((p) => (
        <li key={`${p.parcelamentoId}-${p.numeroParcela}`} className="flex items-center gap-2">
          <span aria-hidden>👾</span>
          <span className="flex-1 truncate">
            {p.descricao}{" "}
            <span className="text-xs text-tinta/60">
              {p.numeroParcela}/{p.totalParcelas}
            </span>
          </span>
          <span className="font-bold">{formatarMoeda(p.valor)}</span>
        </li>
      ))}
      {fatura.comprasAVista.map((g) => (
        <li key={g.id} className="flex items-center gap-2">
          <span className="w-12 text-xs text-tinta/60">{diaMes(g.data)}</span>
          <span className="flex-1 truncate">{g.descricao}</span>
          <span className="font-bold">{formatarMoeda(g.valor)}</span>
        </li>
      ))}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Cartão                                                              */
/* ------------------------------------------------------------------ */

function CartaoDeCredito({ cartao, indice }: { cartao: CartaoCredito; indice: number }) {
  const { estado, competencia } = useFinancas();
  const { pagarFatura, desfazerPagamentoFatura, remover } = useAcoes();

  const fatura = calcularFatura(cartao, estado, competencia);
  const limiteUsado = calcularLimiteUsado(cartao, estado);
  const proximas = Array.from({ length: FATURAS_FUTURAS }, (_, i) =>
    calcularFatura(cartao, estado, somarMeses(competencia, i + 1)),
  ).filter((f) => f.total > 0);
  // Compras feitas depois de pagar (ex.: pagou adiantado e usou de novo)
  const entrouDepoisDePagar = fatura.pagamento ? fatura.total - fatura.pagamento.valorPago : 0;

  return (
    <article className="flex flex-col gap-4 rounded-3xl border-2 border-tinta bg-white p-4 shadow-dura-sm animate-surgir">
      {/* "Plástico" do cartão */}
      <div
        className={cx(
          "flex flex-col gap-3 rounded-2xl border-2 border-tinta p-4",
          CORES_PLASTICO[indice % CORES_PLASTICO.length],
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-display text-xl font-extrabold leading-tight">{cartao.nome}</h3>
            <p className="text-xs opacity-80">
              Fecha dia {cartao.diaFechamento} · vence dia {cartao.diaVencimento}
            </p>
          </div>
          <Botao
            variante="fantasma"
            tamanho="pequeno"
            onClick={() => remover("cartoes", cartao.id, cartao.nome)}
            aria-label={`Remover ${cartao.nome}`}
            className="text-current"
          >
            🗑️
          </Botao>
        </div>
        {cartao.limite ? (
          <div className="flex flex-col gap-1">
            <BarraProgresso
              percentual={(limiteUsado / cartao.limite) * 100}
              cor={limiteUsado > cartao.limite * 0.8 ? "perigo" : "limao"}
              rotulo={`Limite usado do ${cartao.nome}`}
              altura="fina"
            />
            <p className="text-xs font-bold">
              {formatarMoeda(limiteUsado)} usados de {formatarMoeda(cartao.limite)}
            </p>
          </div>
        ) : (
          <span className="text-2xl" aria-hidden>
            💳
          </span>
        )}
      </div>

      {/* Fatura do mês selecionado */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-bold">Fatura de {nomeDaCompetencia(competencia)}</h4>
          <StatusFatura fatura={fatura} />
        </div>
        <ItensFatura fatura={fatura} />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-tinta/20 pt-3">
          <p className="font-display text-2xl font-extrabold">{formatarMoeda(fatura.total)}</p>
          {fatura.paga ? (
            <Botao variante="neutro" tamanho="pequeno" onClick={() => desfazerPagamentoFatura(cartao)}>
              Desfazer pagamento
            </Botao>
          ) : (
            fatura.total > 0 && (
              <Botao variante="sucesso" onClick={() => pagarFatura(cartao)}>
                Paguei a fatura!
              </Botao>
            )
          )}
        </div>
        {entrouDepoisDePagar > 0 && (
          <p className="rounded-xl bg-limao-claro px-3 py-2 text-xs font-bold">
            ⚠️ Entraram {formatarMoeda(entrouDepoisDePagar)} depois do pagamento. Desfaça e pague de novo
            para atualizar.
          </p>
        )}
      </section>

      {/* Prévia das próximas faturas (parcelas já agendadas + compras após o fechamento) */}
      {proximas.length > 0 && (
        <section className="flex flex-col gap-2">
          <h4 className="text-sm font-bold text-tinta/70">Próximas faturas</h4>
          <ul className="flex flex-wrap gap-2">
            {proximas.map((f) => (
              <li
                key={f.competencia}
                className="rounded-xl border-2 border-tinta bg-lavanda px-3 py-1 text-sm"
              >
                <span className="font-bold capitalize">{competenciaCurta(f.competencia)}</span>{" "}
                {formatarMoeda(f.total)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Seção                                                               */
/* ------------------------------------------------------------------ */

export function Cartoes() {
  const { estado } = useFinancas();

  return (
    <Cartao cor="ceu" className="flex flex-col gap-4">
      <div>
        <TituloCartao>💳 Cartões de crédito</TituloCartao>
        <p className="text-sm text-tinta/70">
          Compra no cartão já conta no dia em que acontece. A fatura junta tudo pra você lembrar de pagar.
        </p>
      </div>

      {estado.cartoes.length === 0 ? (
        <EstadoVazio
          emoji="💳"
          titulo="Nenhum cartão na carteira"
          texto="Cadastre seu cartão e escolha ele ao registrar gastos e parcelados. A fatura se monta sozinha."
        />
      ) : (
        <div className="grid gap-3 lg:grid-cols-2">
          {estado.cartoes.map((cartao, i) => (
            <CartaoDeCredito key={cartao.id} cartao={cartao} indice={i} />
          ))}
        </div>
      )}

      <Expansivel rotuloBotao="Novo cartão">{(fechar) => <FormCartao aoSalvar={fechar} />}</Expansivel>
    </Cartao>
  );
}
