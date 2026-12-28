const TRACES = {
  plat: "M3 12h22c0 6-4 10-8 11h-6c-4-1-8-5-8-11ZM9 8c0-2 2-2 2-4M15 8c0-2 2-2 2-4",
  courses: "M4 11h20l-2 12H6L4 11ZM9 11l4-7M19 11l-4-7M11 15v4M17 15v4",
  marche: "M4 5h20v14H13l-6 5v-5H4V5ZM9 10h10M9 14h6",
  methode: "M14 24a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM14 13v6M14 9.2v.1",
  gauche: "M5 6v6h6M6 12a9 9 0 1 1-1 5",
  droite: "M23 6v6h-6M22 12a9 9 0 1 0 1 5",
  moins: "M6 14h16",
  plus: "M6 14h16M14 6v16",
  fermer: "M7 7l14 14M21 7L7 21",
  bas: "M7 11l7 7 7-7",
  chercher: "M12.5 20a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15ZM18 18l6 6",
  fleche: "M4 14h20M16 6l8 8-8 8",
  retour: "M24 14H4M12 6l-8 8 8 8",
  copier: "M10 10h13v13H10V10ZM6 18H5V5h13v1",
  ecouter: "M5 11v6h4l6 5V6l-6 5H5ZM19 10c2 2 2 6 0 8M22 7c4 4 4 10 0 14",
  allergene: "M14 4l11 20H3L14 4ZM14 12v5M14 20.4v.1",
  monde: "M14 24a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM4 14h20M14 4c4 4 4 16 0 20M14 4c-4 4-4 16 0 20",
  viseur: "M5 10V5h5M18 5h5v5M23 18v5h-5M10 23H5v-5",
} as const;

export type NomIcone = keyof typeof TRACES;
export function Icone({ nom, taille = 24, trait = 2.2 }: { nom: NomIcone; taille?: number; trait?: number }) {
  return (
    <svg aria-hidden="true" className="icone" width={taille} height={taille} viewBox="0 0 28 28" fill="none" stroke="currentColor" strokeWidth={trait} strokeLinecap="round" strokeLinejoin="round">
      <path d={TRACES[nom]} />
    </svg>
  );
}
