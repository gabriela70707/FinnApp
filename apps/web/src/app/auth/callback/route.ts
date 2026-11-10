/**
 * Retorno do login com Google.
 *
 * Fluxo: /entrar → Google → Supabase → AQUI com "?code=...".
 * Trocamos o código por uma sessão (gravada em cookies) e seguimos para o app.
 */
import { NextResponse, type NextRequest } from "next/server";
import { destinoSeguro } from "@/lib/supabase/redirecionamento";
import { criarClienteSupabaseServidor } from "@/lib/supabase/servidor";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const codigo = searchParams.get("code");
  const destino = destinoSeguro(searchParams.get("proximo"));

  if (codigo) {
    const supabase = await criarClienteSupabaseServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    if (!error) return NextResponse.redirect(new URL(destino, origin));
    console.error("[auth/callback] Falha ao trocar código por sessão:", error.message);
  }

  // Sem código ou com erro: volta para o login avisando
  return NextResponse.redirect(new URL("/entrar?erro=login", origin));
}
