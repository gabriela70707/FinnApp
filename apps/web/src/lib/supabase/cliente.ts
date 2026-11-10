/**
 * Cliente Supabase para Client Components (roda no navegador).
 * A sessão fica em cookies, então o servidor e o proxy enxergam o mesmo login.
 */
import { createBrowserClient } from "@supabase/ssr";
import { lerConfigSupabase } from "./config";

export function criarClienteSupabaseNavegador() {
  const { url, chavePublica } = lerConfigSupabase();
  // createBrowserClient já reaproveita uma única instância no navegador.
  return createBrowserClient(url, chavePublica);
}
