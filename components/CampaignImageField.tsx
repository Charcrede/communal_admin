import { useEffect, useRef, useState } from "react";
import { Clipboard, ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const imageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export default function CampaignImageField({ url, file, onUrl, onFile }: {
  url: string;
  file: File | null;
  onUrl: (url: string) => void;
  onFile: (file: File | null) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const pasteZone = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState("");
  const [failedPreview, setFailedPreview] = useState("");
  const [error, setError] = useState("");
  const [pasteHint, setPasteHint] = useState(false);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  function selectImage(image: File) {
    if (!imageTypes.includes(image.type) || !image.size || image.size > 5 * 1024 * 1024) {
      setError("Choisissez une image JPG, PNG, WebP ou GIF de 5 Mo maximum.");
      return;
    }
    setError("");
    setPasteHint(false);
    onFile(image);
  }

  const remotePreview = /^https?:\/\//i.test(url.trim()) ? url.trim() : "";
  const imageSrc = file ? preview : remotePreview;

  return (
    <div ref={pasteZone} tabIndex={0} role="group" aria-labelledby="ad-image-label"
      className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4 focus-within:border-emerald-700"
      onPaste={event => {
        const item = Array.from(event.clipboardData.items).find(item => item.kind === "file" && item.type.startsWith("image/"));
        const image = item?.getAsFile();
        if (!image) return;
        event.preventDefault();
        selectImage(image);
      }}>
      <p id="ad-image-label" className="font-semibold">Image de la campagne</p>
      {imageSrc && imageSrc !== failedPreview && (
        <div className="mt-3 overflow-hidden rounded-lg border bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageSrc} alt="Aperçu de la publicité" className="max-h-48 w-full object-contain"
            onError={() => setFailedPreview(imageSrc)} />
        </div>
      )}
      <input ref={picker} type="file" accept={imageTypes.join(",")} hidden
        onChange={event => {
          const image = event.currentTarget.files?.[0];
          if (image) selectImage(image);
          event.currentTarget.value = "";
        }} />
      <div className="mt-3 flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={() => picker.current?.click()}>
          <ImagePlus size={16} className="mr-2" aria-hidden="true" /> Choisir un fichier
        </Button>
        <Button type="button" variant="outline" onClick={() => { setPasteHint(true); pasteZone.current?.focus(); }}>
          <Clipboard size={16} className="mr-2" aria-hidden="true" /> Coller une image
        </Button>
      </div>
      {pasteHint && <p role="status" className="mt-2 text-sm text-slate-600">Appuyez sur Ctrl+V ou ⌘+V pour coller l’image.</p>}
      {file ? (
        <div className="mt-3 flex items-center gap-2 text-sm">
          <span className="min-w-0 break-all">{file.name || "Image collée"}</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => onFile(null)} aria-label="Retirer le fichier">
            <X size={16} aria-hidden="true" />
          </Button>
        </div>
      ) : (
        <div className="mt-3">
          <Label htmlFor="ad-image">Ou saisir l’URL de l’image</Label>
          <Input id="ad-image" type="url" required placeholder="https://…" value={url} onChange={event => { setError(""); onUrl(event.target.value); }} />
        </div>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  );
}
