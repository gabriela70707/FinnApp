"use client";

/**
 * Tela de boas-vindas mostrada quando o usuário ainda não cadastrou nada.
 */
import Link from "next/link";
import { Mascote } from "@/components/modules/mascote/Mascote";
import { Botao } from "@/components/ui/Botao";
import { Cartao } from "@/components/ui/Cartao";
import { useAcoes } from "@/estado/useAcoes";

const PASSOS = [
  { href: "/entradas", emoji: "💼", texto: "Cadastre seu salário" },
  { href: "/contas", emoji: "🧾", texto: "Adicione as contas fixas e parcelados" },
  { href: "/gastos", emoji: "🍔", texto: "Anote os gastos do dia a dia" },
  { href: "/desejos", emoji: "🎯", texto: "Planeje aquela compra" },
];

export function BoasVindas() {
  const { carregarExemplo } = useAcoes();

  return (
    <Cartao cor="lavanda" className="flex flex-col items-center gap-5 py-10 text-center">
      <div className="animate-flutuar">
        <Mascote nivel="de_boa" tamanho={130} />
      </div>
      <div className="flex max-w-md flex-col gap-2">
        <h2 className="font-display text-3xl font-extrabold">E aí! Eu sou o Pila 👋</h2>
        <p className="text-tinta/80">
          Vou te ajudar a cuidar da grana sem drama. Bora começar? É rapidinho:
        </p>
      </div>
      <ol className="grid w-full max-w-lg gap-2 text-left">
        {PASSOS.map((passo, i) => (
          <li key={passo.href}>
            <Link
              href={passo.href}
              className="flex items-center gap-3 rounded-2xl border-2 border-tinta bg-white px-4 py-3 font-bold shadow-dura-sm transition-transform hover:-translate-y-0.5"
            >
              <span className="grid size-7 place-items-center rounded-full bg-tinta text-xs text-creme">{i + 1}</span>
              <span aria-hidden>{passo.emoji}</span>
              {passo.texto}
            </Link>
          </li>
        ))}
      </ol>
      <div className="flex flex-col items-center gap-1">
        <p className="text-sm text-tinta/70">Só quer dar uma olhada?</p>
        <Botao variante="destaque" onClick={carregarExemplo}>
          🧪 Carregar dados de exemplo
        </Botao>
      </div>
    </Cartao>
  );
}
