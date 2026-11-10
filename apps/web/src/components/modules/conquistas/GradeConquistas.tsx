"use client";

/**
 * Sala de troféus: conquistas desbloqueadas e bloqueadas, e a sequência de dias.
 */
import { useState } from "react";
import { MARCOS_SEQUENCIA } from "@finnapp/shared";
import { BarraProgresso } from "@/components/ui/BarraProgresso";
import { Botao } from "@/components/ui/Botao";
import { Cartao, TituloCartao } from "@/components/ui/Cartao";
import { useFinancas } from "@/estado/FinancasProvider";
import { cx } from "@/lib/classes";

export function GradeConquistas() {
  const { conquistas, sequencia, maiorSequencia } = useFinancas();
  const desbloqueadas = conquistas.filter((c) => c.desbloqueada).length;
  // Próximo troféu de sequência ainda não conquistado (null = todos conquistados)
  const proximoMarco = MARCOS_SEQUENCIA.find((m) => m > maiorSequencia) ?? null;
  const faltamDias = proximoMarco === null ? 0 : proximoMarco - sequencia;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Cartao cor="tinta" className="flex flex-col gap-2">
          <p className="text-sm font-bold text-creme/70">Sequência atual</p>
          <p className="font-display text-5xl font-extrabold">
            🔥 {sequencia} <span className="text-2xl">{sequencia === 1 ? "dia" : "dias"}</span>
          </p>
          <p className="text-sm text-creme/80">
            Registre um gasto ou faça o check-in &quot;não gastei nada&quot; todo dia pra manter o fogo aceso.
          </p>
          <p className="text-sm text-creme/80">
            {proximoMarco === null ? (
              <>Todos os troféus de sequência conquistados. Lenda! 💯</>
            ) : (
              <>
                Próximo troféu: <strong>{proximoMarco} dias seguidos</strong> (faltam {faltamDias}).
              </>
            )}
            {maiorSequencia > sequencia && <> Seu recorde: {maiorSequencia} dias.</>}
          </p>
        </Cartao>
        <Cartao cor="limao" className="flex flex-col gap-3">
          <p className="text-sm font-bold">Coleção de troféus</p>
          <p className="font-display text-5xl font-extrabold">
            {desbloqueadas}
            <span className="text-2xl text-tinta/50">/{conquistas.length}</span>
          </p>
          <BarraProgresso percentual={(desbloqueadas / conquistas.length) * 100} cor="roxo" rotulo="Troféus desbloqueados" />
        </Cartao>
      </div>

      <Cartao className="flex flex-col gap-4">
        <TituloCartao>Todos os troféus</TituloCartao>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {conquistas.map((c) => (
            <li
              key={c.id}
              className={cx(
                "flex flex-col items-center gap-1.5 rounded-2xl border-2 border-tinta p-4 text-center transition-transform",
                c.desbloqueada ? "bg-limao-claro shadow-dura-sm hover:-rotate-2" : "border-dashed bg-tinta/5",
              )}
            >
              <span className={cx("text-4xl", !c.desbloqueada && "opacity-40 grayscale")} aria-hidden>
                {c.desbloqueada ? c.emoji : "🔒"}
              </span>
              <p className="font-display font-bold leading-tight">{c.titulo}</p>
              <p className="text-xs text-tinta/70">{c.descricao}</p>
              <span className="sr-only">{c.desbloqueada ? "Desbloqueada" : "Bloqueada"}</span>
            </li>
          ))}
        </ul>
      </Cartao>
    </div>
  );
}

/** Zona de perigo: apagar todos os dados (com confirmação em dois cliques). */
export function ZonaDePerigo() {
  const { resetar } = useFinancas();
  return (
    <Cartao className="flex flex-col gap-3 border-dashed">
      <TituloCartao>⚙️ Recomeçar do zero</TituloCartao>
      <p className="text-sm text-tinta/70">Apaga todos os dados salvos neste navegador. Não dá pra desfazer.</p>
      <ConfirmarDuasVezes aoConfirmar={resetar} />
    </Cartao>
  );
}

function ConfirmarDuasVezes({ aoConfirmar }: { aoConfirmar: () => void }) {
  const [confirmando, setConfirmando] = useState(false);
  if (!confirmando) {
    return (
      <Botao variante="neutro" className="self-start" onClick={() => setConfirmando(true)}>
        Apagar tudo
      </Botao>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-sm font-bold">Tem certeza mesmo?</span>
      <Botao
        variante="perigo"
        onClick={() => {
          aoConfirmar();
          setConfirmando(false);
        }}
      >
        Sim, apagar
      </Botao>
      <Botao variante="fantasma" onClick={() => setConfirmando(false)}>
        Cancelar
      </Botao>
    </div>
  );
}
