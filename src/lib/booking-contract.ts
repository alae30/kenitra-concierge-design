import { jsPDF } from "jspdf";
import { contractLogo } from "./contract-logo.ts";
import { demoTerms, houseRules, houseRulesContact, rentalTerms } from "./house-rules.ts";

export const mainStayContractAddress = "Résidence Al Assil Corporate, 10 Mohamed El Hansali, 3e étage, n° 48, Kénitra";

export type ContractImage = { data: string | Uint8Array; width: number; height: number };

export async function readContractPhoto(file: File): Promise<ContractImage> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const scale = Math.min(1, 1800 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Image indisponible");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return { data: canvas.toDataURL("image/jpeg", 0.9), width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function createBookingContract({
  bookingId, details, signedAt, recto, verso, signature, live = false, propertyAddress, companions = [],
}: {
  bookingId: string;
  details: string[];
  signedAt: Date;
  recto: ContractImage;
  verso: ContractImage;
  signature: string | Uint8Array;
  live?: boolean;
  propertyAddress?: string;
  companions?: string[];
}) {
  const pdf = new jsPDF();
  pdf.setProperties({ title: live ? "Contrat de séjour" : "Contrat de séjour — Démonstration" });
  const center = pdf.internal.pageSize.getWidth() / 2;
  const timeZone = "Africa/Casablanca";
  const date = new Intl.DateTimeFormat("fr-FR", { timeZone, day: "2-digit", month: "2-digit", year: "numeric" }).format(signedAt);
  const reference = `CWS-${bookingId.replace(/-/g, "").slice(0, 12).toUpperCase()}`;
  pdf.addImage(contractLogo, "PNG", center - 7.5, 10, 15, 13.3);
  pdf.setTextColor("#79412e");
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(11);
  pdf.text("CENTER WARM STAY", center, 29, { align: "center" });
  pdf.setDrawColor("#d8bbab");
  pdf.line(18, 34, 192, 34);
  pdf.setTextColor("#29201a");
  pdf.setFontSize(21);
  pdf.text("Contrat de séjour", 18, 44);
  pdf.setFontSize(10);
  pdf.setFont("helvetica", "normal");
  if (!live) pdf.text("DÉMONSTRATION", 18, 51);
  pdf.setTextColor("#79412e");
  pdf.text(`Réf. ${reference} · ${date}`, 18, live ? 51 : 57);
  pdf.setTextColor("#29201a");

  let y = live ? 59 : 65;
  function writeParagraph(text: string, size: number, bold = false) {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(size);
    const lines: string[] = pdf.splitTextToSize(text, 174);
    const lineHeight = size * 0.41;
    for (const line of lines) {
      if (y > 278) {
        pdf.addPage();
        y = 20;
      }
      pdf.text(line, 18, y);
      y += lineHeight;
    }
  }

  const bookingDetails = [...details];
  if (propertyAddress) bookingDetails.splice(1, 0, `Adresse du logement : ${propertyAddress}`);
  writeParagraph(bookingDetails.join("\n"), 10);
  if (companions.length) {
    y += 3;
    writeParagraph("Voyageurs supplémentaires", 11, true);
    writeParagraph(companions.map((name, index) => `Voyageur ${index + 2} : ${name}`).join("\n"), 10);
  }
  if (!live) {
    y += 3;
    writeParagraph(demoTerms, 10);
  }
  y += 5;
  for (const [title, clauses] of [
    ["Conditions de location temporaire", rentalTerms],
    ["Annexe — Règlement intérieur", houseRules],
  ] as const) {
    if (y > 252) {
      pdf.addPage();
      y = 20;
    }
    writeParagraph(title, 14, true);
    y += 2;
    for (const [index, clause] of clauses.entries()) {
      if (y > 267) {
        pdf.addPage();
        y = 20;
      }
      writeParagraph(`${index + 1}. ${clause.title}`, 10, true);
      writeParagraph(clause.text, 10);
      y += 2;
    }
    y += 4;
  }
  writeParagraph(`Contact pour un besoin spécifique : ${houseRulesContact}`, 10);

  pdf.addPage();
  pdf.setFontSize(16);
  pdf.setFont("helvetica", "bold");
  pdf.text("Pièce d’identité", 18, 23);
  pdf.setFontSize(12);
  pdf.text("Recto", 18, 37);
  pdf.text("Verso", 18, 125);

  function addPhoto(photo: ContractImage, top: number) {
    const scale = Math.min(174 / photo.width, 72 / photo.height);
    const width = photo.width * scale;
    const height = photo.height * scale;
    pdf.addImage(photo.data, "JPEG", 18 + (174 - width) / 2, top, width, height);
  }
  addPhoto(recto, 42);
  addPhoto(verso, 130);

  pdf.text("Signature du voyageur", 18, 223);
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  const dateAndTime = signedAt.toLocaleString("fr-MA", { timeZone }).replace(/\s/g, " ");
  pdf.text(`« Lu et approuvé » — signé le ${dateAndTime}`, 18, 231);
  pdf.addImage(signature, "PNG", 18, 239, 128, 40);
  return pdf;
}
