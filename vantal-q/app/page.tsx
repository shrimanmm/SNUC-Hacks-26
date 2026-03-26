"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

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

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch");
  return res.json();
}

function formatDate(value: string) {
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
}

function truncate(text: string, length = 120) {
  if (!text) return "";
  return text.length > length ? text.slice(0, length) + "..." : text;
}

function changeColor(type: string) {
  if (type === "pricing") return "bg-red-500/15 text-red-300 border-red-400/20";
  if (type === "messaging") return "bg-blue-500/15 text-blue-300 border-blue-400/20";
  if (type === "cta") return "bg-amber-500/15 text-amber-300 border-amber-400/20";
  return "bg-zinc-500/15 text-zinc-300 border-zinc-400/20";
}

export default function HomePage() {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [changes, setChanges] = useState<Change[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedChange, setExpandedChange] = useState<string | null>(null);
  const [expandedInsight, setExpandedInsight] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [c, s, ch, i] = await Promise.all([
          fetchJson<Competitor[]>("http://localhost:3000/api/competitors"),
          fetchJson<Snapshot[]>("http://localhost:3000/api/snapshots"),
          fetchJson<Change[]>("http://localhost:3000/api/changes"),
          fetchJson<Insight[]>("http://localhost:3000/api/insights"),
        ]);

        setCompetitors(c);
        setSnapshots(s);
        setChanges(ch);
        setInsights(i);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const competitorMap = useMemo(
    () => new Map(competitors.map((c) => [c.id, c])),
    [competitors]
  );

  const recentChanges = changes.slice(0, 4);
  const recentInsights = insights.slice(0, 4);

  const pricingCount = changes.filter((c) => c.changeType === "pricing").length;
  const messagingCount = changes.filter((c) => c.changeType === "messaging").length;
  const ctaCount = changes.filter((c) => c.changeType === "cta").length;
  const totalSignals = pricingCount + messagingCount + ctaCount || 1;

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-white/10 border-t-blue-400" />
          <p className="mt-4 text-lg font-medium">Loading Vantal Q...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-white/10 bg-zinc-950/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-6 py-5 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-zinc-500">Vantal Q</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              EdTech Market Intelligence Dashboard
            </h1>
            <p className="mt-2 text-sm text-zinc-400 max-w-2xl">
              Track competitors, compare changes over time, and turn raw movement
              into readable strategic insights.
            </p>
          </div>

          <nav className="flex gap-3">
            <Link
              href="/"
              className="rounded-full border border-white/10 bg-white/10 px-4 py-2 text-sm"
            >
              Dashboard
            </Link>
            <Link
              href="/insights"
              className="rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 hover:bg-white/10"
            >
              Insights
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        <section className="rounded-[2rem] border border-white/10 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black p-8 shadow-2xl">
          <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <div className="inline-flex rounded-full border border-blue-400/20 bg-blue-500/10 px-3 py-1 text-xs text-blue-300">
                Live competitor tracking
              </div>
              <h2 className="mt-5 text-4xl font-semibold leading-tight">
                Understand how competitors evolve,
                <span className="block text-zinc-400">not just what they say now.</span>
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-400">
                We store snapshots of competitor pages, detect changes in
                messaging and pricing, and convert those changes into strategic
                recommendations.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-zinc-400">Competitors</p>
                <p className="mt-3 text-4xl font-bold">{competitors.length}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-zinc-400">Snapshots</p>
                <p className="mt-3 text-4xl font-bold">{snapshots.length}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-zinc-400">Changes</p>
                <p className="mt-3 text-4xl font-bold">{changes.length}</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-zinc-400">Insights</p>
                <p className="mt-3 text-4xl font-bold">{insights.length}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-8 xl:grid-cols-[1fr_1fr]">
          <div className="rounded-[2rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <h3 className="text-xl font-semibold">Tracked Competitors</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Active companies currently monitored in the system.
            </p>

            <div className="mt-5 grid gap-4">
              {competitors.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-sm text-zinc-400">
                  No competitors added yet.
                </div>
              ) : (
                competitors.map((competitor) => (
                  <div
                    key={competitor.id}
                    className="rounded-2xl border border-white/10 bg-black/20 p-5 flex items-center justify-between"
                  >
                    <div>
                      <p className="text-lg font-semibold">{competitor.name}</p>
                      <p className="text-sm text-zinc-400">{competitor.website}</p>
                      <p className="mt-2 inline-block rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
                        {competitor.niche || "General"}
                      </p>
                    </div>

                    <Link
                      href={`/competitors/${competitor.id}`}
                      className="rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 hover:bg-white/10"
                    >
                      View
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <h3 className="text-xl font-semibold">Signal Mix</h3>
            <p className="mt-1 text-sm text-zinc-400">
              What kinds of changes are showing up most.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-zinc-300">Pricing</span>
                  <span className="text-zinc-500">{pricingCount}</span>
                </div>
                <div className="h-3 rounded-full bg-white/5">
                  <div
                    className="h-3 rounded-full bg-red-400"
                    style={{ width: `${(pricingCount / totalSignals) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-zinc-300">Messaging</span>
                  <span className="text-zinc-500">{messagingCount}</span>
                </div>
                <div className="h-3 rounded-full bg-white/5">
                  <div
                    className="h-3 rounded-full bg-blue-400"
                    style={{ width: `${(messagingCount / totalSignals) * 100}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-zinc-300">CTA</span>
                  <span className="text-zinc-500">{ctaCount}</span>
                </div>
                <div className="h-3 rounded-full bg-white/5">
                  <div
                    className="h-3 rounded-full bg-amber-400"
                    style={{ width: `${(ctaCount / totalSignals) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-violet-400/10 bg-gradient-to-br from-violet-500/10 to-blue-500/10 p-5">
              <p className="text-xs uppercase tracking-wide text-violet-300/80">
                Market Opportunity
              </p>
              <p className="mt-3 text-sm leading-7 text-white">
                Competitors appear to be moving toward premium messaging and
                stronger career-oriented positioning.
              </p>
              <p className="mt-3 text-sm text-zinc-300">
                Possible whitespace: beginner-first clarity and affordability.
              </p>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-8 xl:grid-cols-2">
          <div className="rounded-[2rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold">Recent Changes</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Latest tracked competitor movement across pages.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {recentChanges.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-sm text-zinc-400">
                  No changes available yet.
                </div>
              ) : (
                recentChanges.map((change) => {
                  const competitor = competitorMap.get(change.competitorId);
                  const isOpen = expandedChange === change.id;

                  return (
                    <div
                      key={change.id}
                      className="rounded-2xl border border-white/10 bg-black/20 p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${changeColor(
                                change.changeType
                              )}`}
                            >
                              {change.changeType}
                            </span>
                            {competitor ? (
                              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
                                {competitor.name}
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-3 text-sm text-zinc-400">
                            Importance:{" "}
                            <span className="font-semibold text-white">
                              {change.importance}
                            </span>
                          </p>
                        </div>

                        <p className="text-xs text-zinc-500">
                          {formatDate(change.createdAt)}
                        </p>
                      </div>

                      <div className="mt-4 grid gap-3">
                        <div className="rounded-xl border border-white/10 bg-zinc-950/70 p-4">
                          <p className="mb-2 text-xs uppercase tracking-wide text-zinc-500">
                            Before
                          </p>
                          <p className="text-sm leading-6 text-zinc-300">
                            {isOpen ? change.oldValue : truncate(change.oldValue)}
                          </p>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-zinc-950/70 p-4">
                          <p className="mb-2 text-xs uppercase tracking-wide text-zinc-500">
                            After
                          </p>
                          <p className="text-sm leading-6 text-zinc-200">
                            {isOpen ? change.newValue : truncate(change.newValue)}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          setExpandedChange(isOpen ? null : change.id)
                        }
                        className="mt-4 text-sm font-medium text-blue-300 hover:text-blue-200"
                      >
                        {isOpen ? "Show less" : "Show more"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-zinc-900/70 p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold">Recent Insights</h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Readable takeaways generated from detected changes.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4">
              {recentInsights.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-white/10 bg-black/20 p-6 text-sm text-zinc-400">
                  No insights available yet.
                </div>
              ) : (
                recentInsights.map((insight) => {
                  const relatedChange = changes.find(
                    (c) => c.id === insight.changeId
                  );
                  const competitor = competitorMap.get(insight.competitorId);
                  const isOpen = expandedInsight === insight.id;

                  return (
                    <div
                      key={insight.id}
                      className="rounded-2xl border border-white/10 bg-black/20 p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <p className="text-lg font-semibold text-white">
                            {insight.summary}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-2">
                            {relatedChange ? (
                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${changeColor(
                                  relatedChange.changeType
                                )}`}
                              >
                                {relatedChange.changeType}
                              </span>
                            ) : null}
                            {competitor ? (
                              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300">
                                {competitor.name}
                              </span>
                            ) : null}
                          </div>
                        </div>

                        <p className="text-xs text-zinc-500">
                          {formatDate(insight.createdAt)}
                        </p>
                      </div>

                      <div className="mt-4 rounded-xl border border-white/10 bg-zinc-950/70 p-4">
                        <p className="text-xs uppercase tracking-wide text-zinc-500">
                          Reasoning
                        </p>
                        <p className="mt-3 text-sm leading-6 text-zinc-300">
                          {isOpen
                            ? insight.reasoning
                            : truncate(insight.reasoning, 140)}
                        </p>
                      </div>

                      <div className="mt-4 rounded-xl border border-blue-400/10 bg-blue-500/5 p-4">
                        <p className="text-xs uppercase tracking-wide text-blue-300/80">
                          Recommendation
                        </p>
                        <p className="mt-3 text-sm leading-6 text-zinc-200">
                          {isOpen
                            ? insight.recommendation
                            : truncate(insight.recommendation, 140)}
                        </p>
                      </div>

                      <button
                        onClick={() =>
                          setExpandedInsight(isOpen ? null : insight.id)
                        }
                        className="mt-4 text-sm font-medium text-blue-300 hover:text-blue-200"
                      >
                        {isOpen ? "Show less" : "Show more"}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}