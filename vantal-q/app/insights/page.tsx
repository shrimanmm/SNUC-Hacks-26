import Link from "next/link";

type Competitor = {
  id: string;
  name: string;
  website: string;
  niche?: string | null;
  createdAt: string;
};

type Snapshot = {
  id: string;
  competitorId: string;
  pageType: string;
  url: string;
  content: string;
  createdAt: string;
};

type Change = {
  id: string;
  competitorId: string;
  oldSnapshotId: string;
  newSnapshotId: string;
  changeType: string;
  oldValue: string;
  newValue: string;
  importance: number;
  createdAt: string;
};

type Insight = {
  id: string;
  competitorId: string;
  changeId: string;
  summary: string;
  reasoning: string;
  recommendation: string;
  createdAt: string;
};

async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function formatDate(value: string) {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
}

function getChangeStyles(type: string) {
  if (type === "pricing") {
    return "bg-red-100 text-red-700 border-red-200";
  }
  if (type === "messaging") {
    return "bg-blue-100 text-blue-700 border-blue-200";
  }
  if (type === "cta") {
    return "bg-amber-100 text-amber-700 border-amber-200";
  }
  return "bg-zinc-100 text-zinc-700 border-zinc-200";
}

function getCompetitorInitial(name: string) {
  return name?.charAt(0).toUpperCase() || "C";
}

export default async function Home() {
  const [competitors, snapshots, changes, insights] = await Promise.all([
    fetchJson<Competitor[]>("http://localhost:3000/api/competitors"),
    fetchJson<Snapshot[]>("http://localhost:3000/api/snapshots"),
    fetchJson<Change[]>("http://localhost:3000/api/changes"),
    fetchJson<Insight[]>("http://localhost:3000/api/insights"),
  ]);

  const totalCompetitors = competitors?.length ?? 0;
  const totalSnapshots = snapshots?.length ?? 0;
  const totalChanges = changes?.length ?? 0;
  const totalInsights = insights?.length ?? 0;

  const recentChanges = (changes ?? []).slice(0, 4);
  const recentInsights = (insights ?? []).slice(0, 4);

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-white/10 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-zinc-400">
                Vantal Q
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">
                EdTech Market Intelligence
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                Monitor competitors, track changes over time, and turn those
                shifts into strategic insights.
              </p>
            </div>

            <nav className="flex items-center gap-3 text-sm">
              <Link
                href="/"
                className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-white transition hover:bg-white/15"
              >
                Dashboard
              </Link>
              <Link
                href="/insights"
                className="rounded-full border border-white/10 px-4 py-2 text-zinc-300 transition hover:bg-white/10 hover:text-white"
              >
                Insights
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-8 shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.18),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(168,85,247,0.16),transparent_28%)]" />
          <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <div>
              <p className="inline-flex rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                Live overview
              </p>
              <h2 className="mt-4 text-4xl font-semibold leading-tight">
                Track how competitors evolve,
                <span className="block text-zinc-400">
                  not just what they say today.
                </span>
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-6 text-zinc-400">
                Vantal Q stores snapshots, detects shifts in messaging and
                pricing, and surfaces those changes as readable insights for
                strategy teams.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Competitors", value: totalCompetitors },
                { label: "Snapshots", value: totalSnapshots },
                { label: "Changes", value: totalChanges },
                { label: "Insights", value: totalInsights },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur"
                >
                  <p className="text-sm text-zinc-400">{item.label}</p>
                  <p className="mt-3 text-4xl font-bold text-white">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-8 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-8">
            <section className="rounded-3xl border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold">Tracked competitors</h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    Active companies currently monitored in the system.
                  </p>
                </div>
              </div>

              {(competitors ?? []).length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-8 text-center text-sm text-zinc-400">
                  No competitors added yet.
                </div>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {competitors!.map((c) => (
                    <div
                      key={c.id}
                      className="group rounded-2xl border border-white/10 bg-black/20 p-5 transition hover:border-blue-400/30 hover:bg-white/[0.03]"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-violet-500 text-lg font-bold text-white shadow-lg">
                            {getCompetitorInitial(c.name)}
                          </div>
                          <div>
                            <p className="text-base font-semibold text-white">
                              {c.name}
                            </p>
                            <p className="text-sm text-zinc-400">{c.website}</p>
                          </div>
                        </div>

                        <Link
                          href={`/competitors/${c.id}`}
                          className="rounded-full border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-blue-400/30 hover:bg-blue-500/10 hover:text-blue-300"
                        >
                          View
                        </Link>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-zinc-300">
                          {c.niche || "General"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
              <div className="mb-5">
                <h3 className="text-xl font-semibold">Recent changes</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Latest tracked shifts across pricing, messaging, and calls to
                  action.
                </p>
              </div>

              {recentChanges.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-8 text-center text-sm text-zinc-400">
                  No changes saved yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {recentChanges.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-white/10 bg-black/20 p-5"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${getChangeStyles(
                              c.changeType
                            )}`}
                          >
                            {c.changeType}
                          </span>
                          <p className="mt-3 text-sm text-zinc-400">
                            Importance score:{" "}
                            <span className="font-semibold text-white">
                              {c.importance}
                            </span>
                          </p>
                        </div>

                        <p className="text-xs text-zinc-500">
                          {formatDate(c.createdAt)}
                        </p>
                      </div>

                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <div className="rounded-xl border border-white/10 bg-zinc-950/70 p-4">
                          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
                            Before
                          </p>
                          <p className="text-sm leading-6 text-zinc-300">
                            {c.oldValue}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-zinc-950/70 p-4">
                          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-zinc-500">
                            After
                          </p>
                          <p className="text-sm leading-6 text-zinc-200">
                            {c.newValue}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            <section className="rounded-3xl border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
              <div className="mb-5">
                <h3 className="text-xl font-semibold">Recent insights</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Strategy-ready interpretations generated from saved changes.
                </p>
              </div>

              {recentInsights.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-8 text-center text-sm text-zinc-400">
                  No insights saved yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {recentInsights.map((ins) => (
                    <div
                      key={ins.id}
                      className="rounded-2xl border border-white/10 bg-black/20 p-5"
                    >
                      <p className="text-base font-semibold text-white">
                        {ins.summary}
                      </p>

                      <div className="mt-4 rounded-xl border border-blue-400/10 bg-blue-500/5 p-4">
                        <p className="text-xs font-medium uppercase tracking-wide text-blue-300/80">
                          Recommendation
                        </p>
                        <p className="mt-2 text-sm leading-6 text-zinc-200">
                          {ins.recommendation}
                        </p>
                      </div>

                      <p className="mt-4 text-xs text-zinc-500">
                        {formatDate(ins.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-3xl border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
              <h3 className="text-xl font-semibold">Market opportunity</h3>
              <p className="mt-4 text-sm leading-6 text-zinc-400">
                Competitors are already shifting toward premium pricing and
                career-focused positioning.
              </p>

              <div className="mt-5 rounded-2xl border border-violet-400/10 bg-gradient-to-br from-violet-500/10 to-blue-500/10 p-5">
                <p className="text-sm font-medium text-violet-200">
                  Opportunity signal
                </p>
                <p className="mt-2 text-base leading-7 text-white">
                  A beginner-first, affordable learning angle still appears
                  underused.
                </p>
                <p className="mt-3 text-sm text-zinc-300">
                  This can be tested as a whitespace positioning strategy.
                </p>
              </div>
            </section>
          </div>
        </section>
      </main>
    </div>
  );
}
