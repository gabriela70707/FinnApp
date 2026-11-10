/**
 * Fábrica de repositórios CRUD: a maioria das tabelas só precisa de
 * listar, criar, atualizar e remover. Cada recurso informa a tabela e
 * quais colunas internas esconder; a conversão snake/camel é automática.
 *
 * O cliente `banco` é o do usuário logado (RLS ativo), então nenhuma
 * consulta aqui precisa filtrar por user_id: o banco já faz isso.
 */
import type { ClienteBanco } from "../config/supabase";
import { paraDominio, paraLinha } from "../utils/conversaoChaves";
import { ErroHttp } from "../utils/ErroHttp";
import { lancarErroBanco } from "./erroBanco";

interface OpcoesRepositorio {
  tabela: string;
  /** Nome amigável para mensagens de erro (ex.: "Cartão"). */
  nome: string;
  /** Colunas que não vão para o domínio. `user_id` é sempre escondida. */
  ocultar?: readonly string[];
  /** Ordenação padrão da listagem. */
  ordenarPor?: string;
}

export interface Repositorio<T> {
  listar(banco: ClienteBanco): Promise<T[]>;
  buscar(banco: ClienteBanco, id: string): Promise<T>;
  criar(banco: ClienteBanco, dados: object): Promise<T>;
  atualizar(banco: ClienteBanco, id: string, mudancas: object): Promise<T>;
  remover(banco: ClienteBanco, id: string): Promise<void>;
}

export function criarRepositorio<T>({
  tabela,
  nome,
  ocultar = [],
  ordenarPor = "criado_em",
}: OpcoesRepositorio): Repositorio<T> {
  const colunasOcultas = ["user_id", ...ocultar];
  const converter = (linha: Record<string, unknown>) => paraDominio<T>(linha, colunasOcultas);

  const repositorio: Repositorio<T> = {
    async listar(banco) {
      const { data, error } = await banco.from(tabela).select("*").order(ordenarPor);
      if (error) lancarErroBanco(error);
      return data.map(converter);
    },

    async buscar(banco, id) {
      const { data, error } = await banco.from(tabela).select("*").eq("id", id).maybeSingle();
      if (error) lancarErroBanco(error);
      if (!data) throw ErroHttp.naoEncontrado(nome);
      return converter(data);
    },

    async criar(banco, dados) {
      const { data, error } = await banco
        .from(tabela)
        .insert(paraLinha(dados as Record<string, unknown>))
        .select("*")
        .single();
      if (error) lancarErroBanco(error);
      return converter(data);
    },

    async atualizar(banco, id, mudancas) {
      const linha = paraLinha(mudancas as Record<string, unknown>);
      // PATCH vazio: nada a mudar, só devolve o registro atual
      if (Object.keys(linha).length === 0) return repositorio.buscar(banco, id);

      const { data, error } = await banco
        .from(tabela)
        .update(linha)
        .eq("id", id)
        .select("*")
        .maybeSingle();
      if (error) lancarErroBanco(error);
      // Sem linha = não existe OU é de outro usuário (o RLS esconde). Os dois viram 404.
      if (!data) throw ErroHttp.naoEncontrado(nome);
      return converter(data);
    },

    async remover(banco, id) {
      const { data, error } = await banco.from(tabela).delete().eq("id", id).select("id");
      if (error) lancarErroBanco(error);
      if (data.length === 0) throw ErroHttp.naoEncontrado(nome);
    },
  };
  return repositorio;
}
