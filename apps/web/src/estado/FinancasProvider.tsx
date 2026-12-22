"use client";

/**
 * Provedor central dos dados financeiros.
 *
 * Responsabilidades:
 *  1. Carregar o estado da API e enviar cada alteração para ela
 *     (atualização otimista: a tela muda na hora, a API confirma depois).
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
  type DadosUsuario,
  type DataISO,
  type Humor,
  type OrcamentoDeHoje,
  type ResumoMensal,
} from "@finnapp/shared";
import { createContext, use, useEffect, useReducer, useRef, useState } from "react";
import { useCelebracao } from "@/components/modules/celebracao/CelebracaoProvider";
import { TelaCarregando } from "@/components/modules/layout/TelaCarregando";
import { TelaErroCarregamento } from "@/components/modules/layout/TelaErroCarregamento";
import { dataDeHoje } from "@/lib/datas";
import { criarClienteSupabaseNavegador } from "@/lib/supabase/cliente";
import { ErroApi } from "@/services/api/clienteApi";
import { financasApi } from "@/services/api/financasApi";
import { importarDados, requisicaoDaAcao } from "@/services/api/sincronizacao";
import { criarFilaSincronizacao } from "./filaSincronizacao";
import { redutor, type Acao } from "./redutor";
import { ESTADO_VAZIO, type EstadoApp } from "./tipos";

export interface ValorFinancas {
  estado: EstadoApp;
  /** Aplica a ação na tela e a envia para a API. */
  despachar: (acao: Acao) => void;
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
  /** Substitui tudo por um conjunto de dados (ex.: dados de exemplo) e envia para a conta. */
  importar: (dados: DadosUsuario) => void;
}

const ContextoFinancas = createContext<ValorFinancas | null>(null);

/** Erro de carregamento (para <ComDados> mostrar a tela de erro em vez da de carregamento). */
interface StatusCarregamento {
  erro: string | null;
  tentarDeNovo: () => void;
}
const ContextoStatus = createContext<StatusCarregamento>({ erro: null, tentarDeNovo: () => {} });

/**
 * A API recusou a sessão: encerra a sessão local e volta para o login.
 * Encerrar antes é importante: se só redirecionasse, o proxy (que ainda vê
 * os cookies) mandaria de volta para o app, num vai e volta sem fim.
 */
async function irParaLogin() {
  await criarClienteSupabaseNavegador().auth.signOut().catch(() => {});
  const proximo = encodeURIComponent(window.location.pathname);
  window.location.assign(`/entrar?proximo=${proximo}&erro=sessao`);
}

/* ------------------------------------------------------------------ */
/* Etapa 1: carregamento e sincronização com a API                     */
/* ------------------------------------------------------------------ */

