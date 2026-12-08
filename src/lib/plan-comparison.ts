import type { PlanConfig } from "./plans";

const n = (v: number | null, unit: string) => (v === null ? "Illimité" : `${v} ${unit}`);

/** Every row reads PLANS so the table follows the limits enforced by the app. */
export const PLAN_COMPARISON: Array<[string, (p: PlanConfig) => string]> = [
  ["Devis", (p) => n(p.limites.devis_par_mois, "/ mois")],
  ["Factures", (p) => n(p.limites.factures_par_mois, "/ mois")],
  ["Clients", (p) => n(p.limites.clients_max, "max.")],
  ["Utilisateurs", (p) => (p.limites.utilisateurs > 1 ? `${p.limites.utilisateurs} (bientôt)` : "1")],
  ["Partage PDF, dépenses, stocks, fournisseurs", () => "Inclus"],
  ["Statistiques", (p) => (p.limites.statistiques_avancees ? "Avancées" : "De base")],
  ["Conversion devis → facture", () => "Incluse"],
  ["Rappels automatiques", (p) => (p.limites.rappels_auto ? "Bientôt" : "Non")],
  ["API et webhooks", (p) => (p.limites.api_access ? "Bientôt" : "Non")],
  ["Stockage", () => "Non limité par formule"],
];
