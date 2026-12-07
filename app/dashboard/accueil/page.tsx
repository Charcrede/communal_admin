"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getToken } from "@/lib/auth";
import { apiError } from "@/lib/editorial";
import type { Article } from "@/lib/types";

const api = process.env.NEXT_PUBLIC_API;
const maxFeatured = 5;

export default function HomeSelectionPage() {
  const [selection, setSelection] = useState<Article[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [choices, setChoices] = useState<Article[]>([]);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    axios.get(api + "/articles/selection/home", { signal: controller.signal }).then(({ data }) => {
      if (controller.signal.aborted) return;
      setSelection(data.data);
      setSavedIds(data.data.map((article: Article) => article.id));
      setReady(true);
    }).catch(() => {
      if (!controller.signal.aborted) setError("Impossible de charger la sélection actuelle.");
    });
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setSearchError("");
    const timeout = window.setTimeout(async () => {
      try {
        const { data } = await axios.get(api + "/articles", {
          signal: controller.signal, params: { page, search: query },
        });
        if (controller.signal.aborted) return;
        setChoices(data.data.data);
        setPages(Math.max(1, data.data.total_pages));
      } catch {
        if (!controller.signal.aborted) setSearchError("Impossible de charger les articles publiés.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query ? 250 : 0);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [query, page]);

  function move(index: number, offset: number) {
    setSelection(current => {
      const reordered = [...current];
      [reordered[index], reordered[index + offset]] = [reordered[index + offset], reordered[index]];
      return reordered;
    });
    setFeedback("");
  }

  async function save() {
    setSaving(true);
    setError("");
    setFeedback("");
    try {
      const { data } = await axios.put(api + "/articles/selection/home", { article_ids: selection.map(article => article.id) },
        { headers: { Authorization: "Bearer " + getToken() } });
      setSelection(data.data);
      setSavedIds(data.data.map((article: Article) => article.id));
      setFeedback("La une a été mise à jour.");
    } catch (error) {
      setError(apiError(error, "Impossible d’enregistrer la une."));
    } finally {
      setSaving(false);
    }
  }

  const dirty = selection.length !== savedIds.length || selection.some((article, index) => article.id !== savedIds[index]);
  return (
    <div className="space-y-5">
      <header className="admin-page-heading"><div><h1>Accueil du site</h1><p>Choisissez jusqu’à cinq articles à mettre en avant. Le premier occupe la grande carte.</p></div></header>
      <div className="editorial-admin-grid">
        <section className="admin-panel">
          <h2>À la une</h2>
          {!ready && !error && <p role="status">Chargement de la une…</p>}
          {ready && !selection.length && <p className="editorial-help">La une utilise automatiquement les dernières publications.</p>}
          <ol className="editorial-list">
            {selection.map((article, index) => <li key={article.id}>
              <span className="editorial-order">{index + 1}</span><span className="editorial-list-name">{article.title}</span>
              <Button variant="ghost" size="icon" onClick={() => move(index, -1)} disabled={saving || index === 0} aria-label={"Monter " + article.title}><ArrowUp size={15} /></Button>
              <Button variant="ghost" size="icon" onClick={() => move(index, 1)} disabled={saving || index === selection.length - 1} aria-label={"Descendre " + article.title}><ArrowDown size={15} /></Button>
              <Button variant="ghost" size="icon" disabled={saving} onClick={() => {
                setSelection(current => current.filter(item => item.id !== article.id)); setFeedback("");
              }} aria-label={"Retirer " + article.title}><X size={16} /></Button>
            </li>)}
          </ol>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          {feedback && <p role="status" className="text-sm">{feedback}</p>}
          {ready ? <Button className="mt-4" type="button" disabled={saving || !dirty} onClick={save}>Enregistrer la une</Button>
            : error && <Button className="mt-4" variant="outline" onClick={() => { setError(""); setRetry(value => value + 1); }}>Réessayer</Button>}
        </section>
        <section className="admin-panel" aria-busy={loading}>
          <h2>Articles publiés</h2>
          <Input className="mt-3" aria-label="Rechercher un article publié" placeholder="Rechercher…" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} />
          {searchError && <p role="alert" className="mt-3 text-sm text-red-700">{searchError}</p>}
          {loading && <p className="editorial-help">Chargement…</p>}
          {!loading && !searchError && choices.length === 0 && <p className="editorial-help">Aucun article trouvé.</p>}
          <ul className="editorial-list">
            {choices.map(article => {
              const added = selection.some(item => item.id === article.id);
              return <li key={article.id}>
                <span className="editorial-list-name">{article.title}</span>
                <Button variant="outline" size="sm" disabled={!ready || saving || selection.length >= maxFeatured || added}
                  onClick={() => { setSelection([...selection, article]); setFeedback(""); }}
                  aria-label={"Ajouter " + article.title}>{added ? "Ajouté" : <Plus size={16} />}</Button>
              </li>;
            })}
          </ul>
          {pages > 1 && <div className="flex items-center justify-between gap-2 pt-3">
            <Button variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>Précédent</Button>
            <span className="text-sm">{page} / {pages}</span>
            <Button variant="outline" size="sm" disabled={page >= pages || loading} onClick={() => setPage(page + 1)}>Suivant</Button>
          </div>}
        </section>
      </div>
    </div>
  );
}
