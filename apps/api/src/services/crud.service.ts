/**
 * Service CRUD padrão: para recursos sem regra de negócio extra, apenas
 * repassa ao repositório. Recursos com regras próprias sobrescrevem só
 * o método necessário (ex.: parcelados validam o "atualizar").
 */
import type { ClienteBanco } from "../config/supabase";
import type { Repositorio } from "../repositories/criarRepositorio";

export interface ServicoCrud<T> {
  listar(banco: ClienteBanco): Promise<T[]>;
  criar(banco: ClienteBanco, dados: object): Promise<T>;
  atualizar(banco: ClienteBanco, id: string, mudancas: object): Promise<T>;
  remover(banco: ClienteBanco, id: string): Promise<void>;
}

export function criarServicoCrud<T>(
  repositorio: Repositorio<T>,
  sobrescritas: Partial<ServicoCrud<T>> = {},
): ServicoCrud<T> {
  return {
    listar: (banco) => repositorio.listar(banco),
    criar: (banco, dados) => repositorio.criar(banco, dados),
    atualizar: (banco, id, mudancas) => repositorio.atualizar(banco, id, mudancas),
    remover: (banco, id) => repositorio.remover(banco, id),
    ...sobrescritas,
  };
}
