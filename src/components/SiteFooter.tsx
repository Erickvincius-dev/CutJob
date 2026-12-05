import Link from "next/link";
import { CutIcon } from "./icons";

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-line bg-panel/50">
      <div className="mx-auto max-w-7xl px-5 py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime text-black">
                <CutIcon className="h-5 w-5" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight">
                CUT<span className="text-lime">JOB</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-500">
              Um diretório de vagas para editores de vídeo. Menos ruído, mais corte.
            </p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">Explorar</p>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li><a href="#vagas" className="transition hover:text-lime">Todas as vagas</a></li>
              <li><a href="#como-funciona" className="transition hover:text-lime">Como funciona</a></li>
              <li><a href="#fontes" className="transition hover:text-lime">Fontes</a></li>
              <li><a href="/admin" className="transition hover:text-lime">Painel administrativo</a></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-zinc-500">Fontes</p>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>Discord • YouTube</li>
              <li>YT Jobs</li>
              <li>X • LinkedIn</li>
              <li>Instagram • sites e portais</li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-zinc-600">
              Cada vaga leva ao link original. A candidatura é feita na plataforma do recrutador.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-line/70 pt-6 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} CUTJOB. Projeto em desenvolvimento.</span>
          <span>Fontes: Telegram e site do YT Jobs.</span>
        </div>
      </div>
    </footer>
  );
}