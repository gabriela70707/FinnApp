"use client";

/**
 * Sistema de feedback divertido: avisos (toasts) e chuva de confete.
 * Qualquer componente pode chamar `avisar()` ou `celebrar()` via `useCelebracao()`.
 */
import { createContext, use, useState } from "react";
import { cx } from "@/lib/classes";

type TipoAviso = "sucesso" | "info" | "alerta";

interface Aviso {
  id: number;
  emoji: string;
  texto: string;
  tipo: TipoAviso;
}

/** Um pedaço de confete com aparência e trajetória sorteadas. */
interface PedacoConfete {
  id: string;
  esquerda: number; // % da largura da tela
  cor: string;
  deriva: number; // deslocamento lateral em px
  giro: number; // graus
  duracao: number; // segundos
  atraso: number; // segundos
}

interface ValorCelebracao {
  /** Mostra um aviso rápido no canto da tela. */
  avisar: (texto: string, emoji?: string, tipo?: TipoAviso) => void;
  /** Aviso + chuva de confete, para conquistas e momentos especiais. */
  celebrar: (texto: string, emoji?: string) => void;
}

const ContextoCelebracao = createContext<ValorCelebracao | null>(null);

const CORES_CONFETE = ["#6B4EFF", "#2ED47A", "#FFD23F", "#FF6B9A", "#3DB2FF", "#FF8A3D"];
const QUANTIDADE_CONFETE = 70;
const DURACAO_AVISO_MS = 3200;
const DURACAO_CONFETE_MS = 3500;

/** Sorteia os pedaços de uma explosão de confete (feito no evento, nunca no render). */
function sortearConfete(lote: number): PedacoConfete[] {
  return Array.from({ length: QUANTIDADE_CONFETE }, (_, i) => ({
    id: `${lote}-${i}`,
    esquerda: Math.random() * 100,
    cor: CORES_CONFETE[i % CORES_CONFETE.length],
    deriva: (Math.random() - 0.5) * 240,
    giro: (Math.random() - 0.5) * 1080,
    duracao: 2 + Math.random() * 1.3,
    atraso: Math.random() * 0.4,
  }));
}

const ESTILO_AVISO: Record<TipoAviso, string> = {
  sucesso: "bg-menta-clara",
  info: "bg-white",
  alerta: "bg-rosa-claro",
};

let proximoId = 1;

export function CelebracaoProvider({ children }: { children: React.ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [confete, setConfete] = useState<PedacoConfete[]>([]);

  function avisar(texto: string, emoji = "✨", tipo: TipoAviso = "info") {
    const id = proximoId++;
    setAvisos((atuais) => [...atuais.slice(-2), { id, texto, emoji, tipo }]); // no máx. 3 na tela
    setTimeout(() => setAvisos((atuais) => atuais.filter((a) => a.id !== id)), DURACAO_AVISO_MS);
  }

  function celebrar(texto: string, emoji = "🎉") {
    avisar(texto, emoji, "sucesso");
    const lote = proximoId++;
    const novos = sortearConfete(lote);
    setConfete((atual) => [...atual, ...novos]);
    setTimeout(
      () => setConfete((atual) => atual.filter((p) => !p.id.startsWith(`${lote}-`))),
      DURACAO_CONFETE_MS,
    );
  }

  return (
    <ContextoCelebracao value={{ avisar, celebrar }}>
      {children}

      {/* Confete */}
      <div aria-hidden>
        {confete.map((p) => (
          <span
            key={p.id}
            className="pedaco-confete"
            style={
              {
                left: `${p.esquerda}%`,
                backgroundColor: p.cor,
                "--deriva": `${p.deriva}px`,
                "--giro": `${p.giro}deg`,
                "--duracao": `${p.duracao}s`,
                "--atraso": `${p.atraso}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Avisos (região "viva" para leitores de tela anunciarem) */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4 md:bottom-6 md:items-end md:pr-6"
      >
        {avisos.map((a) => (
          <div
            key={a.id}
            className={cx(
              "flex max-w-sm items-center gap-3 rounded-2xl border-2 border-tinta px-4 py-3 font-bold shadow-dura animate-surgir",
              ESTILO_AVISO[a.tipo],
            )}
          >
            <span className="text-2xl" aria-hidden>
              {a.emoji}
            </span>
            <span className="text-sm">{a.texto}</span>
          </div>
        ))}
      </div>
    </ContextoCelebracao>
  );
}

export function useCelebracao(): ValorCelebracao {
  const valor = use(ContextoCelebracao);
  if (!valor) throw new Error("useCelebracao precisa estar dentro de <CelebracaoProvider>.");
  return valor;
}
