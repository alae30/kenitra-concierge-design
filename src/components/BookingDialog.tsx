import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type PointerEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { saveDemoBooking } from "@/lib/demo-bookings";
import { demoTerms } from "@/lib/house-rules";
const dayMilliseconds = 86_400_000;
const money = new Intl.NumberFormat("fr-MA", { style: "currency", currency: "MAD" });

type Property = { id?: string; title: string; price: number; weekendPrice?: number; guests: number };

function IdentityPhoto({ side }: { side: "Recto" | "Verso" }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [choosing, setChoosing] = useState(false);
  const choicesId = useId();
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const camera = useRef<HTMLInputElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const name = side.toLowerCase();

  function selectPhoto(event: ChangeEvent<HTMLInputElement>, otherInput: HTMLInputElement | null) {
    const input = event.currentTarget;
    const image = input.files?.[0];
    if (!image) return;

    setChoosing(false);
    trigger.current?.focus();

    if (otherInput) otherInput.value = "";
    if (!["image/jpeg", "image/png"].includes(image.type) || !image.size || image.size > 5 * 1024 * 1024) {
      input.value = "";
      setFile(null);
      setError("Choisis une image JPEG ou PNG de 5 Mo maximum.");
      return;
    }
    setError("");
    setFile(image);
  }

  return (
    <fieldset className="grid min-w-0 gap-2 text-sm">
      <legend className="sr-only">{side}</legend>
      <input ref={camera} name={name} type="file" accept="image/jpeg,image/png" capture="environment"
        hidden onChange={(event) => selectPhoto(event, picker.current)} />
      <input ref={picker} name={name} type="file" accept="image/jpeg,image/png"
        hidden onChange={(event) => selectPhoto(event, camera.current)} />
      <Button ref={trigger} type="button" className="h-auto min-h-11"
        aria-expanded={choosing} aria-controls={choicesId} onClick={() => setChoosing(!choosing)}>
        {file ? "Remplacer" : "Ajouter"} le {name}
      </Button>
      <div id={choicesId} hidden={!choosing} className={choosing ? "grid gap-2" : undefined}>
        <Button type="button" variant="outline" aria-label={`Prendre une photo du ${name}`}
          onClick={() => camera.current?.click()}>Prendre une photo</Button>
        <Button type="button" variant="outline" aria-label={`Choisir un fichier pour le ${name}`}
          onClick={() => picker.current?.click()}>Choisir un fichier</Button>
      </div>
      {error && <span role="alert">{error}</span>}
      {file && <span role="status" className="break-all">{file.name}</span>}
      {preview && <img className="h-24 w-full rounded-md object-contain bg-muted" src={preview} alt={`Aperçu du ${name}`} />}
    </fieldset>
  );
}

