/**
 * Camada de persistência do front-end.
 *
 * Hoje os dados ficam no localStorage do navegador. Quando a API Express
 * estiver pronta, basta criar outra implementação de `RepositorioFinancas`
 * (ex.: `repositorioApi`) e trocar a exportação no final do arquivo —
 * o resto do app não precisa mudar.
 */
import { ESTADO_VAZIO, type EstadoApp } from "@/estado/tipos";

export interface RepositorioFinancas {
  carregar(): Promise<EstadoApp | null>;
  salvar(estado: EstadoApp): Promise<void>;
  limpar(): Promise<void>;
}

/** Chave versionada: se o formato mudar, basta trocar para "v2" e migrar. */
const CHAVE_ARMAZENAMENTO = "finnapp:estado:v1";

const repositorioLocal: RepositorioFinancas = {
  async carregar() {
    try {
      const bruto = localStorage.getItem(CHAVE_ARMAZENAMENTO);
      if (!bruto) return null;
      // Mescla com o estado vazio para tolerar campos novos ainda não salvos
      return { ...ESTADO_VAZIO, ...(JSON.parse(bruto) as Partial<EstadoApp>) };
    } catch {
      // Dados corrompidos ou armazenamento bloqueado: começa do zero
      return null;
    }
  },

  async salvar(estado) {
    try {
      localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(estado));
    } catch {
      // Armazenamento cheio ou bloqueado (ex.: aba anônima). Ignora silenciosamente.
    }
  },

  async limpar() {
    try {
      localStorage.removeItem(CHAVE_ARMAZENAMENTO);
    } catch {
      /* ignora */
    }
  },
};

export const repositorioFinancas: RepositorioFinancas = repositorioLocal;
