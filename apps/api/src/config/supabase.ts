/**
 * Cliente Supabase POR REQUISIÇÃO, autenticado com o token do usuário.
 *
 * Por que não um cliente único com a chave secreta (service_role)?
 * Porque assim o banco sabe QUEM está pedindo, e as políticas RLS
 * continuam valendo: mesmo com um bug na API, um usuário não alcança
 * os dados de outro.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ambiente } from "./ambiente";

export type ClienteBanco = SupabaseClient;

export function criarClienteDoUsuario(tokenDeAcesso: string): ClienteBanco {
  return createClient(ambiente.SUPABASE_URL, ambiente.SUPABASE_PUBLISHABLE_KEY, {
    global: { headers: { Authorization: `Bearer ${tokenDeAcesso}` } },
    // Servidor não guarda sessão: cada requisição traz o próprio token
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
