import { describe, expect, it } from "vitest";
import { documentFilename } from "./document-share";

describe("Noms des documents partagés", () => {
  it("conserve le type et le numéro du document sans créer un chemin", () => {
    expect(documentFilename("devis", "DEV-2026-001")).toBe("devis-DEV-2026-001.pdf");
    expect(documentFilename("facture", "../FAC/2026-002")).toBe("facture----FAC-2026-002.pdf");
    expect(documentFilename("facture", "")).toBe("facture-document.pdf");
  });
});