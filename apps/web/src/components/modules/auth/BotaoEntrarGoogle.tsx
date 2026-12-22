"use client";

/**
 * Botão "Entrar com Google" + aviso de erro de login.
 * Inicia o OAuth no Supabase, que leva ao Google e volta em /auth/callback.
 */
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { Botao } from "@/components/ui/Botao";
import { criarClienteSupabaseNavegador } from "@/lib/supabase/cliente";
import { destinoSeguro } from "@/lib/supabase/redirecionamento";

export function BotaoEntrarGoogle() {
  const parametros = useSearchParams();
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(
    parametros?.get("erro") === "sessao"
      ? "Sua sessão expirou. Entra de novo rapidinho?"
      : parametros?.get("erro")
        ? "Não rolou entrar dessa vez. Tenta de novo?"
        : null,
  );

  async function entrar() {
    setCarregando(true);
    setErro(null);

    // Repassa a página que a pessoa queria abrir antes de cair no login
    const retorno = new URL("/auth/callback", window.location.origin);
    retorno.searchParams.set("proximo", destinoSeguro(parametros?.get("proximo")));

    const supabase = criarClienteSupabaseNavegador();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: retorno.toString() },
    });

    // Em caso de sucesso o navegador já está indo para o Google; só tratamos erro.
    if (error) {
      setErro("Não consegui falar com o Google. Confere a conexão e tenta de novo.");
      setCarregando(false);
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <Botao variante="neutro" tamanho="grande" onClick={entrar} disabled={carregando} className="w-full">
        <IconeGoogle />
        {carregando ? "Abrindo o Google..." : "Entrar com Google"}
      </Botao>
      {erro && (
        <p role="alert" className="rounded-xl border-2 border-tinta bg-rosa-claro px-3 py-2 text-sm font-bold">
          {erro}
        </p>
      )}
    </div>
  );
}

/** Logo "G" oficial do Google (cores da marca, exigidas pelas diretrizes de login). */
function IconeGoogle() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
