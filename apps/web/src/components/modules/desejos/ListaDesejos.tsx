"use client";

/**
 * Aba de PLANEJAMENTO DE COMPRAS: cada desejo é um cofrinho que vai enchendo.
 * Tem simulador ("se eu guardar X por mês, chego lá em N meses"),
 * botões rápidos para guardar e a comemoração quando a meta é batida.
 */
import {
  calcularProgressoMeta,
  converterTextoParaCentavos,
  formatarMoeda,
  ordenarListaDesejos,
  somarMeses,
  type ItemDesejo,
  type Prioridade,
} from "@finnapp/shared";
import { useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { Campo, CampoDinheiro } from "@/components/ui/Campos";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { Chip } from "@/components/ui/Chip";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Expansivel } from "@/components/ui/Expansivel";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";
import { cx } from "@/lib/classes";
import { nomeDaCompetencia } from "@/lib/datas";

const EMOJIS_DESEJO = ["🎧", "👟", "📱", "🎮", "✈️", "🏖️", "💻", "📷", "🎸", "🛋️", "🚲", "🎁"];
const VALORES_RAPIDOS = [1000, 5000, 10000]; // R$ 10, 50 e 100 (em centavos)

const PRIORIDADES: Record<Prioridade, { rotulo: string; estilo: string }> = {
  alta: { rotulo: "🔥 Prioridade alta", estilo: "bg-rosa" },
  media: { rotulo: "⭐ Média", estilo: "bg-limao" },
  baixa: { rotulo: "🌱 Baixa", estilo: "bg-menta-clara" },
};

function FormDesejo({ aoSalvar }: { aoSalvar: () => void }) {
  const { adicionarDesejo } = useAcoes();
  const [nome, setNome] = useState("");
  const [valorTexto, setValorTexto] = useState("");
  const [prioridade, setPrioridade] = useState<Prioridade>("media");
  const [emoji, setEmoji] = useState(EMOJIS_DESEJO[0]);
  const [link, setLink] = useState("");

  const valor = converterTextoParaCentavos(valorTexto);
  const valido = nome.trim() !== "" && valor !== null && valor > 0;

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!valido || valor === null) return;
    adicionarDesejo({
      nome: nome.trim(),
      valorAlvo: valor,
      valorGuardado: 0,
      prioridade,
      emoji,
      link: link.trim() || undefined,
    });
    aoSalvar();
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <Campo rotulo="O que você quer?" placeholder="Ex.: Fone novo" value={nome} onChange={(e) => setNome(e.target.value)} maxLength={50} />
        <CampoDinheiro rotulo="Quanto custa?" value={valorTexto} onChange={(e) => setValorTexto(e.target.value)} />
        <Campo
          rotulo="Link (opcional)"
          type="url"
          placeholder="https://..."
          value={link}
          onChange={(e) => setLink(e.target.value)}
          className="sm:col-span-2"
        />
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-bold">Prioridade</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(PRIORIDADES) as Prioridade[]).map((p) => (
            <Chip key={p} selecionado={prioridade === p} onClick={() => setPrioridade(p)}>
              {PRIORIDADES[p].rotulo}
            </Chip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-bold">Emoji</legend>
        <div className="flex flex-wrap gap-1.5">
          {EMOJIS_DESEJO.map((e) => (
            <Chip key={e} selecionado={emoji === e} onClick={() => setEmoji(e)}>
              {e}
            </Chip>
          ))}
        </div>
      </fieldset>
      <Botao type="submit" variante="sucesso" disabled={!valido}>
        Adicionar à lista
      </Botao>
    </form>
  );
}

/** Pote que enche de baixo para cima conforme o progresso. */
function Pote({ percentual, emoji }: { percentual: number; emoji: string }) {
  return (
    <div
      className="relative h-28 w-20 shrink-0 overflow-hidden rounded-b-3xl rounded-t-xl border-2 border-tinta bg-white"
      aria-hidden
    >
      <div
        className="absolute inset-x-0 bottom-0 bg-menta transition-[height] duration-700 ease-out"
        style={{ height: `${percentual}%` }}
      />
      <span className="absolute inset-0 grid place-items-center text-4xl">{emoji}</span>
    </div>
  );
}

