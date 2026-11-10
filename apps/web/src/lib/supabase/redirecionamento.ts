/**
 * Validação do destino pós-login ("?proximo=/gastos").
 *
 * Só aceita caminhos internos: evita "open redirect", em que alguém monta um
 * link de login que, depois de entrar, joga a pessoa para um site malicioso.
 */
const DESTINO_PADRAO = "/inicio";

export function destinoSeguro(proximo: string | null | undefined): string {
  if (!proximo) return DESTINO_PADRAO;
  // Precisa começar com "/" mas não com "//" ou "/\" (que o navegador trata como outro site)
  if (!proximo.startsWith("/") || proximo.startsWith("//") || proximo.startsWith("/\\")) {
    return DESTINO_PADRAO;
  }
  return proximo;
}
