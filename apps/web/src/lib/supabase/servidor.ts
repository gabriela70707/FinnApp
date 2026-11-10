/**
 * Cliente Supabase para o servidor (Route Handlers, Server Actions, Server Components).
 * Crie um novo a cada requisição: ele lê e grava os cookies daquela requisição.
 */
import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { lerConfigSupabase } from "./config";

export async function criarClienteSupabaseServidor() {
  const { url, chavePublica } = lerConfigSupabase();
  const cookieStore = await cookies();

  return createServerClient(url, chavePublica, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesParaGravar) => {
        try {
          for (const { name, value, options } of cookiesParaGravar) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components não podem gravar cookies. Tudo bem:
          // o proxy (src/proxy.ts) já renova a sessão a cada navegação.
        }
      },
    },
  });
}
