"use client";

/**
 * Convite para instalar o app. Some quando ele já está instalado.
 *  - Chrome/Edge/Android: botão que abre a janela de instalação do navegador.
 *  - iPhone/iPad: a Apple não permite botão, então mostramos o passo a passo.
 */
import { useEffect, useState } from "react";
import { Botao } from "@/components/ui/Botao";

/** Evento do Chrome/Edge (ainda não existe nos tipos do TypeScript). */
interface EventoInstalacao extends Event {
  prompt: () => Promise<unknown>;
}

function estaInstalado() {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator && navigator.standalone === true)
  );
}

function ehIOS() {
  // iPads recentes se apresentam como Mac, mas têm tela de toque
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1)
  );
}

export function InstalarApp() {
  const [evento, setEvento] = useState<EventoInstalacao | null>(null);
  const [mostrarPassosIOS, setMostrarPassosIOS] = useState(false);

  useEffect(() => {
    // Só dá para saber no navegador; o servidor sempre renderiza vazio
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMostrarPassosIOS(ehIOS() && !estaInstalado());

    function aoPoderInstalar(e: Event) {
      e.preventDefault(); // guarda para abrir quando a pessoa tocar no botão
      setEvento(e as EventoInstalacao);
    }
    const aoInstalar = () => setEvento(null);
    window.addEventListener("beforeinstallprompt", aoPoderInstalar);
    window.addEventListener("appinstalled", aoInstalar);
    return () => {
      window.removeEventListener("beforeinstallprompt", aoPoderInstalar);
      window.removeEventListener("appinstalled", aoInstalar);
    };
  }, []);

  if (evento) {
    return (
      <Botao
        variante="destaque"
        className="w-full"
        onClick={() => {
          void evento.prompt();
          setEvento(null); // o navegador só deixa usar cada evento uma vez
        }}
      >
        Instalar o FinnApp
      </Botao>
    );
  }

  if (mostrarPassosIOS) {
    return (
      <p className="rounded-xl border-2 border-tinta bg-limao-claro px-3 py-2 text-sm">
        <strong>Quer instalar?</strong> Toque em Compartilhar e depois em{" "}
        <strong>Adicionar à Tela de Início</strong>.
      </p>
    );
  }

  return null;
}
