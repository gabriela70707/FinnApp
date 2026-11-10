"use client";

/**
 * Ação de sair da conta: encerra a sessão no Supabase e volta para /entrar.
 */
import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteSupabaseNavegador } from "@/lib/supabase/cliente";

export function useSair() {
  const router = useRouter();
  const [saindo, setSaindo] = useState(false);

  async function sair() {
    setSaindo(true);
    await criarClienteSupabaseNavegador().auth.signOut();
    // replace: o "voltar" do navegador não deve reabrir uma página logada
    router.replace("/entrar");
    router.refresh();
  }

  return { sair, saindo };
}
