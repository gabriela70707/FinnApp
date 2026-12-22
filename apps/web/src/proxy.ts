/**
 * Proxy (antigo "middleware" — renomeado no Next 16): roda antes de cada página.
 *
 * 1. Renova a sessão do Supabase (cookies).
 * 2. Quem não está logado só acessa as rotas públicas; o resto vai para /entrar.
 * 3. Quem já está logado e abre /entrar é mandado direto para o app.
 *
 * Obs.: o proxy é a "porta da frente". Quando houver Server Actions ou API,
 * cada uma deve conferir o usuário de novo (recomendação da doc do Next).
 */
import { NextResponse, type NextRequest } from "next/server";
import { atualizarSessao } from "@/lib/supabase/sessaoProxy";

/** Rotas acessíveis sem login. */
const ROTAS_PUBLICAS = ["/entrar", "/auth"];

/** Para onde vai quem já está logado e abre /entrar. */
const ROTA_INICIAL = "/inicio";

function ehRotaPublica(caminho: string) {
  return ROTAS_PUBLICAS.some((rota) => caminho === rota || caminho.startsWith(`${rota}/`));
}

/** Redireciona mantendo os cookies de sessão renovados. */
function redirecionar(destino: URL, respostaComSessao: NextResponse) {
  const redirecionamento = NextResponse.redirect(destino);
  for (const cookie of respostaComSessao.cookies.getAll()) redirecionamento.cookies.set(cookie);
  return redirecionamento;
}

export async function proxy(request: NextRequest) {
  const { resposta, logado } = await atualizarSessao(request);
  const { pathname, search } = request.nextUrl;

  if (!logado && !ehRotaPublica(pathname)) {
    const destino = new URL("/entrar", request.url);
    // Guarda a página pedida para voltar a ela depois do login
    if (pathname !== "/") destino.searchParams.set("proximo", pathname + search);
    return redirecionar(destino, resposta);
  }

  if (logado && pathname === "/entrar") {
    return redirecionar(new URL(ROTA_INICIAL, request.url), resposta);
  }

  return resposta;
}

export const config = {
  // Roda em tudo, menos arquivos estáticos, imagens, ícones, arquivos do app
  // instalável e a API (que confere o token sozinha e responde 401, não 307).
  matcher: [
    "/((?!api/|manifest\\.webmanifest$|sw\\.js$|sem-internet\\.html$|_next/static|_next/image|favicon.ico|icon|apple-icon|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
