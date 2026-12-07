"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { ArrowUpRight, FileText, FolderOpen, Image, LayoutTemplate, Megaphone, Users } from "lucide-react";
import { getRole, getToken } from "@/lib/auth";
import type { DashboardOverview, RubricAnalytics, ViewPeriod } from "@/lib/types";
import { RubricViewsChart } from "@/components/RubricViewsChart";
import { formatDate } from "@/lib/utils";

const apiUrl = process.env.NEXT_PUBLIC_API;
const counts = new Intl.NumberFormat("fr-FR");
const dates = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

const periods = [
  { key: "week", label: "Semaine" },
  { key: "month", label: "Mois" },
  { key: "year", label: "Année" },
] as const;

const shortcuts = [
  { title: "Articles", href: "/dashboard/articles", icon: FileText },
  { title: "Médias", href: "/dashboard/medias", icon: Image },
  { title: "Rubriques", href: "/dashboard/rubriques", icon: FolderOpen },
  { title: "Accueil du site", href: "/dashboard/accueil", icon: LayoutTemplate },
  { title: "Publicités", href: "/dashboard/publicites", icon: Megaphone },
];

const activityIcons = { article: FileText, rubric: FolderOpen, media: Image };

function RankingBars({ rows, empty }: {
  rows: { id: string; name: string; value: number }[];
  empty: string;
}) {
  const ranked = [...rows].sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, "fr"));
  const total = ranked.reduce((sum, row) => sum + row.value, 0);

  if (!total) return <p className="admin-chart-empty">{empty}</p>;

  return (
    <ol className="admin-chart-rows">
      {ranked.map(({ id, name, value }) => (
        <li key={id}>
          <div className="admin-chart-label"><span>{name}</span><strong>{counts.format(value)} <small>· {Math.round(value / total * 100)} %</small></strong></div>
          <div className="admin-chart-track" aria-hidden="true">
            <span style={{ width: (value / total) * 100 + "%" }} />
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function DashboardPage() {
  const [overview, setOverview] = useState<DashboardOverview["overview"] | null>(null);
  const [analytics, setAnalytics] = useState<RubricAnalytics | null>(null);
  const [activityLoaded, setActivityLoaded] = useState(false);
  const [analyticsStatus, setAnalyticsStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [period, setPeriod] = useState<ViewPeriod>("week");

  useEffect(() => {
    const controller = new AbortController();
    if (!apiUrl) {
      setAnalyticsStatus("error");
      setActivityLoaded(true);
      return () => controller.abort();
    }

    const options = { headers: { Authorization: "Bearer " + getToken() }, signal: controller.signal };
    const scope = getRole() === "super_admin" ? "super" : "admin";
    void axios.get<{ data: DashboardOverview }>(apiUrl + "/dashboard/" + scope, options)
      .then(({ data }) => {
        if (!controller.signal.aborted) setOverview(data.data.overview);
      })
      .catch(() => {
        if (!controller.signal.aborted) setOverview(null);
      })
      .finally(() => {
        if (!controller.signal.aborted) setActivityLoaded(true);
      });

    void axios.get<{ data: RubricAnalytics }>(apiUrl + "/dashboard/rubrics", options)
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        setAnalytics(data.data);
        setAnalyticsStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setAnalyticsStatus("error");
      });

    return () => controller.abort();
  }, [attempt]);

  const activity = overview?.lasts ?? overview?.recent ?? [];
  const sortedActivity = activity.filter(item => item.time).sort(
    (a, b) => Date.parse(b.time!) - Date.parse(a.time!)
  ).slice(0, 5);

  return (
    <div className="admin-overview">
      <header className="admin-page-heading">
        <div><h1>Tableau de bord</h1><p>Publications et audience par rubrique.</p></div>
      </header>

      {analyticsStatus === "loading" && <p className="admin-panel" role="status">Chargement des statistiques…</p>}
      {analyticsStatus === "error" && (
        <div className="admin-panel" role="status">
          <p>Les statistiques par rubrique sont indisponibles.</p>
          <button type="button" className="admin-action" onClick={() => {
            setAnalyticsStatus("loading");
            setAttempt(value => value + 1);
          }}>Réessayer</button>
        </div>
      )}

      {analytics && (
        <div className="admin-chart-grid">
          <section className="admin-panel admin-chart admin-chart-views" aria-labelledby="vues-par-rubrique">
            <header className="admin-chart-heading">
              <div>
                <h2 id="vues-par-rubrique">Vues par rubrique</h2>
                <p aria-live="polite">
                  Du {dates.format(new Date(analytics.periods[period]))} au {dates.format(new Date(analytics.periods.today))}
                </p>
              </div>
              <div className="admin-period-control" role="group" aria-label="Période des vues">
                {periods.map(({ key, label }) => (
                  <button key={key} type="button" aria-pressed={key === period} onClick={() => setPeriod(key)}>{label}</button>
                ))}
              </div>
            </header>
            <RubricViewsChart analytics={analytics} period={period} />
          </section>
          <section className="admin-panel admin-chart admin-chart-articles" aria-labelledby="articles-par-rubrique">
            <header className="admin-chart-heading">
              <div>
                <h2 id="articles-par-rubrique">Articles par rubrique</h2>
                <p>Nombre et part des publications</p>
              </div>
            </header>
            <RankingBars rows={analytics.rubrics.map(row => ({ ...row, value: row.articles }))}
              empty="Aucun article publié pour le moment." />
          </section>
        </div>
      )}

      <div className="admin-overview-grid">
        <section className="admin-panel" aria-labelledby="activite">
          <h2 id="activite">Activité récente</h2>
          {sortedActivity.length ? (
            <ul className="admin-activity">
              {sortedActivity.map((item, index) => {
                const Icon = activityIcons[item.type as keyof typeof activityIcons] || Users;
                return (
                  <li key={item.type + "-" + item.time + "-" + index}>
                    <Icon size={17} aria-hidden="true" />
                    <div><strong>{item.title || item.action}</strong><p>{item.action} · {formatDate(item.time!)}</p></div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="admin-overview-empty">
              {activityLoaded ? overview ? "Aucune activité récente." : "Activité momentanément indisponible." : "Chargement de l’activité…"}
            </p>
          )}
        </section>
        <section className="admin-panel" aria-labelledby="raccourcis">
          <h2 id="raccourcis">Accès rapides</h2>
          <div className="admin-shortcuts">
            {shortcuts.map(({ title, href, icon: Icon }) => (
              <Link key={href} href={href}>
                <Icon size={17} aria-hidden="true" /><strong>{title}</strong><ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
