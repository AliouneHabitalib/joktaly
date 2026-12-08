import { describe, expect, it } from "vitest";
import { PLAN_COMPARISON } from "./plan-comparison";
import { PLANS } from "./plans";

const row = (label: string) => PLAN_COMPARISON.find(([l]) => l === label)![1];
describe("Comparatif des formules", () => {
  it("affiche les limites appliquées", () => {
    expect(row("Devis")(PLANS.gratuit)).toBe("3 / mois");
    expect(row("Factures")(PLANS.starter)).toBe("5 / mois");
    expect(row("Clients")(PLANS.pro)).toBe("50 max.");
    expect(row("Devis")(PLANS.business)).toBe("Illimité");
    expect(row("Statistiques")(PLANS.business)).toBe("Avancées");
    expect(row("Statistiques")(PLANS.pro)).toBe("De base");
  });
});
