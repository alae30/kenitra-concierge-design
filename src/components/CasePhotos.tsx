import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/lib/supabase";

const extensions: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const limit = 24;

export default function CasePhotos({ kind, id }: { kind: "reservations" | "conciergerie"; id: string }) {
  const folder = `${kind}/${id}`;
  const [photos, setPhotos] = useState<{ name: string; url: string | null }[]>([]);
  const [revision, refresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!supabase) return;
    const bucket = supabase.storage.from("admin-case-photos");
    let active = true;
    async function load() {
      try {
        const { data, error } = await bucket.list(folder, { limit: 100, sortBy: { column: "created_at", order: "desc" } });
        if (error) throw error;
        const previews = await Promise.all(data.map(async ({ name }) => {
          const { data: signed, error: signingError } = await bucket.createSignedUrl(`${folder}/${name}`, 120);
          return { name, url: signingError ? null : signed.signedUrl };
        }));
        if (active) setPhotos(previews);
      } catch {
        if (active) setMessage("Impossible de charger les photos du dossier.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [folder, revision]);

  function reload(feedback: string) {
    setMessage(feedback);
    setLoading(true);
    refresh((value) => value + 1);
  }

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || loading || saving) return;
    const form = event.currentTarget;
    const files = new FormData(form).getAll("photos").filter((file): file is File => file instanceof File && file.size > 0);
    if (!files.length || photos.length + files.length > limit || files.some((file) => !extensions[file.type] || file.size > 5_242_880)) {
      setMessage("Ajoutez des images JPEG, PNG ou WebP de 5 Mo maximum. Limite de 24 photos par dossier.");
      return;
    }
    setSaving(true);
    const bucket = supabase.storage.from("admin-case-photos");
    let added = 0;
    try {
      for (const file of files) {
        const { error } = await bucket.upload(`${folder}/${crypto.randomUUID()}.${extensions[file.type]}`, file, { contentType: file.type });
        if (error) throw error;
        added++;
      }
      reload("Photos ajoutées au dossier.");
    } catch {
      reload(added ? `${added} photo(s) ajoutée(s). Les autres n’ont pas pu être envoyées.` : "L’ajout des photos a échoué.");
    } finally {
      form.reset();
      setSaving(false);
    }
  }

  async function remove(name: string) {
    if (!supabase || loading || saving || !window.confirm("Supprimer définitivement cette photo du dossier ?")) return;
    setSaving(true);
    try {
      const { data, error } = await supabase.storage.from("admin-case-photos").remove([`${folder}/${name}`]);
      if (error || !data.length) throw error ?? new Error("Photo introuvable");
      reload("Photo supprimée.");
    } catch {
      setMessage("La photo n’a pas pu être supprimée.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 grid gap-3 border-t pt-4">
      <h3 className="font-semibold">Photos privées du dossier</h3>
      {loading ? <p>Chargement…</p> : photos.length === 0 ? <p>Aucune photo ajoutée.</p> : (
        <ul className="grid grid-cols-2 gap-3">
          {photos.map(({ name, url }, index) => (
            <li key={name} className="grid min-w-0 gap-2">
              {url ? <a href={url} target="_blank" rel="noreferrer"><img className="h-24 w-full rounded object-cover" src={url} alt={`Voir la photo privée ${index + 1} en grand`} /></a> : <span>Aperçu indisponible</span>}
              <Button type="button" size="sm" variant="outline" disabled={saving} aria-label={`Supprimer la photo privée ${index + 1}`} onClick={() => void remove(name)}>Supprimer</Button>
            </li>
          ))}
        </ul>
      )}
      <form className="grid gap-2" onSubmit={upload}>
        <label className="grid gap-1 text-sm">Ajouter des photos au dossier
          <Input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple required disabled={saving || loading} />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" size="sm" disabled={saving || loading}>Ajouter les photos</Button>
          <Button type="button" size="sm" variant="outline" disabled={saving || loading} onClick={() => reload("")}>Actualiser</Button>
        </div>
      </form>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
