"use client";

/**
 * Provedor central dos dados financeiros.
 *
 * Responsabilidades:
 *  1. Carregar e salvar o estado (via repositório).
 *  2. Guardar o mês selecionado na tela.
 *  3. Calcular os dados derivados (resumo, humor, sequência, conquistas)
 *     usando as regras do pacote compartilhado.
 *  4. Comemorar quando uma conquista nova é desbloqueada.
 */
import {
  avaliarConquistas,
  calcularHumor,
  calcularOrcamentoDeHoje,
  calcularResumoMensal,
  calcularMaiorSequencia,
  calcularSequenciaAtual,
  competenciaDaData,
  somarMeses,
  type Competencia,
  type ConquistaAvaliada,
  type DataISO,
  type Humor,
  type OrcamentoDeHoje,
  type ResumoMensal,
} from "@finnapp/shared";
import { createContext, use, useEffect, useReducer, useRef, useState, type Dispatch } from "react";
import { useCelebracao } from "@/components/modules/celebracao/CelebracaoProvider";
import { TelaCarregando } from "@/components/modules/layout/TelaCarregando";
import { dataDeHoje } from "@/lib/datas";
import { repositorioFinancas } from "@/services/repositorioFinancas";
import { redutor, type Acao } from "./redutor";
import { ESTADO_VAZIO, type EstadoApp } from "./tipos";

export interface ValorFinancas {
  estado: EstadoApp;
  despachar: Dispatch<Acao>;
  hoje: DataISO;

  /** Mês exibido nas telas (pode ser diferente do mês atual). */
  competencia: Competencia;
  ehMesAtual: boolean;
  navegarMes: (deslocamento: number) => void;
  voltarParaMesAtual: () => void;

  /** Resumo do mês selecionado. */
  resumo: ResumoMensal;
  humor: Humor;
  /** `null` quando o mês selecionado não é o atual. */
  orcamentoHoje: OrcamentoDeHoje | null;
  sequencia: number;
  /** Recorde de dias seguidos. */
  maiorSequencia: number;
  conquistas: ConquistaAvaliada[];
  /** Apaga tudo e começa do zero. */
  resetar: () => void;
}

const ContextoFinancas = createContext<ValorFinancas | null>(null);

/* ------------------------------------------------------------------ */
/* Etapa 1: carregamento                                               */
/* ------------------------------------------------------------------ */

export function FinancasProvider({ children }: { children: React.ReactNode }) {
  const [estado, despachar] = useReducer(redutor, ESTADO_VAZIO);
  // `hoje` só existe no navegador: enquanto for null, os dados não foram carregados
  const [hoje, setHoje] = useState<DataISO | null>(null);

  // Carrega os dados salvos uma única vez, ao montar
  useEffect(() => {
    let ativo = true;
    repositorioFinancas.carregar().then((salvo) => {
      if (!ativo) return;
      if (salvo) despachar({ tipo: "substituirTudo", estado: salvo });
      setHoje(dataDeHoje());
    });
    return () => {
      ativo = false;
    };
  }, []);

  // Salva automaticamente a cada mudança (depois de carregado)
  useEffect(() => {
    if (hoje) repositorioFinancas.salvar(estado);
  }, [estado, hoje]);

  // Ainda carregando: as páginas renderizam normalmente (cabeçalhos etc.),
  // e só os trechos envoltos em <ComDados> mostram a tela de carregamento.
  if (!hoje) return <ContextoFinancas value={null}>{children}</ContextoFinancas>;

  return (
    <ProvedorCarregado estado={estado} despachar={despachar} hoje={hoje}>
      {children}
    </ProvedorCarregado>
  );
}

/* ------------------------------------------------------------------ */
/* Etapa 2: dados derivados (só roda com os dados já carregados)       */
/* ------------------------------------------------------------------ */

interface ProvedorCarregadoProps {
  estado: EstadoApp;
  despachar: Dispatch<Acao>;
  hoje: DataISO;
  children: React.ReactNode;
}

