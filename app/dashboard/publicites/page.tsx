"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { Plus } from "lucide-react";
import { getToken } from "@/lib/auth";
import { apiError, fromPortoNovo, placements, portoNovoDateTime } from "@/lib/editorial";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import CampaignImageField from "@/components/CampaignImageField";
import { Label } from "@/components/ui/label";

type Placement = typeof placements[number]["key"];
interface Campaign {
  id?: string;
  title: string;
  image_url: string;
  target_url: string;
  starts_at: string;
  ends_at: string;
  placements: Placement[];
  enabled: boolean;
}

const api = process.env.NEXT_PUBLIC_API;
const headers = () => ({ Authorization: "Bearer " + getToken() });
const displayDate = (value: string) => portoNovoDateTime(value).replace("T", " à ");

function campaignStatus(campaign: Campaign) {
  if (!campaign.enabled) return "En pause";
  const now = Date.now();
  if (Date.parse(campaign.starts_at) > now) return "Programmée";
  if (Date.parse(campaign.ends_at) <= now) return "Terminée";
  return "En cours";
}

export default function AdvertisingPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [form, setForm] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [formError, setFormError] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setListError("");
    axios.get(api + "/advertising", { headers: headers(), signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setCampaigns(data.data);
    }).catch(() => {
      if (!controller.signal.aborted) setListError("Impossible de charger les campagnes.");
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [refresh]);

  function open(campaign?: Campaign) {
    setImageFile(null);
    setFormError("");
    setFeedback("");
    if (campaign) {
      setForm({ ...campaign, starts_at: portoNovoDateTime(campaign.starts_at), ends_at: portoNovoDateTime(campaign.ends_at) });
    } else {
      const now = Date.now();
      setForm({ title: "", image_url: "", target_url: "", starts_at: portoNovoDateTime(new Date(now)),
        ends_at: portoNovoDateTime(new Date(now + 7 * 86400000)), placements: [], enabled: true });
    }
  }

  function field<K extends keyof Campaign>(key: K, value: Campaign[K]) {
    setForm(current => current && { ...current, [key]: value });
  }

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form || saving) return;
    const dates = new FormData(event.currentTarget);
    const starts = String(dates.get("starts_at") ?? "");
    const ends = String(dates.get("ends_at") ?? "");
    if (!form.placements.length || !starts || !ends || ends <= starts) {
      setFormError("Choisissez un emplacement et une date de fin après la date de début.");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const { id, title, target_url, enabled, placements } = form;
      let image_url = form.image_url.trim();
      if (imageFile) {
        const image = new FormData();
        image.append("file", imageFile);
        const { data } = await axios.post<{ data: { image_url: string } }>(api + "/advertising/image", image, { headers: headers() });
        image_url = data.data.image_url;
        field("image_url", image_url);
        setImageFile(null);
      }
      const data = { title, image_url, target_url, enabled, placements,
        starts_at: fromPortoNovo(starts), ends_at: fromPortoNovo(ends) };
      await axios.request({ url: api + "/advertising" + (id ? "/" + id : ""), method: id ? "PUT" : "POST", headers: headers(), data });
      setForm(null);
      setFeedback("Campagne enregistrée.");
      setRefresh(value => value + 1);
    } catch (error) {
      setFormError(apiError(error, "Impossible d’enregistrer la campagne."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <header className="admin-page-heading"><div><h1>Publicités</h1><p>Choisissez les pages et la période d’affichage de chaque campagne.</p></div>
        <Button disabled={saving} onClick={() => open()}><Plus size={16} className="mr-2" />Nouvelle campagne</Button>
      </header>

      {form && <section className="admin-panel">
        <h2>{form.id ? "Modifier la campagne" : "Nouvelle campagne"}</h2>
        <form onSubmit={save} className="mt-4">
          <fieldset disabled={saving} className="space-y-4">
            <div><Label htmlFor="ad-title">Nom de la campagne</Label><Input id="ad-title" required maxLength={150} value={form.title} onChange={e => field("title", e.target.value)} /></div>
            <CampaignImageField url={form.image_url} file={imageFile}
              onUrl={value => field("image_url", value)} onFile={setImageFile} />
            <div className="editorial-fields">
              <div><Label htmlFor="ad-link">Lien de destination</Label><Input id="ad-link" type="url" required placeholder="https://…" value={form.target_url} onChange={e => field("target_url", e.target.value)} /></div>
              <div><Label htmlFor="ad-start">Début (heure du Bénin)</Label><Input id="ad-start" name="starts_at" type="datetime-local" required value={form.starts_at} onChange={e => field("starts_at", e.target.value)} /></div>
              <div><Label htmlFor="ad-end">Fin (heure du Bénin)</Label><Input id="ad-end" name="ends_at" type="datetime-local" required value={form.ends_at} onChange={e => field("ends_at", e.target.value)} /></div>
            </div>
            <fieldset className="editorial-placements">
              <legend>Emplacements</legend>
              {placements.map(({ key, label }) => <label key={key}>
                <input type="checkbox" checked={form.placements.includes(key)} onChange={e => {
                  field("placements", e.target.checked ? [...form.placements, key] : form.placements.filter(item => item !== key));
                }} /> {label}
              </label>)}
            </fieldset>
            <label className="editorial-checkbox"><input type="checkbox" checked={form.enabled} onChange={e => field("enabled", e.target.checked)} />Campagne activée</label>
            {formError && <p className="text-sm text-red-700" role="alert">{formError}</p>}
            <div className="flex flex-wrap justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setForm(null)}>Fermer</Button>
              <Button type="submit">{saving ? "Enregistrement…" : "Enregistrer la campagne"}</Button>
            </div>
          </fieldset>
        </form>
      </section>}
      {feedback && <p role="status">{feedback}</p>}
      {listError && <p role="alert">{listError} <button type="button" className="admin-action" onClick={() => setRefresh(value => value + 1)}>Réessayer</button></p>}
      {loading && <p role="status">Chargement des campagnes…</p>}
      {!loading && !listError && !campaigns.length && <p>Aucune campagne pour le moment.</p>}
      <div className="editorial-admin-grid">
        {campaigns.map(campaign => <article className="admin-panel" key={campaign.id}>
          <div className="editorial-campaign-heading"><h2>{campaign.title}</h2><span>{campaignStatus(campaign)}</span></div>
          <p className="editorial-help">Du {displayDate(campaign.starts_at)} au {displayDate(campaign.ends_at)} (Bénin)</p>
          <p className="editorial-help">{placements.filter(item => campaign.placements.includes(item.key)).map(item => item.label).join(" · ")}</p>
          <Button type="button" disabled={saving} variant="outline" className="mt-4" onClick={() => open(campaign)}>Modifier</Button>
        </article>)}
      </div>
    </div>
  );
}
