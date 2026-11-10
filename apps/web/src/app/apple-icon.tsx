/**
 * Ícone de atalho do iPhone/iPad ("Adicionar à Tela de Início").
 *
 * O iOS não aceita SVG nesse caso, então geramos um PNG 180×180 a partir do
 * próprio `icon.svg` (fonte única do desenho do Pila). A imagem é gerada
 * no build e servida pelo Next como <link rel="apple-touch-icon">.
 */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Fundo creme do app: o iOS pintaria de preto um fundo transparente. */
const COR_FUNDO = "#fff8ec";

export default async function AppleIcon() {
  const svg = await readFile(join(process.cwd(), "src/app/icon.svg"), "utf8");
  const svgEmBase64 = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: COR_FUNDO,
        }}
      >
        {/* Margem em volta porque o iOS arredonda os cantos do ícone */}
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse só aceita <img> */}
        <img src={svgEmBase64} width={136} height={136} alt="" />
      </div>
    ),
    { ...size },
  );
}
