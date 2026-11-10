/**
 * "Pila", o mascote do app: uma moedinha que muda de cara conforme o humor do mês.
 * Desenhado em SVG puro (sem imagens externas), então escala sem perder qualidade.
 */
import type { NivelHumor } from "@finnapp/shared";
import { cx } from "@/lib/classes";

interface MascoteProps {
  nivel: NivelHumor;
  tamanho?: number; // em pixels
  className?: string;
}

/** Cor do corpo da moeda em cada humor (fica mais "quente" quando aperta). */
const COR_CORPO: Record<NivelHumor, string> = {
  de_boa: "#FFD23F",
  atento: "#FFD23F",
  apertado: "#FFB547",
  no_vermelho: "#FF8A3D",
};

const TINTA = "#1B1B2F";

/** Olhos e boca de cada humor. Separado do corpo para facilitar novas expressões. */
function Rosto({ nivel }: { nivel: NivelHumor }) {
  switch (nivel) {
    case "de_boa":
      // Óculos escuros + sorrisão
      return (
        <g>
          <rect x="30" y="40" width="18" height="12" rx="4" fill={TINTA} />
          <rect x="52" y="40" width="18" height="12" rx="4" fill={TINTA} />
          <path d="M47 44 h6" stroke={TINTA} strokeWidth="3" />
          <rect x="33" y="42" width="5" height="3" rx="1.5" fill="#fff" opacity="0.7" />
          <path d="M36 62 Q50 76 64 62" stroke={TINTA} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "atento":
      // Uma sobrancelha levantada, sorriso de canto
      return (
        <g>
          <path d="M31 36 L44 33" stroke={TINTA} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M56 38 L69 38" stroke={TINTA} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="38" cy="46" r="4.5" fill={TINTA} />
          <circle cx="62" cy="46" r="4.5" fill={TINTA} />
          <path d="M40 64 Q52 70 62 61" stroke={TINTA} strokeWidth="4" fill="none" strokeLinecap="round" />
        </g>
      );
    case "apertado":
      // Olhos preocupados, boca ondulada e gota de suor
      return (
        <g>
          <path d="M31 38 L43 41" stroke={TINTA} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M69 38 L57 41" stroke={TINTA} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="38" cy="48" r="4" fill={TINTA} />
          <circle cx="62" cy="48" r="4" fill={TINTA} />
          <path d="M36 66 q4 -5 8 0 t8 0 t8 0 t6 -2" stroke={TINTA} strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M78 30 q4 7 0 10 q-4 -3 0 -10" fill="#3DB2FF" stroke={TINTA} strokeWidth="2" />
        </g>
      );
    case "no_vermelho":
      // Olhos arregalados e boca em "O"
      return (
        <g>
          <circle cx="38" cy="45" r="8" fill="#fff" stroke={TINTA} strokeWidth="3" />
          <circle cx="62" cy="45" r="8" fill="#fff" stroke={TINTA} strokeWidth="3" />
          <circle cx="38" cy="46" r="3" fill={TINTA} />
          <circle cx="62" cy="46" r="3" fill={TINTA} />
          <ellipse cx="50" cy="66" rx="7" ry="8" fill={TINTA} />
        </g>
      );
  }
}

export function Mascote({ nivel, tamanho = 120, className }: MascoteProps) {
  return (
    <svg
      viewBox="0 0 100 110"
      width={tamanho}
      height={tamanho * 1.1}
      role="img"
      aria-label={`Mascote Pila com humor: ${nivel.replace("_", " ")}`}
      className={cx("overflow-visible", className)}
    >
      {/* Pezinhos */}
      <ellipse cx="38" cy="100" rx="9" ry="5" fill={TINTA} />
      <ellipse cx="62" cy="100" rx="9" ry="5" fill={TINTA} />
      {/* Corpo da moeda: borda externa + anel interno */}
      <circle cx="50" cy="52" r="44" fill={COR_CORPO[nivel]} stroke={TINTA} strokeWidth="4" />
      <circle cx="50" cy="52" r="35" fill="none" stroke={TINTA} strokeWidth="2" strokeDasharray="4 5" opacity="0.35" />
      {/* Brilho */}
      <path d="M22 34 Q26 20 40 15" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8" />
      {/* Bochechas */}
      <circle cx="28" cy="60" r="5" fill="#FF6B9A" opacity="0.5" />
      <circle cx="72" cy="60" r="5" fill="#FF6B9A" opacity="0.5" />
      <Rosto nivel={nivel} />
    </svg>
  );
}
