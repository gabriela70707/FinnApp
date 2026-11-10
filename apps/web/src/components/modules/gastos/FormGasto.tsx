"use client";

/**
 * Formulário de gasto diário, pensado para ser RÁPIDO:
 * valor + toque na categoria + (opcional) descrição e forma de pagamento.
 */
import { converterTextoParaCentavos, type CategoriaGasto, type Id } from "@finnapp/shared";
import { useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { Campo, CampoDinheiro } from "@/components/ui/Campos";
import { Chip } from "@/components/ui/Chip";
import { useFinancas } from "@/estado/FinancasProvider";
import { useAcoes } from "@/estado/useAcoes";
import { CATEGORIAS_GASTO, listaCategoriasGasto } from "@/lib/categorias";

interface FormGastoProps {
  /** Mostra o campo de data (na tela de gastos). No registro rápido, usa hoje. */
  comData?: boolean;
}

export function FormGasto({ comData = false }: FormGastoProps) {
  const { hoje, estado } = useFinancas();
  const { adicionarGasto } = useAcoes();

  const [valorTexto, setValorTexto] = useState("");
  const [descricao, setDescricao] = useState("");
  const [categoria, setCategoria] = useState<CategoriaGasto>("comida");
  const [data, setData] = useState(hoje);
  // Forma de pagamento: undefined = pix/dinheiro/débito. Não é limpa após registrar,
  // pois a pessoa costuma usar o mesmo meio várias vezes seguidas.
  const [cartaoEscolhido, setCartaoEscolhido] = useState<Id | undefined>(undefined);
  // Se o cartão escolhido foi removido, volta para "pix/dinheiro"
  const cartaoId = estado.cartoes.some((c) => c.id === cartaoEscolhido) ? cartaoEscolhido : undefined;

  const valor = converterTextoParaCentavos(valorTexto);
  const valido = valor !== null && valor > 0 && data !== "";

  function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!valido || valor === null) return;

    adicionarGasto({
      // Sem descrição, usa o nome da categoria (menos atrito para registrar)
      descricao: descricao.trim() || CATEGORIAS_GASTO[categoria].rotulo,
      valor,
      categoria,
      data,
      cartaoId,
    });
    setValorTexto("");
    setDescricao("");
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <CampoDinheiro
          rotulo="Quanto foi?"
          value={valorTexto}
          onChange={(e) => setValorTexto(e.target.value)}
          required
        />
        <Campo
          rotulo="Com o quê? (opcional)"
          placeholder="Ex.: Açaí da tarde"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          maxLength={60}
        />
      </div>

      <fieldset>
        <legend className="mb-2 text-sm font-bold">Categoria</legend>
        <div className="flex flex-wrap gap-2">
          {listaCategoriasGasto.map(([chave, info]) => (
            <Chip key={chave} selecionado={categoria === chave} onClick={() => setCategoria(chave)}>
              {info.emoji} {info.rotulo}
            </Chip>
          ))}
        </div>
      </fieldset>

      {estado.cartoes.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-bold">Como pagou?</legend>
          <div className="flex flex-wrap gap-2">
            <Chip selecionado={cartaoId === undefined} onClick={() => setCartaoEscolhido(undefined)}>
              💵 Pix / dinheiro / débito
            </Chip>
            {estado.cartoes.map((cartao) => (
              <Chip
                key={cartao.id}
                selecionado={cartaoId === cartao.id}
                onClick={() => setCartaoEscolhido(cartao.id)}
              >
                💳 {cartao.nome}
              </Chip>
            ))}
          </div>
        </fieldset>
      )}

      {comData && (
        <Campo
          rotulo="Quando?"
          type="date"
          value={data}
          max={hoje}
          onChange={(e) => setData(e.target.value)}
          className="sm:max-w-56"
        />
      )}

      <Botao type="submit" variante="primario" tamanho="grande" disabled={!valido}>
        Registrar gasto
      </Botao>
    </form>
  );
}