export function FinancasProvider({ children }: { children: React.ReactNode }) {
  const { avisar } = useCelebracao();
  const [estado, despacharLocal] = useReducer(redutor, ESTADO_VAZIO);
  // `hoje` só existe no navegador: enquanto for null, os dados não foram carregados
  const [hoje, setHoje] = useState<DataISO | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [tentativa, setTentativa] = useState(0);

  // Cópia síncrona do estado: cada ação precisa do estado "de antes" dela,
  // mesmo que o React ainda não tenha renderizado a ação anterior.
  const estadoAtual = useRef<EstadoApp>(ESTADO_VAZIO);

  function aplicarLocalmente(acao: Acao) {
    estadoAtual.current = redutor(estadoAtual.current, acao);
    despacharLocal(acao);
  }

  async function recarregarDoServidor() {
    const dados = await financasApi.carregarEstado();
    aplicarLocalmente({ tipo: "substituirTudo", estado: dados });
  }

  // Uma fila só durante toda a vida do app (criada uma vez)
  const [fila] = useState(() =>
    criarFilaSincronizacao({
      aoFalhar: (mensagem, erroOriginal) => {
        if (erroOriginal instanceof ErroApi && erroOriginal.status === 401) return void irParaLogin();
        avisar(`Não salvou: ${mensagem}`, "⚠️", "alerta");
      },
      // Depois de uma falha a tela pode estar diferente do servidor: recarrega tudo
      aoPrecisarRessincronizar: () => {
        recarregarDoServidor().catch(() => {
          avisar("Não consegui atualizar seus dados. Recarregue a página.", "⚠️", "alerta");
        });
      },
    }),
  );

  // Carrega os dados da API ao montar (e a cada "tentar de novo")
  useEffect(() => {
    let ativo = true;
    financasApi
      .carregarEstado()
      .then((dados) => {
        if (!ativo) return;
        estadoAtual.current = dados;
        despacharLocal({ tipo: "substituirTudo", estado: dados });
        setErro(null);
        setHoje(dataDeHoje());
      })
      .catch((falha: unknown) => {
        if (!ativo) return;
        if (falha instanceof ErroApi && falha.status === 401) return void irParaLogin();
        setErro(falha instanceof Error ? falha.message : "Erro desconhecido.");
      });
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  // Pede confirmação antes de fechar a aba se ainda há alterações indo para o servidor
  useEffect(() => {
    function aoSair(evento: BeforeUnloadEvent) {
      if (fila.temPendencias()) evento.preventDefault();
    }
    window.addEventListener("beforeunload", aoSair);
    return () => window.removeEventListener("beforeunload", aoSair);
  }, [fila]);

  /** Muda a tela na hora e manda a mesma alteração para a API (pela fila). */
  function despachar(acao: Acao) {
    const antes = estadoAtual.current;
    aplicarLocalmente(acao);
    const requisicao = requisicaoDaAcao(acao, antes);
    if (requisicao) fila.enfileirar(requisicao);
  }

  function resetar() {
    aplicarLocalmente({ tipo: "substituirTudo", estado: ESTADO_VAZIO });
    fila.enfileirar(financasApi.apagarTudo);
  }

  function importar(dados: DadosUsuario) {
    aplicarLocalmente({ tipo: "substituirTudo", estado: dados });
    fila.enfileirar(() => importarDados(dados));
  }

  const status: StatusCarregamento = {
    erro,
    tentarDeNovo: () => {
      setErro(null);
      setTentativa((n) => n + 1);
    },
  };

  // Ainda carregando: as páginas renderizam normalmente (cabeçalhos etc.),
  // e só os trechos envoltos em <ComDados> mostram carregamento (ou erro).
  if (!hoje) {
    return (
      <ContextoStatus value={status}>
        <ContextoFinancas value={null}>{children}</ContextoFinancas>
      </ContextoStatus>
    );
  }

  return (
    <ProvedorCarregado
      estado={estado}
      despachar={despachar}
      hoje={hoje}
      resetar={resetar}
      importar={importar}
    >
      {children}
    </ProvedorCarregado>
  );
}

/* ------------------------------------------------------------------ */
/* Etapa 2: dados derivados (só roda com os dados já carregados)       */
/* ------------------------------------------------------------------ */

interface ProvedorCarregadoProps
  extends Pick<ValorFinancas, "estado" | "despachar" | "hoje" | "resetar" | "importar"> {
  children: React.ReactNode;
}

function ProvedorCarregado({ estado, despachar, hoje, resetar, importar, children }: ProvedorCarregadoProps) {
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
    resetar,
    importar,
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

/** Mostra o conteúdo só depois que os dados carregaram; antes, a tela de carregamento (ou de erro). */
export function ComDados({ children }: { children: React.ReactNode }) {
  const dados = use(ContextoFinancas);
  const { erro, tentarDeNovo } = use(ContextoStatus);
  if (dados) return children;
  if (erro) return <TelaErroCarregamento mensagem={erro} aoTentarDeNovo={tentarDeNovo} />;
  return <TelaCarregando />;
}
