"use client";

/**
 * Botão "+ Adicionar" que expande um formulário no lugar.
 * O conteúdo recebe a função `fechar` para recolher após salvar.
 */
import { useState } from "react";
import { Botao } from "./Botao";

interface ExpansivelProps {
  rotuloBotao: string;
  children: (fechar: () => void) => React.ReactNode;
}

export function Expansivel({ rotuloBotao, children }: ExpansivelProps) {
  const [aberto, setAberto] = useState(false);

  if (!aberto) {
    return (
      <Botao variante="destaque" onClick={() => setAberto(true)} className="self-start">
        ＋ {rotuloBotao}
      </Botao>
    );
  }

  return (
    <div className="animate-surgir rounded-2xl border-2 border-dashed border-tinta/40 bg-white/70 p-4">
      {children(() => setAberto(false))}
      <Botao variante="fantasma" tamanho="pequeno" onClick={() => setAberto(false)} className="mt-2">
        Cancelar
      </Botao>
    </div>
  );
}
