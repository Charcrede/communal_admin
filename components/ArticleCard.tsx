"use client";

import { useState } from "react";
import { FileText, Images, Pencil, Play, Trash2 } from "lucide-react";
import { articleState, portoNovoDateTime, stateLabels } from "@/lib/editorial";
import type { Article, Media } from "@/lib/types";

interface ArticleCardProps {
  article: Article;
  openMediaModal: (media: Media[], index: number) => void;
  handleDelete?: (id: string) => void;
  onEdit?: () => void;
}

export default function ArticleCard({ article, openMediaModal, handleDelete, onEdit }: ArticleCardProps) {
  const [expanded, setExpanded] = useState(false);
  const media = (article.media ?? []).filter(item => item.url);
  const imageIndex = media.findIndex(item => item.type === "image");
  const coverIndex = imageIndex < 0 ? 0 : imageIndex;
  const cover = media[coverIndex];
  const plainText = article.content?.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() ?? "";
  const summary = article.head || plainText.slice(0, 180);
  const date = new Date(article.created_at);
  const state = articleState(article);

  return (
    <article className="admin-card admin-article-card">
      {cover ? (
        <button className="admin-article-cover" type="button" onClick={() => openMediaModal(media, coverIndex)}
          aria-label={"Voir les médias de " + article.title}>
          {cover.type === "image" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover.url} alt="" loading="lazy" />
          ) : cover.type === "video" ? (
            <><video src={cover.url} preload="metadata" muted /><Play size={28} className="admin-article-play" /></>
          ) : <FileText size={28} />}
          <span className="admin-cover-count"><Images size={14} /> {media.length}</span>
        </button>
      ) : <div className="admin-article-cover admin-article-placeholder"><FileText size={28} aria-hidden="true" /></div>}
      <div className="admin-article-copy">
        <div className="editorial-card-state" data-state={state}>
          {stateLabels[state]}
          {state === "scheduled" && article.publish_at && (
            <time dateTime={article.publish_at}> · {portoNovoDateTime(article.publish_at).replace("T", " à ")} (Bénin)</time>
          )}
        </div>
        <p className="admin-article-meta">
          {article.rubric?.name && <span>{article.rubric.name}</span>}
          {!Number.isNaN(date.getTime()) && <time dateTime={article.created_at}>{date.toLocaleDateString("fr-FR")}</time>}
        </p>
        <h2>{article.title}</h2>
        {summary && <p className="admin-article-summary">{expanded ? (plainText || summary) : summary}</p>}
        <footer>
          {plainText && plainText !== summary && (
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? "Réduire" : "Lire l’article"}
            </button>
          )}
          {onEdit && <button type="button" className="editorial-inline-action" onClick={onEdit}><Pencil size={15} /> Modifier</button>}
          {handleDelete && <button type="button" className="admin-article-delete" onClick={() => handleDelete(article.id)}
            aria-label={"Supprimer « " + article.title + " »"}><Trash2 size={17} /></button>}
        </footer>
      </div>
    </article>
  );
}
