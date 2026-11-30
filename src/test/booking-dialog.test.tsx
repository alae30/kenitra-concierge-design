import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import BookingDialog from "@/components/BookingDialog";

it("opens the demo and calculates the price from arrival and departure", () => {
  render(<BookingDialog property={{ title: "Logement de test", price: 500, weekendPrice: 700, guests: 4 }} />);
  fireEvent.click(screen.getByRole("button", { name: "Essayer la réservation" }));

  expect(screen.getByRole("dialog")).toHaveAccessibleName("Logement de test");
  fireEvent.change(screen.getByLabelText("Arrivée"), { target: { value: "2099-11-20" } });
  fireEvent.change(screen.getByLabelText("Départ"), { target: { value: "2099-11-23" } });

  const total = new Intl.NumberFormat("fr-MA", { style: "currency", currency: "MAD" }).format(1900);
  expect(screen.getByRole("status")).toHaveTextContent(`3 nuits · ${total.replace(/\s/g, " ")}`);
  expect(screen.getByLabelText("Téléphone")).toBeRequired();
  expect(screen.getByRole("button", { name: "Envoyer la demande" })).toBeEnabled();
  expect(screen.queryByRole("button", { name: /télécharger/i })).not.toBeInTheDocument();
  const guests = screen.getByRole("spinbutton", { name: "Voyageurs" });
  expect(guests).toHaveAttribute("max", "4");
  fireEvent.change(guests, { target: { value: "4" } });
  for (const position of [2, 3, 4]) {
    expect(screen.getByLabelText(`Nom complet du voyageur ${position}`)).toBeRequired();
  }
  fireEvent.change(guests, { target: { value: "1" } });
  expect(screen.queryByLabelText("Nom complet du voyageur 2")).not.toBeInTheDocument();
  for (const side of ["recto", "verso"]) {
    const trigger = screen.getByRole("button", { name: `Ajouter le ${side}` });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: `Prendre une photo du ${side}` })).not.toBeInTheDocument();
    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: `Prendre une photo du ${side}` })).toBeEnabled();
    expect(screen.getByRole("button", { name: `Choisir un fichier pour le ${side}` })).toBeEnabled();
  }
});
