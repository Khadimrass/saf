/** Le drapeau dans une pastille ronde. Le nom du pays est toujours écrit à côté : l'image ne porte aucune information seule. */
export const Drapeau = ({ code }: { code: string }) => <img src={drapeau(code)} alt="" className="drapeau" width={24} height={24} loading="lazy" />;
/** Les dessins viennent de circle-flags (licence MIT). */
export const drapeau = (code: string) => `/img/drapeaux/${code}.svg`;
