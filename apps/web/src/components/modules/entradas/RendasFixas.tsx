"use client";

/**
 * Seção de RENDA FIXA (salário): cadastro e lista com opção de pausar.
 */
import { converterTextoParaCentavos, formatarMoeda } from "@finnapp/shared";
import { useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { Campo, CampoDinheiro } from "@/components/ui/Campos";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Expansivel } from "@/components/ui/Expansivel";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";
import { cx } from "@/lib/classes";

function FormRendaFixa({ aoSalvar }: { aoSalvar: () => void }) {
  const { adicionarRendaFixa } = useAcoes();
  const [descricao, setDescricao] = useState("Salário");
  const [valorTexto, setValorTexto] = useState("");
  const [dia, setDia] = useState("5");

  const valor = converterTextoParaCentavos(valorTexto);
  const diaNumero = Number(dia);
  const valido = descricao.trim() !== "" && valor !== null && valor > 0 && diaNumero >= 1 && diaNumero <= 31;

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!valido || valor === null) return;
    adicionarRendaFixa({ descricao: descricao.trim(), valor, diaRecebimento: diaNumero, ativa: true });
    aoSalvar();
  }

  return (
    <form onSubmit={enviar} className="grid gap-3 sm:grid-cols-3">
      <Campo rotulo="Nome" value={descricao} onChange={(e) => setDescricao(e.target.value)} maxLength={40} />
      <CampoDinheiro rotulo="Valor mensal" value={valorTexto} onChange={(e) => setValorTexto(e.target.value)} />
      <Campo rotulo="Dia que cai" type="number" min={1} max={31} value={dia} onChange={(e) => setDia(e.target.value)} />
      <Botao type="submit" variante="sucesso" disabled={!valido} className="sm:col-span-3">
        Salvar renda
      </Botao>
    </form>
  );
}

export function RendasFixas() {
  const { estado, despachar } = useFinancas();
  const { remover } = useAcoes();

  return (
    <Cartao cor="menta" className="flex flex-col gap-4">
      <div>
        <TituloCartao>💼 Renda fixa</TituloCartao>
        <p className="text-sm text-tinta/70">O dinheiro garantido que cai todo mês.</p>
      </div>

      {estado.rendasFixas.length === 0 ? (
        <EstadoVazio emoji="💼" titulo="Nenhuma renda fixa ainda" texto="Cadastre seu salário pra gente fazer as contas." />
      ) : (
        <ul className="flex flex-col gap-2">
          {estado.rendasFixas.map((renda) => (
            <li
              key={renda.id}
              className={cx(
                "flex flex-wrap items-center gap-3 rounded-2xl border-2 border-tinta bg-white px-4 py-3",
                !renda.ativa && "opacity-50",
              )}
            >
              <div className="flex-1">
                <p className="font-bold">{renda.descricao}</p>
                <p className="text-xs text-tinta/60">
                  Todo dia {renda.diaRecebimento} {!renda.ativa && "· pausada"}
                </p>
              </div>
              <span className="font-display text-xl font-extrabold">{formatarMoeda(renda.valor)}</span>
              <div className="flex gap-1">
                <Botao
                  variante="neutro"
                  tamanho="pequeno"
                  onClick={() =>
                    despachar({ tipo: "atualizar", colecao: "rendasFixas", id: renda.id, mudancas: { ativa: !renda.ativa } })
                  }
                >
                  {renda.ativa ? "Pausar" : "Reativar"}
                </Botao>
                <Botao
                  variante="fantasma"
                  tamanho="pequeno"
                  onClick={() => remover("rendasFixas", renda.id, renda.descricao)}
                  aria-label={`Remover ${renda.descricao}`}
                >
                  🗑️
                </Botao>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Expansivel rotuloBotao="Adicionar renda fixa">{(fechar) => <FormRendaFixa aoSalvar={fechar} />}</Expansivel>
    </Cartao>
  );
}
