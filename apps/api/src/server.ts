/**
 * Inicialização do servidor HTTP: abre a porta e encerra com elegância
 * (termina as requisições em andamento antes de sair).
 */
import { criarApp } from "./app";
import { ambiente } from "./config/ambiente";

const servidor = criarApp().listen(ambiente.PORTA, () => {
  console.log(`🪙 API do FinnApp rodando em http://localhost:${ambiente.PORTA}`);
});

function encerrar(sinal: string) {
  console.log(`\n${sinal} recebido: encerrando a API...`);
  servidor.close(() => process.exit(0));
  // Se alguma conexão travar, força a saída
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on("SIGTERM", () => encerrar("SIGTERM"));
process.on("SIGINT", () => encerrar("SIGINT"));
