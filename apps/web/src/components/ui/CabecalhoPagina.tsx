/**
 * Cabeçalho padrão de cada página: emoji grande, título e subtítulo.
 */
interface CabecalhoPaginaProps {
  emoji: string;
  titulo: string;
  subtitulo?: string;
  children?: React.ReactNode; // ações à direita (ex.: seletor de mês)
}

export function CabecalhoPagina({ emoji, titulo, subtitulo, children }: CabecalhoPaginaProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-14 place-items-center rounded-2xl border-2 border-tinta bg-limao text-3xl shadow-dura-sm -rotate-3"
        >
          {emoji}
        </span>
        <div>
          <h1 className="font-display text-3xl font-extrabold leading-tight">{titulo}</h1>
          {subtitulo && <p className="text-sm text-tinta/70">{subtitulo}</p>}
        </div>
      </div>
      {children}
    </header>
  );
}
