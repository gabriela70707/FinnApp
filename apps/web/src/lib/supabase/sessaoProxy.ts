/**
 * Renovação da sessão do Supabase dentro do proxy (antigo "middleware").
 *
 * A cada requisição, confere o login e, se o token estiver perto de expirar,
 * troca por um novo e grava os cookies atualizados na resposta.
 */
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { lerConfigSupabase } from "./config";

export interface ResultadoSessao {
  /** Resposta que DEVE ser usada (ou ter os cookies copiados), pois carrega a sessão renovada. */
  resposta: NextResponse;
  /** Se há um usuário logado com token válido. */
  logado: boolean;
}

export async function atualizarSessao(request: NextRequest): Promise<ResultadoSessao> {
  const { url, chavePublica } = lerConfigSupabase();
  let resposta = NextResponse.next({ request });

  const supabase = createServerClient(url, chavePublica, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesParaGravar, cabecalhos) => {
        // Atualiza a requisição (para o resto do app ver o token novo)...
        for (const { name, value } of cookiesParaGravar) request.cookies.set(name, value);
        resposta = NextResponse.next({ request });
        // ...e a resposta (para o navegador guardar o token novo).
        for (const { name, value, options } of cookiesParaGravar) {
          resposta.cookies.set(name, value, options);
        }
        // Cabeçalhos anti-cache: uma página com sessão nunca pode ir para cache compartilhado.
        for (const [nome, valor] of Object.entries(cabecalhos)) resposta.headers.set(nome, valor);
      },
    },
  });

  // IMPORTANTE: não colocar código entre a criação do cliente e esta chamada.
  // getClaims() valida a assinatura do token (getSession() não valida).
  const { data } = await supabase.auth.getClaims();

  return { resposta, logado: Boolean(data?.claims?.sub) };
}
