/**
 * Cofrinho da lista de desejos.
 */
import type { ItemDesejo } from "@finnapp/shared";
import type { ClienteBanco } from "../config/supabase";
import { guardarNoDesejo as guardarNoBanco } from "../repositories/operacoes.repository";
import { ErroHttp } from "../utils/ErroHttp";

/** Coloca (positivo) ou tira (negativo) dinheiro; nunca deixa o guardado negativo. */
export async function guardarNoDesejo(banco: ClienteBanco, id: string, valor: number): Promise<ItemDesejo> {
  const item = await guardarNoBanco(banco, id, valor);
  if (!item) throw ErroHttp.naoEncontrado("Desejo");
  return item;
}
