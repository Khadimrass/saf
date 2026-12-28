import { useEffect, useState } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Icone, type NomIcone } from "./composants/Icone";
import { panier, usePanier } from "./lib/panier";
import { Courses } from "./pages/Courses";
import { Marche } from "./pages/Marche";
import { Methode } from "./pages/Methode";
import { Accueil, PagePlat } from "./pages/PagePlat";

export function App() {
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

  const liens: [string, NomIcone, string][] = [
    [`/plat/${plat}`, "plat", "Plats"],
    ["/courses", "courses", "Courses"],
    [`/marche/${plat}`, "marche", "Marché"],
    ["/methode", "methode", "Méthode"],
  ];
  return (
    <div className={`site ecran-${ecran || "plat"}`}>
      <nav aria-label="Navigation" className="nav">
        {/* L'accueil repart de zéro : premier plat, fiche fermée, bol recadré, et les ingrédients retombent dedans */}
        <Link
          to="/plat/thieb"
          className="nav__nom"
          aria-label="Saf, retour à l'accueil"
          onClick={() => {
            setRetours(retours + 1);
            scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          Saf
        </Link>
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
