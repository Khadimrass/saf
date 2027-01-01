import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Icone, type NomIcone } from "./composants/Icone";
import { Langues } from "./composants/Langues";
import { t, titrer, useLangue } from "./lib/langue";
import { usePlats } from "./lib/donnees";
import { panier, usePanier } from "./lib/panier";
import { TELEPHONE, useMedia } from "./lib/useMedia";
import { Courses } from "./pages/Courses";
import { Marche } from "./pages/Marche";
import { Methode } from "./pages/Methode";
import { Accueil, PagePlat } from "./pages/PagePlat";

export function App() {
  useLangue();
  const petit = useMedia(TELEPHONE);
  const { pathname } = useLocation();
  const { plat } = usePanier();
  const [retours, setRetours] = useState(0);
  const ecran = pathname.split("/")[1];
  useEffect(() => {
    const p = pathname.match(/^\/plat\/([a-z_]+)$/)?.[1];
    if (p) panier.plat(p);
  }, [pathname]);
  // Changer d'écran ramène en haut ; ouvrir une fiche, non
  useEffect(() => void scrollTo(0, 0), [ecran]);

  const { data: plats } = usePlats();
  const [, , id = plat] = pathname.split("/");
  const nomPlat = plats?.find((p) => p.id === id)?.nom;
  const pages: Record<string, string | undefined> = { plat: nomPlat, courses: t("Mes courses", "My shopping"), marche: nomPlat && t(`${nomPlat}, au marché`, `${nomPlat}, at the market`), methode: t("Méthode", "Method") };
  const page = pages[ecran];
  useEffect(() => {
    titrer(
      page ? `${page} | Saf` : t("Saf : cuisiner loin du pays", "Saf: cooking far from home"),
      t("Saf : cuisiner un plat africain avec les courses d'ici. Quoi demander au marché turc, et par quoi remplacer ce qui manque.", "Saf: cook an African dish with what you can buy in Turkey. What to ask for at the market, and what to use when something is missing."),
    );
  });

  const liens: [string, NomIcone, string][] = [
    [`/plat/${plat}`, "plat", t("Plats", "Dishes")],
    ["/courses", "courses", t("Courses", "Shopping")],
    [`/marche/${plat}`, "marche", t("Marché", "Market")],
    ["/methode", "methode", t("Méthode", "Method")],
  ];
  // L'accueil repart de zéro : premier plat, fiche fermée, bol recadré, et les ingrédients retombent dedans
  const nom = (
    <Link
      to="/plat/thieb"
      className="nav__nom"
      aria-label={t("Saf, retour à l'accueil", "Saf, back to the start")}
      onClick={() => {
        setRetours(retours + 1);
        scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      Saf
    </Link>
  );
  return (
    <div className={`site ecran-${ecran || "plat"}`}>
      <nav aria-label="Navigation" className="nav">
        {!petit && nom}
        {liens.map(([vers, icone, texte]) => (
          <NavLink key={texte} to={vers} className={({ isActive }) => (isActive || vers.split("/")[1] === ecran ? "est-la" : "")}>
            <Icone nom={icone} taille={28} />
            {texte}
          </NavLink>
        ))}
        {!petit && <Langues />}
      </nav>
      <main>
        {petit && (
          <div className="haut">
            {nom}
            <Langues />
          </div>
        )}
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/plat/:id" element={<PagePlat key={retours} />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/marche/:plat" element={<Marche />} />
          <Route path="/methode" element={<Methode />} />
          <Route path="*" element={<Accueil />} />
        </Routes>
      </main>
    </div>
  );
}
