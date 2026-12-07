import type { Article } from "./types";

export function portoNovoDateTime(value: string | Date) {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Date(date.getTime() + 60 * 60 * 1000).toISOString().slice(0, 16);
}

export function fromPortoNovo(value: string) {
  return new Date(value + "+01:00").toISOString();
}

export function articleState(article: Article) {
  if (article.status === "draft") return "draft";
  if (article.status === "scheduled" && Date.parse(article.publish_at ?? "") > Date.now()) return "scheduled";
  return "published";
}

export const stateLabels = { draft: "Brouillon", scheduled: "Programmé", published: "Publié" };

export const placements = [
  { key: "home-top", label: "Accueil · sous le bandeau" },
  { key: "home-feed", label: "Accueil · avant les dernières publications" },
  { key: "rubric", label: "Rubriques · sous le titre" },
  { key: "article-top", label: "Articles · sous le chapô" },
  { key: "article-end", label: "Articles · après le texte" },
] as const;

export function apiError(error: unknown, fallback: string) {
  const message = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
  if (typeof message === "string") return message;
  if (Array.isArray(message) && message.every(value => typeof value === "string")) return message.join(" ");
  return fallback;
}
