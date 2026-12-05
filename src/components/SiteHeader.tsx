import Link from "next/link";
import { CutIcon, ArrowUpRightIcon } from "./icons";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-ink/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-black">
            <CutIcon className="h-5 w-5" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">
            CUT<span className="text-lime">JOB</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex">
          <a href="#vagas" className="transition hover:text-white">
            Vagas
          </a>
          <a href="#como-funciona" className="transition hover:text-white">
            Como funciona
          </a>
          <a href="#fontes" className="transition hover:text-white">
            Fontes
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/admin"
            className="hidden rounded-full border border-line px-4 py-2 text-sm text-zinc-400 transition hover:border-lime/40 hover:text-white sm:inline-flex"
          >
            Painel
          </Link>
          <Link
            href="#vagas"
            className="inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-sm font-bold text-black transition hover:bg-lime/90"
          >
            Ver vagas
            <ArrowUpRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}