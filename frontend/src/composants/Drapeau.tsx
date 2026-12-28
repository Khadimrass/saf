import type { ReactNode } from "react";

/** Une étoile à cinq branches, pointe en haut. */
const etoile = (x: number, y: number, r: number, creux = 0.38) =>
  Array.from({ length: 10 }, (_, i) => {
    const q = i % 2 ? r * creux : r;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    return `${(x + q * Math.cos(a)).toFixed(2)},${(y + q * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
const trois = (a: string, b: string, c: string) => (
  <>
    <path fill={a} d="M0 0h8v24H0z" />
    <path fill={b} d="M8 0h8v24H8z" />
    <path fill={c} d="M16 0h8v24h-8z" />
  </>
);
const DRAPEAUX: Record<string, ReactNode> = {
  senegal: (
    <>
      {trois("#00853f", "#fdef42", "#e31b23")}
      <polygon points={etoile(12, 12, 3.6)} fill="#00853f" />
    </>
  ),
  maroc: (
    <>
      <path fill="#c1272d" d="M0 0h24v24H0z" />
      <polygon points={etoile(12, 12.4, 5.4)} fill="none" stroke="#006233" strokeWidth={1.4} />
    </>
  ),
  ivoire: trois("#f77f00", "#ffffff", "#009e60"),
  cameroun: (
    <>
      {trois("#007a5e", "#ce1126", "#fcd116")}
      <polygon points={etoile(12, 12, 3.4)} fill="#fcd116" />
    </>
  ),
  nigeria: trois("#008751", "#ffffff", "#008751"),
  ethiopie: (
    <>
      <path fill="#078930" d="M0 0h24v8H0z" />
      <path fill="#fcdd09" d="M0 8h24v8H0z" />
      <path fill="#da121a" d="M0 16h24v8H0z" />
      <circle cx={12} cy={12} r={5.4} fill="#0f47af" />
      <polygon points={etoile(12, 12.2, 4)} fill="#fcdd09" />
    </>
  ),
  madagascar: (
    <>
      <path fill="#ffffff" d="M0 0h9v24H0z" />
      <path fill="#fc3d32" d="M9 0h15v12H9z" />
      <path fill="#007e3a" d="M9 12h15v12H9z" />
    </>
  ),
};

/** Le drapeau dans une pastille ronde. Le nom du pays est toujours écrit à côté : l'image ne porte aucune information seule. */
export const Drapeau = ({ pays }: { pays: string }) => (
  <svg aria-hidden="true" className="drapeau" width={24} height={24} viewBox="0 0 24 24">
    {DRAPEAUX[pays]}
  </svg>
);
