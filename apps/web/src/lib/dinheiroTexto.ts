/**
 * Conversões de dinheiro para os campos de texto da interface.
 */
import { centavosParaReais, type Centavos } from "@finnapp/shared";

/** Converte centavos para o texto que aparece num input ("150,00"). */
export function centavosParaTexto(centavos: Centavos): string {
  return centavosParaReais(centavos).toFixed(2).replace(".", ",");
}
