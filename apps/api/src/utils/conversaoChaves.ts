/**
 * Conversão entre o formato do banco (snake_case, null) e o do domínio
 * (camelCase, campos opcionais ausentes), usada pelos repositórios.
 */

const paraSnake = (chave: string) => chave.replace(/[A-Z]/g, (letra) => `_${letra.toLowerCase()}`);
const paraCamel = (chave: string) => chave.replace(/_([a-z])/g, (_, letra: string) => letra.toUpperCase());

/**
 * Domínio → linha do banco. Campos `undefined` são omitidos (não mexe neles);
 * `null` é mantido de propósito (serve para limpar um campo, ex.: cartaoId).
 */
export function paraLinha(objeto: Record<string, unknown>): Record<string, unknown> {
  const linha: Record<string, unknown> = {};
  for (const [chave, valor] of Object.entries(objeto)) {
    if (valor !== undefined) linha[paraSnake(chave)] = valor;
  }
  return linha;
}

/**
 * Linha do banco → domínio. Remove colunas internas (`ocultar`) e campos
 * nulos (no domínio, "sem valor" é campo ausente: `cartaoId?: Id`).
 */
export function paraDominio<T>(linha: Record<string, unknown>, ocultar: readonly string[] = []): T {
  const objeto: Record<string, unknown> = {};
  for (const [coluna, valor] of Object.entries(linha)) {
    if (valor === null || ocultar.includes(coluna)) continue;
    objeto[paraCamel(coluna)] = valor;
  }
  return objeto as T;
}
