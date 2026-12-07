"use client";

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { RubricAnalytics, ViewPeriod } from "@/lib/types";

const colors = ["#247761", "#ac622c", "#6f64a7", "#4b789b", "#a75774", "#77742f"];
const numberFormat = new Intl.NumberFormat("fr-FR");
const shortDay = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });
const shortMonth = new Intl.DateTimeFormat("fr-FR", { month: "short", timeZone: "UTC" });

export function RubricViewsChart({ analytics, period }: { analytics: RubricAnalytics; period: ViewPeriod }) {
  const start = analytics.periods[period];
  const end = analytics.periods.today;
  const monthly = period === "year";
  const rows = new Map<string, { day: string; [key: string]: number | string }>();
  const series = analytics.rubrics.map((rubric, index) => ({
    ...rubric, color: colors[index % colors.length], key: "rubric-" + rubric.id,
  }));

  for (const date = new Date(start); date <= new Date(end);) {
    const day = date.toISOString().slice(0, 10);
    rows.set(day, { day, ...Object.fromEntries(series.map(rubric => [rubric.key, 0])) });
    if (monthly) date.setUTCMonth(date.getUTCMonth() + 1);
    else date.setUTCDate(date.getUTCDate() + 1);
  }

  const knownRubrics = new Set(series.map(rubric => rubric.id));
  for (const event of analytics.timeline ?? []) {
    if (event.day < start || event.day > end || !knownRubrics.has(event.rubricId)) continue;
    const bucket = monthly ? event.day.slice(0, 7) + "-01" : event.day;
    const row = rows.get(bucket);
    if (row) {
      const key = "rubric-" + event.rubricId;
      row[key] = Number(row[key]) + event.views;
    }
  }

  const tick = (day: string) => (monthly ? shortMonth : shortDay).format(new Date(day));

  return (
    <>
      <ul className="admin-views-legend" aria-label="Vues par rubrique sur la période">
        {series.map(rubric => (
          <li key={rubric.id}>
            <span className="admin-legend-dot" style={{ backgroundColor: rubric.color }} aria-hidden="true" />
            <span>{rubric.name}</span>
            <strong>{numberFormat.format(rubric.views[period])}</strong>
          </li>
        ))}
      </ul>
      {Array.isArray(analytics.timeline) ? (
        <div className="admin-views-plot">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <LineChart data={Array.from(rows.values())} margin={{ top: 10, right: 13, bottom: 4, left: 2 }} accessibilityLayer>
              <CartesianGrid vertical={false} stroke="#e8ebee" strokeDasharray="3 4" />
              <XAxis dataKey="day" tickFormatter={tick} minTickGap={18} tickLine={false} axisLine={false}
                tick={{ fill: "#626c79", fontSize: 11 }} tickMargin={9} />
              <YAxis tickLine={false} axisLine={false} width={38} allowDecimals={false} tickCount={5}
                domain={[0, (max: number) => Math.max(4, max)]} tick={{ fill: "#626c79", fontSize: 11 }} />
              <Tooltip labelFormatter={tick} formatter={value => numberFormat.format(Number(value))}
                contentStyle={{ background: "#202c34", border: "none", borderRadius: 8 }}
                itemStyle={{ color: "#f1f4f5", fontSize: 12 }} labelStyle={{ color: "#fff", fontSize: 12 }} />
              {series.map(rubric => (
                <Line key={rubric.id} dataKey={rubric.key} name={rubric.name} type="monotone"
                  stroke={rubric.color} strokeWidth={2} dot={rows.size === 1} activeDot={{ r: 4 }} isAnimationActive={false} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : <p className="admin-chart-empty">Évolution des vues indisponible.</p>}
      {series.every(rubric => !rubric.views[period]) && (
        <p className="admin-chart-empty">Aucune vue enregistrée pour cette période.</p>
      )}
    </>
  );
}
