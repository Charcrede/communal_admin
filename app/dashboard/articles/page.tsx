"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";
import { Article, Media, Rubric } from "@/lib/types";
import { getAdmin, getToken } from "@/lib/auth";
import { apiError, articleState, fromPortoNovo, portoNovoDateTime } from "@/lib/editorial";
import ArticleCard from "@/components/ArticleCard";
import TiptapEditor from "@/components/TiptapEditor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const api = process.env.NEXT_PUBLIC_API;
const empty = { title: "", head: "", content: "", rubric_id: "", status: "draft", schedule: "" };
type Form = typeof empty;
const headers = () => ({ Authorization: "Bearer " + getToken() });

export default function ArticlesPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [rubrics, setRubrics] = useState<Rubric[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [form, setForm] = useState<Form | null>(null);
  const [editing, setEditing] = useState<Article | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [gallery, setGallery] = useState<{ items: Media[]; index: number } | null>(null);
  const preview = gallery?.items[gallery.index];

  useEffect(() => {
    const controller = new AbortController();
    axios.get(api + "/rubrics", { headers: headers(), signal: controller.signal })
      .then(({ data }) => { if (!controller.signal.aborted) setRubrics(data.data ?? []); })
      .catch(() => { if (!controller.signal.aborted) toast.error("Impossible de charger les rubriques."); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setListError("");
    const timeout = window.setTimeout(async () => {
      try {
        if (!api) throw new Error("API non configurée");
        const { data } = await axios.get(api + "/articles/editor/list", {
          headers: headers(), signal: controller.signal, params: { page, search },
        });
        if (controller.signal.aborted) return;
        const total = Math.max(1, data.data.total_pages);
        if (page > total) { setPage(total); return; }
        setArticles(data.data.data ?? []);
        setLastPage(total);
      } catch (error) {
        if (!controller.signal.aborted) setListError(apiError(error, "Impossible de charger les articles."));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, search ? 250 : 0);
    return () => { window.clearTimeout(timeout); controller.abort(); };
  }, [page, search, refresh]);

  function open(article?: Article) {
    setEditing(article ?? null);
    setFiles([]);
    setFormError("");
    setForm(article ? {
      title: article.title, head: article.head, content: article.content, rubric_id: article.rubric_id ?? "",
      status: articleState(article), schedule: article.publish_at ? portoNovoDateTime(article.publish_at) : "",
    } : { ...empty });
  }

  function updateField<K extends keyof Form>(key: K, value: Form[K]) {
    setForm(current => current && { ...current, [key]: value });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || saving) return;
    const schedule = new FormData(event.currentTarget).get("schedule");
    setSaving(true);
    setFormError("");
    try {
      const data = new FormData();
      data.append("title", form.title.trim());
      data.append("head", form.head);
      data.append("content", form.content);
      data.append("status", form.status);
      data.append("rubric_id", form.rubric_id);
      if (form.status === "scheduled") data.append("publish_at", fromPortoNovo(String(schedule)));
      files.forEach(file => data.append("files", file));
      const path = api + "/articles" + (editing ? "/" + editing.id : "");
      await axios.request({ method: editing ? "PATCH" : "POST", url: path, headers: headers(), data });
      toast.success(form.status === "draft" ? "Brouillon enregistré." : form.status === "scheduled" ? "Article programmé." : "Article publié.");
      setForm(null);
      setRefresh(value => value + 1);
    } catch (error) {
      setFormError(apiError(error, "L’enregistrement a échoué."));
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: string) {
    if (!window.confirm("Supprimer cet article ?")) return;
    try {
      await axios.delete(api + "/articles/" + id, { headers: headers() });
      toast.success("Article supprimé.");
      setRefresh(value => value + 1);
    } catch (error) {
      toast.error(apiError(error, "Impossible de supprimer l’article."));
    }
  }

  return (
    <div className="space-y-5">
      <header className="admin-page-heading">
        <div><h1>Articles</h1><p>Rédigez, programmez et publiez vos articles.</p></div>
        <Button onClick={() => open()}><Plus size={16} className="mr-2" />Nouvel article</Button>
      </header>

      {form && (
        <section className="admin-panel" aria-labelledby="article-editor-heading">
          <h2 id="article-editor-heading">{editing ? "Modifier l’article" : "Nouvel article"}</h2>
          <form onSubmit={save} className="mt-4 space-y-4">
            <fieldset disabled={saving} className="space-y-4">
              <div><Label htmlFor="article-title">Titre</Label><Input id="article-title" required maxLength={2000} value={form.title} onChange={e => updateField("title", e.target.value)} /></div>
              <div><Label htmlFor="article-rubric">Rubrique</Label>
                <select id="article-rubric" className="editorial-select" value={form.rubric_id} onChange={e => updateField("rubric_id", e.target.value)} required={form.status !== "draft"}>
                  <option value="">Choisir une rubrique</option>
                  {rubrics.map(rubric => <option key={rubric.id} value={rubric.id}>{rubric.name}</option>)}
                </select>
              </div>
              <div><Label htmlFor="article-head">Chapô</Label><Textarea id="article-head" maxLength={2000} required={form.status !== "draft"} value={form.head} onChange={e => updateField("head", e.target.value)} /></div>
              <div><p className="text-sm font-medium">Corps de l’article</p><TiptapEditor key={editing?.id ?? "new"} value={form.content} onChange={value => updateField("content", value)} disabled={saving} /></div>
              <div><Label htmlFor="article-files">Ajouter des médias</Label>
                <Input id="article-files" type="file" multiple accept="image/*,video/*,audio/*" onChange={event => {
                  const selected = Array.from(event.target.files ?? []);
                  if (selected.length > 10 || selected.some(file => file.size > 10 * 1024 * 1024)) {
                    event.target.value = ""; setFiles([]); toast.error("Maximum 10 fichiers de 10 Mo chacun.");
                    return;
                  }
                  setFiles(selected);
                }} />
              </div>
              <div className="editorial-fields">
                <div><Label htmlFor="article-status">Publication</Label>
                  <select id="article-status" className="editorial-select" value={form.status} onChange={e => updateField("status", e.target.value)}>
                    <option value="draft">Enregistrer en brouillon</option><option value="published">Publier maintenant</option><option value="scheduled">Programmer</option>
                  </select>
                </div>
                {form.status === "scheduled" && <div><Label htmlFor="article-schedule">Date et heure au Bénin</Label>
                  <Input id="article-schedule" name="schedule" type="datetime-local" required value={form.schedule} onChange={e => updateField("schedule", e.target.value)} />
                </div>}
              </div>
              {formError && <p role="alert" className="text-sm text-red-700">{formError}</p>}
              <div className="flex flex-wrap justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setForm(null)}>Fermer</Button>
                <Button type="submit">{saving ? "Enregistrement…" : form.status === "draft" ? "Sauvegarder le brouillon" : form.status === "scheduled" ? "Programmer la publication" : "Publier"}</Button>
              </div>
            </fieldset>
          </form>
        </section>
      )}

      <Input aria-label="Rechercher un article" placeholder="Rechercher un article…" className="max-w-md" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
      <section aria-busy={loading} aria-label="Liste des articles">
        {listError && <p role="alert">{listError} <button type="button" className="admin-action" onClick={() => setRefresh(value => value + 1)}>Réessayer</button></p>}
        {loading && <p role="status" className="text-sm">Chargement des articles…</p>}
        {!loading && !listError && !articles.length && <p>Aucun article trouvé.</p>}
        <div className="admin-article-grid">
          {articles.map(article => {
            const own = getAdmin()?.id === article.created_by;
            return <ArticleCard key={article.id} article={article}
              onEdit={own ? () => open(article) : undefined} handleDelete={own ? remove : undefined}
              openMediaModal={(items, index) => setGallery({ items, index })} />;
          })}
        </div>
      </section>
      {lastPage > 1 && <nav className="flex items-center gap-3" aria-label="Pagination des articles">
        <Button variant="outline" aria-label="Page précédente" disabled={loading || page === 1} onClick={() => setPage(page - 1)}><ChevronLeft size={17} /></Button>
        <span className="text-sm">Page {page} sur {lastPage}</span>
        <Button variant="outline" aria-label="Page suivante" disabled={loading || page >= lastPage} onClick={() => setPage(page + 1)}><ChevronRight size={17} /></Button>
      </nav>}
      <Dialog open={Boolean(gallery)} onOpenChange={open => { if (!open) setGallery(null); }}>
        <DialogContent className="max-w-3xl">
          <DialogTitle>Médias de l’article</DialogTitle>
          {preview?.type === "image" && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview.url} alt={preview.title ?? ""} className="max-h-[66vh] w-full object-contain" />
          )}
          {preview?.type === "video" && <video key={preview.url} src={preview.url} controls className="max-h-[66vh] w-full" />}
          {preview?.type === "audio" && <audio key={preview.url} src={preview.url} controls className="w-full" />}
          {gallery && gallery.items.length > 1 && <div className="flex items-center justify-center gap-4">
            <Button variant="outline" aria-label="Média précédent" onClick={() => setGallery({ ...gallery, index: (gallery.index + gallery.items.length - 1) % gallery.items.length })}><ChevronLeft size={17} /></Button>
            <span>{gallery.index + 1} / {gallery.items.length}</span>
            <Button variant="outline" aria-label="Média suivant" onClick={() => setGallery({ ...gallery, index: (gallery.index + 1) % gallery.items.length })}><ChevronRight size={17} /></Button>
          </div>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