function ProvedorCarregado({ estado, despachar, hoje, children }: ProvedorCarregadoProps) {
  const { celebrar } = useCelebracao();
  const mesAtual = competenciaDaData(hoje);
  const [competencia, setCompetencia] = useState<Competencia>(mesAtual);

  // Regras de negócio vindas do pacote compartilhado
  // (o React Compiler memoriza esses cálculos automaticamente)
  const resumo = calcularResumoMensal(estado, competencia, hoje);
  const resumoMesAtual =
    competencia === mesAtual ? resumo : calcularResumoMensal(estado, mesAtual, hoje);

  const diasAtivos = [...estado.gastosDiarios.map((g) => g.data), ...estado.checkinsSemGasto];
  const sequencia = calcularSequenciaAtual(diasAtivos, hoje);
  const maiorSequencia = calcularMaiorSequencia(diasAtivos, hoje);

  const conquistas = avaliarConquistas({
    dados: estado,
    itensDesejo: estado.itensDesejo,
    resumoAtual: resumoMesAtual,
    sequenciaAtual: sequencia,
    maiorSequencia,
  });

  useComemorarNovasConquistas(conquistas, celebrar);

  const valor: ValorFinancas = {
    estado,
    despachar,
    hoje,
    competencia,
    ehMesAtual: competencia === mesAtual,
    navegarMes: (deslocamento) => setCompetencia((c) => somarMeses(c, deslocamento)),
    voltarParaMesAtual: () => setCompetencia(mesAtual),
    resumo,
    humor: calcularHumor(resumo),
    orcamentoHoje: calcularOrcamentoDeHoje(resumo, estado.gastosDiarios, hoje),
    sequencia,
    maiorSequencia,
    conquistas,
    resetar: () => {
      repositorioFinancas.limpar();
      despachar({ tipo: "substituirTudo", estado: ESTADO_VAZIO });
    },
  };

  return <ContextoFinancas value={valor}>{children}</ContextoFinancas>;
}

/**
 * Compara as conquistas desbloqueadas com as da renderização anterior
 * e solta confete para cada conquista nova. Na primeira carga não
 * comemora nada (senão comemoraria tudo que já estava desbloqueado).
 */
function useComemorarNovasConquistas(
  conquistas: ConquistaAvaliada[],
  celebrar: (texto: string, emoji?: string) => void,
) {
  const anteriores = useRef<Set<string> | null>(null);
  const idsDesbloqueados = conquistas
    .filter((c) => c.desbloqueada)
    .map((c) => c.id)
    .join(",");

  useEffect(() => {
    const atuais = new Set(idsDesbloqueados.split(",").filter(Boolean));
    if (anteriores.current) {
      for (const conquista of conquistas) {
        if (atuais.has(conquista.id) && !anteriores.current.has(conquista.id)) {
          celebrar(`Conquista desbloqueada: ${conquista.titulo}!`, conquista.emoji);
        }
      }
    }
    anteriores.current = atuais;
    // Só reage quando o conjunto de conquistas desbloqueadas muda
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idsDesbloqueados]);
}

/**
 * Acesso aos dados financeiros em qualquer componente cliente.
 * Só pode ser usado dentro de <ComDados> (garante que os dados já carregaram).
 */
export function useFinancas(): ValorFinancas {
  const valor = use(ContextoFinancas);
  if (!valor) throw new Error("useFinancas precisa estar dentro de <ComDados>.");
  return valor;
}

/** Versão tolerante: retorna `null` enquanto os dados ainda estão carregando. */
export function useFinancasOpcional(): ValorFinancas | null {
  return use(ContextoFinancas);
}

/** Mostra o conteúdo só depois que os dados carregaram; antes, a tela de carregamento. */
export function ComDados({ children }: { children: React.ReactNode }) {
  return use(ContextoFinancas) ? children : <TelaCarregando />;
}
