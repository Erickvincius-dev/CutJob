import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const display = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  weight: "variable",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: "variable",
});

export const metadata: Metadata = {
  title: {
    default: "CUTJOB — Vagas para editores de vídeo",
    template: "%s | CUTJOB",
  },
  description:
    "Vagas de edição de vídeo reunidas de comunidades, canais e recrutadores. Filtre por nível, ferramenta e formato, e vá direto para a publicação original.",
  keywords: [
    "vagas de edição de vídeo",
    "editor de vídeo",
    "freelance",
    "Premiere Pro",
    "After Effects",
    "DaVinci Resolve",
  ],
  openGraph: {
    type: "website",
    title: "CUTJOB — Vagas para editores de vídeo",
    description:
      "O diretório de vagas para editores de vídeo: nível, ferramentas e link original em um só lugar.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${display.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col bg-ink text-[#f4f1ea] antialiased">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}