export function BookingForm({ property }: { property: Property }) {
  const live = Boolean(property.id);
  const maxGuests = Math.min(property.guests, 4);
  const [guestCount, setGuestCount] = useState(1);
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [signed, setSigned] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [status, setStatus] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<number | null>(null);
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Casablanca" }).format(new Date());
  const start = Date.parse(arrival);
  const end = Date.parse(departure);
  const nights = (end - start) / dayMilliseconds;
  let weekendNights = 0;
  for (let day = start; day < end; day += dayMilliseconds) {
    const weekday = new Date(day).getUTCDay();
    if (weekday === 0 || weekday === 6) weekendNights++;
  }
  const amount = (nights - weekendNights) * property.price
    + weekendNights * (property.weekendPrice ?? property.price);
  const total = nights > 0 ? money.format(amount) : null;

  function draw(event: PointerEvent<HTMLCanvasElement>, start = false) {
    if (start) {
      if (pointer.current !== null || event.button !== 0) return;
      pointer.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (pointer.current !== event.pointerId) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * event.currentTarget.width / bounds.width;
    const y = (event.clientY - bounds.top) * event.currentTarget.height / bounds.height;
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    context.strokeStyle = "#171717";
    context.lineWidth = 4;
    context.lineCap = "round";
    context.lineJoin = "round";
    if (start) {
      context.beginPath();
      context.moveTo(x, y);
      return;
    }
    context.lineTo(x, y);
    context.stroke();
    setSigned(true);
  }

  function endStroke(event: PointerEvent<HTMLCanvasElement>) {
    if (pointer.current === event.pointerId) pointer.current = null;
  }

  async function sendRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (generating || submitted) return;
    if (!signed || !canvas.current || !total || arrival < today) {
      setStatus("Vérifie les dates et trace ta signature avant de continuer.");
      return;
    }
    const data = new FormData(event.currentTarget);
    const firstName = String(data.get("firstName") ?? "").trim();
    const lastName = String(data.get("lastName") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const digits = phone.replace(/\D/g, "");
    if (!firstName || !lastName || !/^\+?[0-9 ().-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      setStatus("Renseigne ton nom, ton prénom et un numéro de téléphone valide.");
      return;
    }
    const guests = Number(data.get("guests"));
    const companions = data.getAll("companion").map((name) => String(name).trim());
    if (!Number.isInteger(guests) || guests < 1 || guests > maxGuests ||
        companions.length !== guests - 1 || companions.some((name) => !name || name.length > 100)) {
      setStatus("Vérifie le nombre de voyageurs et renseigne le nom complet de chaque accompagnant.");
      return;
    }
    const recto = data.getAll("recto").find((entry): entry is File => entry instanceof File && entry.size > 0);
    const verso = data.getAll("verso").find((entry): entry is File => entry instanceof File && entry.size > 0);
    if (!recto || !verso) {
      setStatus("Ajoute une image pour le recto et une autre pour le verso.");
      return;
    }
    const signature = canvas.current.toDataURL("image/png");
    setGenerating(true);
    setStatus("");
    try {
      const { createBookingContract, readContractPhoto } = await import("@/lib/booking-contract");
      const [frontImage, backImage] = await Promise.all([readContractPhoto(recto), readContractPhoto(verso)]);
      const booking = {
        id: crypto.randomUUID(),
        property: property.title,
        guest: `${firstName} ${lastName}`,
        firstName,
        lastName,
        phone,
        email: String(data.get("email")).trim(),
        arrival,
        departure,
        guests,
        amount,
        status: "pending" as const,
        createdAt: new Date().toISOString(),
      };
      if (property.id) {
        const { submitLiveBooking } = await import("@/lib/live-bookings");
        try {
          await submitLiveBooking(booking, property.id, frontImage, backImage, signature, companions);
          setStatus("Demande envoyée. Le séjour reste en attente de confirmation.");
          setSubmitted(true);
        } catch (error) {
          setStatus(error instanceof Error ? error.message : "La demande n’a pas pu être envoyée.");
        }
        return;
      }
      const pdf = createBookingContract({
        bookingId: booking.id,
        details: [
          property.title,
          `Nombre de nuitées : ${nights}`,
          `Dates : du ${arrival} au ${departure}`,
          `Voyageurs : ${guests}`,
          ...companions.map((name, index) => `Voyageur ${index + 2} : ${name}`),
          `Montant indicatif : ${total.replace(/\s/g, " ")}`,
          `Nom : ${lastName}`,
          `Prénom : ${firstName}`,
          `Téléphone : ${phone}`,
          `E-mail : ${booking.email}`,
        ],
        signedAt: new Date(booking.createdAt),
        recto: frontImage,
        verso: backImage,
        signature,
      });
      await saveDemoBooking({ ...booking, contract: pdf.output("blob") });
      setStatus("Demande enregistrée dans le tableau de bord de ce navigateur.");
      setSubmitted(true);
    } catch {
      setStatus("Le contrat n’a pas pu être généré. Vérifie que les deux images s’ouvrent et réessaie.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <form className="booking-form grid min-w-0 gap-5" onSubmit={sendRequest}>
      {property.weekendPrice !== undefined && (
        <p className="text-sm text-muted-foreground">
          {property.price} MAD par nuit du lundi au vendredi · {property.weekendPrice} MAD le samedi et le dimanche
        </p>
      )}
      <div className="grid gap-3 min-[480px]:grid-cols-2">
        <label className="grid gap-2 text-sm">Arrivée<Input type="date" required min={today} value={arrival} onChange={(event) => setArrival(event.target.value)} /></label>
        <label className="grid gap-2 text-sm">Départ<Input type="date" required min={arrival || today} value={departure} onChange={(event) => setDeparture(event.target.value)} /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-2 text-sm">Voyageurs<Input name="guests" type="number" min={1} max={maxGuests} defaultValue={1} onChange={(event) => setGuestCount(event.currentTarget.valueAsNumber)} required /></label>
        <output className="self-end pb-2 text-sm" aria-live="polite">{total ? `${nights} ${nights === 1 ? 'nuit' : 'nuits'} · ${total}` : `${money.format(property.price)} / nuit`}</output>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-2 text-sm">Nom<Input name="lastName" autoComplete="family-name" required maxLength={100} placeholder="El Amrani" /></label>
        <label className="grid gap-2 text-sm">Prénom<Input name="firstName" autoComplete="given-name" required maxLength={100} placeholder="Yasmine" /></label>
        <label className="grid gap-2 text-sm">Téléphone<Input name="phone" type="tel" autoComplete="tel" required maxLength={30} placeholder="+212 6 00 00 00 00" /></label>
        <label className="grid gap-2 text-sm">Adresse e-mail<Input name="email" type="email" autoComplete="email" required maxLength={254} placeholder="yasmine.elamrani@example.com" /></label>
        {!live && <p className="text-sm text-muted-foreground sm:col-span-2">Utilise des coordonnées fictives pour cette démonstration.</p>}
      </div>
      {guestCount > 1 && (
        <fieldset className="grid gap-3 rounded-lg border p-3">
          <legend className="px-1 text-sm font-semibold">Voyageurs supplémentaires</legend>
          {Array.from({ length: Math.min(guestCount, maxGuests) - 1 }, (_, index) => (
            <label className="grid gap-2 text-sm" key={index}>
              Nom complet du voyageur {index + 2}
              <Input name="companion" required maxLength={100} />
            </label>
          ))}
        </fieldset>
      )}
      <fieldset className="grid min-w-0 gap-2 rounded-lg border p-3">
        <legend className="px-1 text-sm font-semibold">Pièce d’identité</legend>
        <p className="text-sm text-muted-foreground">{live ? "Les images seront incluses au contrat, accessible à la conciergerie dans son espace administrateur." : "Utilise deux images fictives. Elles seront intégrées au contrat accessible dans le tableau de bord de ce navigateur."}</p>
        <p className="text-sm text-muted-foreground">JPEG ou PNG, 5 Mo maximum par image.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <IdentityPhoto side="Recto" />
          <IdentityPhoto side="Verso" />
        </div>
      </fieldset>
      <fieldset className="grid min-w-0 gap-3 rounded-lg border p-3">
        <legend className="px-1 text-sm font-semibold">Conditions et signature</legend>
        <p className="text-sm text-muted-foreground">{live ? "Envoie ta demande de séjour après avoir lu le contrat et le règlement. La confirmation viendra après vérification." : demoTerms}</p>
        <div className="grid gap-2">
          <a href="./reglement.html" target="_blank" rel="noopener" className="text-sm font-semibold text-primary underline underline-offset-4">
            Lire les conditions de location et le règlement
          </a>
          <label className="flex items-start gap-2 text-sm">
            <input className="mt-1" type="checkbox" required />Lu et approuvé. J’accepte les conditions de location et le règlement intérieur.
          </label>
        </div>
        <p id="signature-instructions" className="text-sm">Signe avec ton doigt, un stylet ou la souris.</p>
        <canvas ref={canvas} width={640} height={200} aria-label="Zone de signature" aria-describedby="signature-instructions"
          className="w-full touch-none rounded-md border bg-white"
          onPointerDown={(event) => draw(event, true)} onPointerMove={(event) => draw(event)}
          onPointerUp={endStroke} onPointerCancel={endStroke} onLostPointerCapture={endStroke}
        />
        <Button type="button" variant="outline" className="justify-self-start" onClick={() => {
          const surface = canvas.current;
          surface?.getContext("2d")?.clearRect(0, 0, surface.width, surface.height);
          setSigned(false);
        }}>Effacer la signature</Button>
      </fieldset>
      <Button disabled={generating || submitted} type="submit">{generating ? "Envoi en cours…" : "Envoyer la demande"}</Button>
      {status && <p role="status" className="text-sm">{status}</p>}
    </form>
  );
}

export default function BookingDialog({ property }: { property: Property }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">Essayer la réservation</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] overflow-y-auto rounded-xl p-4 sm:max-w-2xl sm:p-6">
        <DialogHeader>
          <DialogTitle>{property.title}</DialogTitle>
          <DialogDescription>{property.id ? "Demande de réservation soumise à confirmation." : "Démo de réservation avec un logement et des tarifs d’exemple."}</DialogDescription>
        </DialogHeader>
        <BookingForm property={property} />
      </DialogContent>
    </Dialog>
  );
}
