import { useEffect } from "react";
import { NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Icone, type NomIcone } from "./composants/Icone";
import { panier, usePanier } from "./lib/panier";
import { Courses } from "./pages/Courses";
import { Marche } from "./pages/Marche";
import { Methode } from "./pages/Methode";
import { Accueil, PagePlat } from "./pages/PagePlat";

export function App() {
  const { pathname } = useLocation();
  const { plat } = usePanier();
  const ecran = pathname.split("/")[1];
  useEffect(() => {
    const p = pathname.match(/^\/plat\/([a-z]+)$/)?.[1];
    if (p) panier.plat(p);
  }, [pathname]);
  // Changer d'écran ramène en haut ; ouvrir une fiche, non
  useEffect(() => void scrollTo(0, 0), [ecran]);

  const liens: [string, NomIcone, string][] = [
    [`/plat/${plat}`, "plat", "Plats"],
    ["/courses", "courses", "Courses"],
    [`/marche/${plat}`, "marche", "Marché"],
    ["/methode", "methode", "Méthode"],
  ];
  return (
    <div className={`site ecran-${ecran || "plat"}`}>
      <nav aria-label="Navigation" className="nav">
        <span className="nav__nom">Saf</span>
        {liens.map(([vers, icone, texte]) => (
          <NavLink key={texte} to={vers} className={({ isActive }) => (isActive || vers.split("/")[1] === ecran ? "est-la" : "")}>
            <Icone nom={icone} taille={28} />
            {texte}
          </NavLink>
        ))}
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Accueil />} />
          <Route path="/plat/:id" element={<PagePlat />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/marche/:plat" element={<Marche />} />
          <Route path="/methode" element={<Methode />} />
          <Route path="*" element={<Accueil />} />
        </Routes>
      </main>
    </div>
  );
}
