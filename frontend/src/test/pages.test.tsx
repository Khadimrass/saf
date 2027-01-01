import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { App } from "../App";
import { panier } from "../lib/panier";
import reponses from "./reponses.json";

const API: [RegExp, unknown][] = [
  [/^\/api\/pays$/, reponses.pays],
  [/^\/api\/plats$/, reponses.plats],
  [/^\/api\/plats\/tajine/, reponses.tajine],
  [/^\/api\/ingredients$/, reponses.ingredients],
  [/^\/api\/plats\/thieb.*sans=sauce_poisson/, reponses.thieb_sans_sauce],
  [/^\/api\/plats\/thieb/, reponses.thieb],
  [/^\/api\/plats\/kandja/, reponses.kandja],
  // Les plats chargés d'avance : leur contenu n'est pas regardé ici
  [/^\/api\/plats\/\w+/, reponses.kandja],
];
let coupe = false;

beforeEach(() => {
  coupe = false;
  for (const p of ["thieb", "kandja"]) panier.remettre(p, [], []);
  panier.plat("thieb");
  panier.personnes(4);
  vi.stubGlobal("scrollTo", vi.fn());
  vi.stubGlobal("matchMedia", (q: string) => ({ matches: false, media: q, addEventListener: () => {}, removeEventListener: () => {} }));
  vi.stubGlobal("fetch", async (chemin: string) => {
    if (coupe) throw new TypeError("hors ligne");
    return new Response(JSON.stringify(API.find(([m]) => m.test(chemin))![1]));
  });
});
vi.mock("../bol/scene", () => ({ installer: () => null }));

function ouvrir(chemin: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={[chemin]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return userEvent.setup();
}

it("la page d'un plat montre ce qui change, et la fiche le remplit dans le panier", async () => {
  const u = ouvrir("/");
  expect(await screen.findByRole("heading", { name: "Thiéboudienne" })).toBeVisible();
  await u.click(await screen.findByRole("button", { name: /guedj et yét.*sauce de poisson/ }));
  expect(screen.getByRole("heading", { name: "sauce de poisson" })).toBeVisible();
  await u.click(screen.getByRole("button", { name: "Mettre au panier" }));
  expect(screen.getByRole("button", { name: "Dans le panier" })).toHaveAttribute("aria-pressed", "true");
});

it("la préparation suit la version choisie", async () => {
  const u = ouvrir("/plat/thieb");
  await u.click(await screen.findByRole("tab", { name: "Préparation" }));
  const avant = (await screen.findAllByRole("listitem")).map((l) => l.textContent).join();
  await u.click(screen.getByRole("radio", { name: "Au pays" }));
  expect(screen.getAllByRole("listitem").map((l) => l.textContent).join()).not.toBe(avant);
});

it("la recherche ouvre le bon plat au clavier", async () => {
  const u = ouvrir("/plat/thieb");
  await screen.findAllByText("beyaz lahos");
  await u.click(screen.getByRole("button", { name: "Chercher un plat ou un ingrédient" }));
  await u.type(screen.getByRole("combobox"), "palme{Enter}");
  expect(await screen.findByRole("heading", { name: "Soupou kandja" })).toBeVisible();
  expect(await screen.findByRole("heading", { name: "huile et paprika doux" })).toBeVisible();
});

it("toucher un pays de la rangée ouvre ses plats, et seulement les siens", async () => {
  const u = ouvrir("/plat/thieb");
  await u.click(await screen.findByRole("button", { name: "Ghana" }));
  const plats = within(await screen.findByRole("group", { name: "Plats, Ghana" })).getAllByRole("button");
  expect(plats.map((p) => p.textContent)).toEqual(["Waakye", "Kelewele"]);
  expect(screen.getByRole("button", { name: "Ghana" })).toHaveAttribute("aria-pressed", "true");
  expect(screen.queryByRole("button", { name: "Mafé" })).not.toBeInTheDocument();
});

it("le menu des pays mène à une autre région", async () => {
  const u = ouvrir("/plat/thieb");
  await u.click(await screen.findByRole("button", { name: /^Quel pays \?/ }));
  expect(screen.getAllByRole("option")).toHaveLength(53);
  expect(screen.getByText("Afrique australe")).toBeVisible();
  await u.type(screen.getByRole("combobox"), "maroc{Enter}");
  expect(await screen.findByRole("heading", { name: "Tajine de poulet" })).toBeVisible();
  const rangee = within(await screen.findByRole("group", { name: "Afrique du Nord" }));
  expect(rangee.getAllByRole("button").map((b) => b.textContent)).toEqual(["Maroc", "Algérie", "Égypte", "Libye", "Soudan", "Tunisie"]);
});

it("un plat retiré ramène au premier plat, au lieu d'une panne", async () => {
  ouvrir("/plat/romazava");
  expect(await screen.findByRole("heading", { name: "Thiéboudienne" })).toBeVisible();
});

it("chercher un pays montre ses plats", async () => {
  const u = ouvrir("/plat/thieb");
  await screen.findByRole("button", { name: "Ghana" });
  await u.click(screen.getByRole("button", { name: "Chercher un plat ou un ingrédient" }));
  await u.type(screen.getByRole("combobox"), "maroc");
  expect(screen.getAllByRole("option")).toHaveLength(4);
  await u.keyboard("{Enter}");
  expect(await screen.findByRole("heading", { name: "Tajine de poulet" })).toBeVisible();
});

it("cocher un article fait avancer la jauge, et tout décocher se rattrape", async () => {
  const u = ouvrir("/courses");
  await u.click(await screen.findByRole("checkbox", { name: "gombo dans le panier" }));
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
  await u.click(screen.getByRole("button", { name: "Tout décocher" }));
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  await u.click(screen.getByRole("button", { name: "Tout remettre" }));
  expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "1");
});

it("quand le vendeur n'en a pas, Saf propose autre chose, et on peut annuler", async () => {
  const u = ouvrir("/marche/thieb?produit=sauce_poisson");
  expect(await screen.findByText("Balık sosu var mı?")).toBeVisible();
  await u.click(screen.getByRole("button", { name: "Il n’y en a pas" }));
  const avis = await screen.findByText(/Demande plutôt/);
  expect(screen.queryByText("Balık sosu var mı?")).not.toBeInTheDocument();
  await u.click(within(avis.parentElement!).getByRole("button", { name: "Annuler" }));
  expect(await screen.findByText("Balık sosu var mı?")).toBeVisible();
  await waitFor(() => expect(JSON.parse(localStorage.getItem("saf")!).sans.thieb).toEqual([]));
});

it("une panne propose de réessayer, et ça marche", async () => {
  coupe = true;
  const u = ouvrir("/plat/thieb");
  const encore = await screen.findByRole("button", { name: /Réessayer/ });
  coupe = false;
  await u.click(encore);
  expect(await screen.findByRole("heading", { name: "Thiéboudienne" })).toBeVisible();
});

it("le nom du site ramène à l'accueil, même depuis une fiche ouverte", async () => {
  const u = ouvrir("/plat/kandja");
  await u.click(await screen.findByRole("button", { name: /huile de palme rouge/ }));
  expect(screen.getByRole("heading", { name: "huile et paprika doux" })).toBeVisible();
  const saf = screen.getByRole("link", { name: /^Saf/ });
  await u.click(saf);
  expect(await screen.findByRole("heading", { name: "Thiéboudienne" })).toBeVisible();
  await u.click(await screen.findByRole("button", { name: /guedj et yét.*sauce de poisson/ }));
  await u.click(saf);
  expect(screen.queryByRole("heading", { name: "sauce de poisson" })).not.toBeInTheDocument();
});
