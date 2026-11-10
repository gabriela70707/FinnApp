/**
 * Mensagem amigável exibida quando uma lista ainda não tem itens.
 */
interface EstadoVazioProps {
  emoji: string;
  titulo: string;
  texto?: string;
  children?: React.ReactNode; // ações opcionais (botões)
}

export function EstadoVazio({ emoji, titulo, texto, children }: EstadoVazioProps) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-tinta/30 px-4 py-8 text-center">
      <span className="text-4xl animate-flutuar" aria-hidden>
        {emoji}
      </span>
      <p className="font-display text-lg font-bold">{titulo}</p>
      {texto && <p className="max-w-sm text-sm text-tinta/70">{texto}</p>}
      {children && <div className="mt-2 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}
