import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import brandMark from "@/assets/center-warm-stay.svg";

export const pages = [
  { file: "index.html", label: "Accueil" },
  { file: "logement.html", label: "Logement principal" },
  { file: "conciergerie.html", label: "Conciergerie" },
  { file: "contact.html", label: "Contact" },
];

function BrandLink() {
  return (
    <a className="stay-brand" href="/index.html" aria-label="Center Warm Stay — Accueil">
      <img src={brandMark} alt="" width={58} height={52} />
      <span className="stay-wordmark"><span>Center</span><small>Warm Stay</small></span>
    </a>
  );
}

export default function SiteHeader({ currentPage }: { currentPage?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  return (
    <header className="stay-header" onKeyDown={(event) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    }}>
      <div className="stay-shell header-inner">
        <BrandLink />
        <button
          className="stay-menu-toggle"
          type="button"
          ref={menuButton}
          aria-controls="stay-navigation"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <nav id="stay-navigation" data-open={menuOpen} aria-label="Navigation principale">
          {pages.map(({ file, label }) => (
            <a key={file} href={`/${file}`} onClick={() => setMenuOpen(false)} aria-current={file === currentPage ? "page" : undefined}>{label}</a>
          ))}
        </nav>
      </div>
    </header>
  );
}
