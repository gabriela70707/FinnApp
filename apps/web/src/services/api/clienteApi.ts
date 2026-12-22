/**
 * Cliente HTTP da API do FinnApp.
 *
 * Toda chamada leva o token da sessão do Supabase ("Authorization: Bearer ...").
 * Respostas de erro viram `ErroApi`, com a mensagem amigável que a API devolve.
 */
import { criarClienteSupabaseNavegador } from "@/lib/supabase/cliente";

/**
 * Endereço da API. Em produção ela roda no mesmo site (src/pages/api), então
 * o endereço é vazio. NEXT_PUBLIC_API_URL só é preciso se ela for hospedada à parte.
 */
const URL_API =
  process.env.NEXT_PUBLIC_API_URL ||
  (process.env.NODE_ENV === "production" ? "" : "http://localhost:3333");

export class ErroApi extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ErroApi";
  }
}

/** Token da sessão atual (o cliente do Supabase renova sozinho quando expira). */
async function obterToken(): Promise<string> {
  const { data } = await criarClienteSupabaseNavegador().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new ErroApi(401, "Sua sessão acabou. Entre de novo.");
  return token;
}

type Metodo = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/**
 * Faz uma requisição à API e devolve o JSON da resposta (ou undefined em 204).
 * @param caminho Ex.: "/api/gastos" ou "/api/cartoes/123".
 */
export async function chamarApi<T = void>(metodo: Metodo, caminho: string, corpo?: unknown): Promise<T> {
  const token = await obterToken();

  let resposta: Response;
  try {
    resposta = await fetch(`${URL_API}${caminho}`, {
      method: metodo,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(corpo !== undefined && { "Content-Type": "application/json" }),
      },
      body: corpo !== undefined ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    // Sem internet ou API fora do ar
    throw new ErroApi(0, "Não consegui falar com o servidor. Confere a internet?");
  }

  if (resposta.status === 204) return undefined as T;

  const json: unknown = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const mensagem =
      json && typeof json === "object" && "erro" in json && typeof json.erro === "string"
        ? json.erro
        : "Algo deu errado. Tenta de novo?";
    throw new ErroApi(resposta.status, mensagem);
  }
  return json as T;
}
