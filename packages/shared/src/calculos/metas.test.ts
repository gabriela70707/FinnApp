import { describe, expect, it } from "vitest";
import { criarDesejo } from "../testes/fabricas";
import { calcularProgressoMeta, ordenarListaDesejos } from "./metas";

describe("calcularProgressoMeta", () => {
  it("arredonda para cima os meses que faltam", () => {
    const progresso = calcularProgressoMeta(criarDesejo({ valorGuardado: 5_000 }), 10_000);
    expect(progresso).toMatchObject({ faltaJuntar: 25_000, mesesEstimados: 3, conquistado: false });
  });

  it("não estima prazo sem economia mensal", () => {
    expect(calcularProgressoMeta(criarDesejo(), 0).mesesEstimados).toBeNull();
  });

  it("limita o progresso a 100% quando passou do alvo", () => {
    const progresso = calcularProgressoMeta(criarDesejo({ valorGuardado: 50_000 }), 0);
    expect(progresso).toEqual({ percentual: 100, faltaJuntar: 0, conquistado: true, mesesEstimados: 0 });
  });
});

describe("ordenarListaDesejos", () => {
  it("ordena por prioridade e depois pelo mais perto de conquistar", () => {
    const itens = [
      criarDesejo({ id: "media-longe" }),
      criarDesejo({ id: "alta", prioridade: "alta" }),
      criarDesejo({ id: "media-perto", valorGuardado: 20_000 }),
    ];
    expect(ordenarListaDesejos(itens).map((i) => i.id)).toEqual(["alta", "media-perto", "media-longe"]);
  });
});
