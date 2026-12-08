type SyncStatus = {
  startedAt?: string;
  finishedAt?: string;
  exitCode?: number;
  ok?: boolean;
  sources?: { name: string; exitCode?: number; ok?: boolean }[];
};

type Health = {
  ok: boolean;
  checkedAt: string;
  alerts: string[];
  jobCount?: number;
};

type Backup = {
  name: string;
  size: number;
  createdAt: string;
};

type OperationPanelProps = {
  sync: unknown;
  health: unknown;
  backups: unknown;
  reviewCount: number;
};

const formatDateTime = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(date);
};

const formatSize = (size: number) =>
  size > 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(size / 1024))} KB`;

export function OperationPanel({ sync, health, backups, reviewCount }: OperationPanelProps) {
  const syncData = sync as SyncStatus | null;
  const healthData = health as Health | null;
  const backupsData = (backups as Backup[] | null) ?? [];
  const latestBackup = backupsData[0] ?? null;
  const healthOk = healthData?.ok;
  const alertCount = healthData?.alerts?.length ?? 0;

  return (
    <section className="mt-6 rounded-2xl border border-line bg-panel p-5 md:p-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Operação</p>
          <h2 className="mt-1 font-display text-xl font-semibold">Backups, coleta e saúde</h2>
        </div>
        <span
          className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${
            healthOk === false
              ? "border-red-500/30 bg-red-500/10 text-red-300"
              : healthOk
                ? "border-lime/30 bg-lime/5 text-lime"
                : "border-line text-zinc-400"
          }`}
        >
          {healthOk === false ? "Atenção" : healthOk ? "Ok" : "Sem coleta"}
        </span>
      </div>

      {healthData && !healthData.ok && (
        <div className="mt-3 rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2.5 text-sm text-red-300">
          {healthData.alerts.slice(0, 3).map((alert) => (
            <p key={alert}>{alert}</p>
          ))}
          {alertCount > 3 && <p className="mt-1 text-xs text-red-300/70">E mais {alertCount - 3} alerta(s).</p>}
        </div>
      )}

      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-[11px] uppercase tracking-wider text-zinc-500">Última sincronização</dt>
          <dd className="mt-1 text-sm text-zinc-200">
            {formatDateTime(syncData?.finishedAt)}
            {syncData ? ` · código ${syncData.exitCode ?? "—"}` : " · sem registro"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-wider text-zinc-500">Saúde</dt>
          <dd className="mt-1 text-sm text-zinc-200">
            {formatDateTime(healthData?.checkedAt)}
            {healthData ? ` · ${healthData.jobCount ?? "—"} vagas` : ""}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-wider text-zinc-500">Backups</dt>
          <dd className="mt-1 text-sm text-zinc-200">
            {latestBackup
              ? `${latestBackup.name} · ${formatSize(latestBackup.size)} · ${formatDateTime(latestBackup.createdAt)}`
              : "Nenhum"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-wider text-zinc-500">Revisão</dt>
          <dd className="mt-1 text-sm text-zinc-200">
            {reviewCount} {reviewCount === 1 ? "vaga" : "vagas"} incompletas
            {reviewCount > 0 && (
              <>
                {" "}
                · <a href="#revisar" className="text-lime underline">
                  revisar
                </a>
              </>
            )}
          </dd>
        </div>
      </dl>

      <p className="mt-3 text-[11px] leading-relaxed text-zinc-600">
        Status em <code className="text-zinc-500">data/sync-status.json</code> e{" "}
        <code className="text-zinc-500">data/health.json</code>; backups em{" "}
        <code className="text-zinc-500">data/backups</code>. O backup diário e a checagem de saúde são agendados pelo
        setup do scheduler.
      </p>
    </section>
  );
}