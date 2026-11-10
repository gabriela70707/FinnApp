"use client";

/**
 * Seção de GANHOS EXTRAS ("bicos"): cadastro rápido e lista do mês.
 */
import { competenciaDaData, converterTextoParaCentavos, formatarMoeda } from "@finnapp/shared";
import { useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { Campo, CampoDinheiro } from "@/components/ui/Campos";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { Chip } from "@/components/ui/Chip";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Expansivel } from "@/components/ui/Expansivel";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";
import { diaMes } from "@/lib/datas";

/** Emojis sugeridos para dar cara ao bico. */
const EMOJIS_BICO = ["💻", "🎨", "🛵", "📦", "🍰", "👕", "📸", "🎵", "🧹", "💡"];

function FormGanhoExtra({ aoSalvar }: { aoSalvar: () => void }) {
  const { hoje } = useFinancas();
  const { adicionarGanhoExtra } = useAcoes();
  const [descricao, setDescricao] = useState("");
  const [valorTexto, setValorTexto] = useState("");
  const [data, setData] = useState(hoje);
  const [emoji, setEmoji] = useState(EMOJIS_BICO[0]);

  const valor = converterTextoParaCentavos(valorTexto);
  const valido = descricao.trim() !== "" && valor !== null && valor > 0 && data !== "";

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!valido || valor === null) return;
    adicionarGanhoExtra({ descricao: descricao.trim(), valor, data, emoji });
    aoSalvar();
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <Campo
          rotulo="Que corre foi esse?"
          placeholder="Ex.: Freela de site"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          maxLength={50}
        />
        <CampoDinheiro rotulo="Quanto entrou?" value={valorTexto} onChange={(e) => setValorTexto(e.target.value)} />
        <Campo rotulo="Quando?" type="date" value={data} onChange={(e) => setData(e.target.value)} />
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-bold">Escolha um emoji</legend>
        <div className="flex flex-wrap gap-1.5">
          {EMOJIS_BICO.map((e) => (
            <Chip key={e} selecionado={emoji === e} onClick={() => setEmoji(e)}>
              {e}
            </Chip>
          ))}
        </div>
      </fieldset>
      <Botao type="submit" variante="sucesso" disabled={!valido}>
        Registrar bico
      </Botao>
    </form>
  );
}

export function GanhosExtras() {
  const { estado, competencia, resumo } = useFinancas();
  const { remover } = useAcoes();

  const extrasDoMes = estado.ganhosExtras
    .filter((g) => competenciaDaData(g.data) === competencia)
    .sort((a, b) => b.data.localeCompare(a.data));

  return (
    <Cartao cor="limao" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <TituloCartao>🛵 Bicos & extras</TituloCartao>
          <p className="text-sm text-tinta/70">Cada corre conta! Total do mês:</p>
        </div>
        <span className="font-display text-3xl font-extrabold">{formatarMoeda(resumo.entradas.extras)}</span>
      </div>

      {extrasDoMes.length === 0 ? (
        <EstadoVazio emoji="🛵" titulo="Nenhum bico neste mês" texto="Fez um freela, vendeu algo? Registra aqui!" />
      ) : (
        <ul className="flex flex-col gap-2">
          {extrasDoMes.map((ganho) => (
            <li key={ganho.id} className="flex items-center gap-3 rounded-2xl border-2 border-tinta bg-white px-4 py-2.5">
              <span className="text-2xl" aria-hidden>
                {ganho.emoji ?? "🤑"}
              </span>
              <div className="flex-1">
                <p className="font-bold">{ganho.descricao}</p>
                <p className="text-xs text-tinta/60">{diaMes(ganho.data)}</p>
              </div>
              <span className="font-display text-lg font-extrabold text-emerald-700">+{formatarMoeda(ganho.valor)}</span>
              <Botao
                variante="fantasma"
                tamanho="pequeno"
                onClick={() => remover("ganhosExtras", ganho.id, ganho.descricao)}
                aria-label={`Remover ${ganho.descricao}`}
              >
                🗑️
              </Botao>
            </li>
          ))}
        </ul>
      )}

      <Expansivel rotuloBotao="Registrar bico">{(fechar) => <FormGanhoExtra aoSalvar={fechar} />}</Expansivel>
    </Cartao>
  );
}
