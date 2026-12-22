import type { MetadataRoute } from "next";

/** Ficha do app instalável (PWA): nome, cores e ícones usados pelo celular. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "FinnApp — sua grana sem drama",
    short_name: "FinnApp",
    description: "Gestão financeira jovem, leve e divertida.",
    lang: "pt-BR",
    start_url: "/inicio",
    scope: "/",
    display: "standalone",
    background_color: "#fff8ec",
    theme_color: "#fff8ec",
    categories: ["finance"],
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      // "maskable": o Android recorta em círculo/gota, então o desenho tem margem
      { src: "/icones/icone-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
