"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";

export function CopyLink({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      const absolute = new URL(url, window.location.origin).toString();
      await navigator.clipboard.writeText(absolute);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line bg-panel-2 px-4 py-2.5 text-sm font-semibold text-zinc-300 transition hover:border-lime/40 hover:text-white"
    >
      {copied ? <CheckIcon className="h-4 w-4 text-lime" /> : <CopyIcon className="h-4 w-4" />}
      {copied ? "Link copiado" : "Copiar link desta página"}
    </button>
  );
}