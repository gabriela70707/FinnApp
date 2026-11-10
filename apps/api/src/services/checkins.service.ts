/**
 * Check-ins "hoje não gastei nada" (mantêm a sequência de dias).
 */
import type { DataISO } from "@finnapp/shared";
import type { ClienteBanco } from "../config/supabase";
import { desmarcarCheckin, marcarCheckin } from "../repositories/operacoes.repository";

export function fazerCheckin(banco: ClienteBanco, data: DataISO): Promise<void> {
  return marcarCheckin(banco, data);
}

export function desfazerCheckin(banco: ClienteBanco, data: DataISO): Promise<void> {
  return desmarcarCheckin(banco, data);
}
