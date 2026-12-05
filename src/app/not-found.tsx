import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-5 py-20 text-center">
      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-lime">404</p>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight md:text-4xl">
        Essa vaga não está no timeline.
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-zinc-500">
        Ela pode ter sido arquivada ou o link está incompleto. Volte para o diretório e continue a
        busca.
      </p>
      <Link
        href="/"
        className="mt-7 rounded-xl bg-lime px-5 py-3 text-sm font-bold text-black transition hover:bg-lime/90"
      >
        Ver todas as vagas
      </Link>
    </div>
  );
}