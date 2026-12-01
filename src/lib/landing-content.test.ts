import { describe, expect, it } from "vitest";
import { LANDING_SCHEMA } from "./landing-content";
import { PLANS } from "./plans";
import { chargedAmount, monthlyPrice } from "./pricing";

describe("Offres publiques", () => {
  it("réserve les analyses avancées à Business", () => {
    expect(PLANS.gratuit.limites.statistiques_avancees).toBe(false);
    expect(PLANS.starter.limites.statistiques_avancees).toBe(false);
    expect(PLANS.pro.limites.statistiques_avancees).toBe(false);
    expect(PLANS.business.limites.statistiques_avancees).toBe(true);
  });
  it("calcule les montants annuels réels avec moins 20 %", () => {
    expect(monthlyPrice("starter", "yearly")).toBe(2400);
    expect(chargedAmount("starter", "yearly")).toBe(28800);
    expect(monthlyPrice("pro", "yearly")).toBe(4800);
    expect(chargedAmount("pro", "yearly")).toBe(57600);
    expect(monthlyPrice("business", "yearly")).toBe(12000);
    expect(chargedAmount("business", "yearly")).toBe(144000);
  });
  it("publie quatre offres mensuelles en XOF sans Essentiel", () => {
    const app = LANDING_SCHEMA["@graph"].find((entry) => entry["@type"] === "SoftwareApplication");
    expect(app?.offers?.map(({ name, price, priceCurrency }) => ({ name, price, priceCurrency }))).toEqual([
      { name: "Gratuit", price: 0, priceCurrency: "XOF" },
      { name: "Starter", price: 3000, priceCurrency: "XOF" },
      { name: "Pro", price: 6000, priceCurrency: "XOF" },
      { name: "Business", price: 15000, priceCurrency: "XOF" },
    ]);
  });
});