import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Geist } from "next/font/google";
import { RegistrarServiceWorker } from "@/components/modules/instalar/RegistrarServiceWorker";
import "./globals.css";

// Fonte do corpo do texto
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Fonte "display" dos títulos e números grandes (mais personalidade)
const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FinnApp — sua grana sem drama",
  description: "Gestão financeira jovem, leve e divertida.",
  // iPhone: abre em tela cheia, como app, quando está na Tela de Início
  appleWebApp: { capable: true, title: "FinnApp", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#fff8ec",
  viewportFit: "cover", // libera env(safe-area-inset-*) em telas com recorte
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geistSans.variable} ${bricolage.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        {children}
        <RegistrarServiceWorker />
      </body>
    </html>
  );
}
