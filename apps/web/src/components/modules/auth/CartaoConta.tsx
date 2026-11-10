"use client";

/**
 * Cartão "Sua conta": mostra com qual conta Google a pessoa entrou e o botão de sair.
 */
import { useEffect, useState } from "react";
import { Botao } from "@/components/ui/Botao";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { criarClienteSupabaseNavegador } from "@/lib/supabase/cliente";
import { useSair } from "./useSair";

interface DadosConta {
  nome: string | null;
  email: string | null;
  foto: string | null;
}

/** Lê nome, e-mail e foto que o Google repassou ao Supabase. */
function useDadosConta() {
  const [conta, setConta] = useState<DadosConta | null>(null);

  useEffect(() => {
    let ativo = true;
    criarClienteSupabaseNavegador()
      .auth.getUser()
      .then(({ data }) => {
        if (!ativo || !data.user) return;
        const meta = data.user.user_metadata;
        setConta({
          nome: meta.full_name ?? meta.name ?? null,
          email: data.user.email ?? null,
          foto: meta.avatar_url ?? meta.picture ?? null,
        });
      });
    return () => {
      ativo = false; // evita atualizar estado depois de desmontar
    };
  }, []);

  return conta;
}

export function CartaoConta() {
  const conta = useDadosConta();
  const { sair, saindo } = useSair();

  return (
    <Cartao className="flex flex-col gap-3">
      <TituloCartao>👤 Sua conta</TituloCartao>
      <div className="flex flex-wrap items-center gap-3">
        {conta?.foto ? (
          // eslint-disable-next-line @next/next/no-img-element -- foto externa do Google, sem otimização
          <img
            src={conta.foto}
            alt=""
            referrerPolicy="no-referrer"
            className="size-12 rounded-full border-2 border-tinta"
          />
        ) : (
          <span className="grid size-12 place-items-center rounded-full border-2 border-tinta bg-lavanda text-xl" aria-hidden>
            🙂
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate font-display font-bold">{conta?.nome ?? "Carregando..."}</p>
          <p className="truncate text-sm text-tinta/70">{conta?.email}</p>
        </div>
        <Botao variante="neutro" onClick={sair} disabled={saindo}>
          {saindo ? "Saindo..." : "Sair"}
        </Botao>
      </div>
    </Cartao>
  );
}
