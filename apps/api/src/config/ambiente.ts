/**
 * Variáveis de ambiente da API, validadas na inicialização.
 * Se faltar alguma, a API nem sobe — e diz exatamente o que falta.
 */
import { z } from "zod";

const esquemaAmbiente = z.object({
  PORTA: z.coerce.number().int().min(1).max(65535).default(3333),
  SUPABASE_URL: z.url(),
  SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  ORIGENS_PERMITIDAS: z
    .string()
    .default("http://localhost:3000")
    .transform((texto) =>
      texto
        .split(",")
        .map((origem) => origem.trim())
        .filter(Boolean),
    ),
});

export type Ambiente = z.infer<typeof esquemaAmbiente>;

function carregarAmbiente(): Ambiente {
  const resultado = esquemaAmbiente.safeParse({
    ...process.env,
    // Dentro do Next (deploy único) o front já define estes dois valores: reaproveita
    SUPABASE_URL: process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY:
      process.env.SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  });
  if (!resultado.success) {
    console.error(
      "❌ Variáveis de ambiente inválidas (veja apps/api/.env.example):\n" +
        z.prettifyError(resultado.error),
    );
    process.exit(1);
  }
  return resultado.data;
}

export const ambiente = carregarAmbiente();
