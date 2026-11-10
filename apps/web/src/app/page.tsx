import { redirect } from "next/navigation";

/**
 * Página raiz: por enquanto leva direto para o painel inicial.
 * (No futuro pode virar a landing page descrita no README.)
 */
export default function Raiz() {
  redirect("/inicio");
}
