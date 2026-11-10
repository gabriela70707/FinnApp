/**
 * Configuração do Supabase lida das variáveis de ambiente (.env.local).
 *
 * As variáveis precisam ser acessadas por extenso (process.env.NOME) para que
 * o Next consiga embuti-las no código do navegador durante o build.
 */
export interface ConfigSupabase {
  url: string;
  chavePublica: string;
}

export function lerConfigSupabase(): ConfigSupabase {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const chavePublica = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !chavePublica) {
    throw new Error(
      "Supabase não configurado: preencha NEXT_PUBLIC_SUPABASE_URL e " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY em apps/web/.env.local (veja .env.example).",
    );
  }
  return { url, chavePublica };
}