function CartaoDesejo({ item, sugestaoMensal }: { item: ItemDesejo; sugestaoMensal: number }) {
  const { competencia } = useFinancas();
  const { guardarNoDesejo, marcarDesejoComprado, remover } = useAcoes();
  const [valorTexto, setValorTexto] = useState("");
  // Simulador: quanto o usuário pretende guardar por mês para este item
  const [mensal, setMensal] = useState(sugestaoMensal);

  const progresso = calcularProgressoMeta(item, mensal);
  const valorDigitado = converterTextoParaCentavos(valorTexto);

  // Teto do slider: o que falta juntar (no mínimo R$ 10)
  const tetoSlider = Math.max(1000, progresso.faltaJuntar);

  return (
    <article className="flex flex-col gap-3 rounded-3xl border-2 border-tinta bg-white p-4 shadow-dura-sm animate-surgir">
      <div className="flex gap-4">
        <Pote percentual={progresso.percentual} emoji={item.emoji ?? "🎁"} />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display text-lg font-bold leading-tight">{item.nome}</h3>
            <Botao
              variante="fantasma"
              tamanho="pequeno"
              onClick={() => remover("itensDesejo", item.id, item.nome)}
              aria-label={`Remover ${item.nome}`}
            >
              🗑️
            </Botao>
          </div>
          <span className={cx("self-start rounded-full border-2 border-tinta px-2 py-0.5 text-[11px] font-bold", PRIORIDADES[item.prioridade].estilo)}>
            {PRIORIDADES[item.prioridade].rotulo}
          </span>
          <p className="font-display text-xl font-extrabold">
            {formatarMoeda(item.valorGuardado)}{" "}
            <span className="text-sm font-bold text-tinta/50">de {formatarMoeda(item.valorAlvo)}</span>
          </p>
          <p className="text-xs font-bold text-tinta/60">{progresso.percentual}% do caminho</p>
          {item.link && (
            <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-roxo underline">
              Ver na loja ↗
            </a>
          )}
        </div>
      </div>

      {progresso.conquistado ? (
        <Botao variante="destaque" onClick={() => marcarDesejoComprado(item)}>
          🎉 Comprei!
        </Botao>
      ) : (
        <>
          {/* Simulador de meses */}
          <div className="rounded-2xl bg-lavanda/60 p-3">
            <label htmlFor={`sim-${item.id}`} className="text-xs font-bold">
              Se eu guardar <span className="font-display text-sm">{formatarMoeda(mensal)}</span> por mês...
            </label>
            <input
              id={`sim-${item.id}`}
              type="range"
              min={1000}
              max={tetoSlider}
              step={1000}
              value={Math.min(mensal, tetoSlider)}
              onChange={(e) => setMensal(Number(e.target.value))}
              className="w-full accent-roxo"
            />
            <p className="text-sm font-bold">
              {progresso.mesesEstimados === null
                ? "Defina um valor pra simular."
                : `...chego lá em ${progresso.mesesEstimados} ${progresso.mesesEstimados === 1 ? "mês" : "meses"} (${nomeDaCompetencia(somarMeses(competencia, progresso.mesesEstimados))}) 🚀`}
            </p>
          </div>

          {/* Guardar dinheiro */}
          <div className="flex flex-wrap gap-1.5">
            {VALORES_RAPIDOS.map((v) => (
              <Botao key={v} variante="neutro" tamanho="pequeno" onClick={() => guardarNoDesejo(item, v)}>
                +{formatarMoeda(v)}
              </Botao>
            ))}
          </div>
          <form
            className="flex items-end gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (valorDigitado !== null && valorDigitado > 0) {
                guardarNoDesejo(item, valorDigitado);
                setValorTexto("");
              }
            }}
          >
            <CampoDinheiro
              rotulo="Outro valor"
              value={valorTexto}
              onChange={(e) => setValorTexto(e.target.value)}
              className="flex-1"
            />
            <Botao type="submit" variante="sucesso" disabled={valorDigitado === null || valorDigitado <= 0}>
              🐷 Guardar
            </Botao>
          </form>
        </>
      )}
    </article>
  );
}

export function ListaDesejos() {
  const { estado, resumo } = useFinancas();

  const ativos = ordenarListaDesejos(estado.itensDesejo.filter((i) => !i.compradoEm));
  const comprados = estado.itensDesejo.filter((i) => i.compradoEm);

  // Sugestão inicial do simulador: 20% do que sobra no mês, arredondado para R$ 10
  const sugestaoMensal = Math.max(1000, Math.round((Math.max(0, resumo.oQueSobra) * 0.2) / 1000) * 1000);

  return (
    <div className="flex flex-col gap-6">
      <Cartao cor="ceu" className="flex flex-col gap-4">
        <div>
          <TituloCartao>🐷 Cofrinhos</TituloCartao>
          <p className="text-sm text-tinta/70">
            Planeje suas compras sem culpa: separe um pouquinho por vez e veja o pote encher.
          </p>
        </div>
        {ativos.length === 0 ? (
          <EstadoVazio emoji="💭" titulo="Lista de desejos vazia" texto="O que você está querendo comprar? Coloca aqui e planeja!" />
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {ativos.map((item) => (
              <CartaoDesejo key={item.id} item={item} sugestaoMensal={sugestaoMensal} />
            ))}
          </div>
        )}
        <Expansivel rotuloBotao="Novo desejo">{(fechar) => <FormDesejo aoSalvar={fechar} />}</Expansivel>
      </Cartao>

      {comprados.length > 0 && (
        <Cartao cor="limao" className="flex flex-col gap-3">
          <TituloCartao>🏆 Conquistados</TituloCartao>
          <ul className="flex flex-wrap gap-2">
            {comprados.map((item) => (
              <li key={item.id} className="rounded-full border-2 border-tinta bg-white px-3 py-1.5 text-sm font-bold">
                {item.emoji} {item.nome}
              </li>
            ))}
          </ul>
        </Cartao>
      )}
    </div>
  );
}
