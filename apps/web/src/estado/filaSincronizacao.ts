/**
 * Fila que envia as requisições à API UMA DE CADA VEZ, na ordem das ações.
 *
 * Por que em fila? Com atualização otimista o usuário pode criar um cartão
 * e, logo em seguida, um gasto nesse cartão. Se as duas requisições fossem
 * em paralelo, o gasto poderia chegar antes do cartão e ser recusado.
 *
 * Se alguma falhar, avisamos e, quando a fila esvaziar, recarregamos tudo
 * do servidor: a tela volta a mostrar exatamente o que está salvo.
 */
import type { Requisicao } from "@/services/api/sincronizacao";

interface CallbacksFila {
  /** Uma requisição falhou (mensagem amigável para mostrar ao usuário). */
  aoFalhar: (mensagem: string, erro: unknown) => void;
  /** A fila esvaziou depois de alguma falha: hora de recarregar do servidor. */
  aoPrecisarRessincronizar: () => void;
}

export function criarFilaSincronizacao({ aoFalhar, aoPrecisarRessincronizar }: CallbacksFila) {
  let ultima: Promise<void> = Promise.resolve();
  let pendentes = 0;
  let houveFalha = false;

  function enfileirar(requisicao: Requisicao): Promise<void> {
    pendentes++;
    ultima = ultima.then(async () => {
      try {
        await requisicao();
      } catch (erro) {
        houveFalha = true;
        aoFalhar(erro instanceof Error ? erro.message : "Não foi possível salvar.", erro);
      } finally {
        pendentes--;
        if (pendentes === 0 && houveFalha) {
          houveFalha = false;
          aoPrecisarRessincronizar();
        }
      }
    });
    return ultima;
  }

  return {
    enfileirar,
    /** Há alterações ainda não confirmadas pelo servidor? */
    temPendencias: () => pendentes > 0,
  };
}

export type FilaSincronizacao = ReturnType<typeof criarFilaSincronizacao>;
