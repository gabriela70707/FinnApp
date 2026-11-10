/**
 * Erro "esperado" da API, com status HTTP e mensagem segura para o cliente.
 * Qualquer outro erro vira 500 com mensagem genérica (detalhes só no log).
 */
export class ErroHttp extends Error {
  constructor(
    readonly status: number,
    message: string,
    /** Detalhes extras para o cliente (ex.: campos inválidos). */
    readonly detalhes?: unknown,
  ) {
    super(message);
    this.name = "ErroHttp";
  }

  static naoEncontrado(oQue = "Registro") {
    return new ErroHttp(404, `${oQue} não encontrado.`);
  }
}
