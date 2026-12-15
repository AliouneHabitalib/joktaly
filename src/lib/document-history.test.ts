import { describe, expect, it } from "vitest";
import {
  buildDocumentHistory,
  type HistoryDevis,
  type HistoryFacture,
  type HistoryPaiement,
  type HistoryRelance,
} from "./document-history";

const client = { nom: "Ndiaye", prenom: "Fatou", entreprise_nom: null };

const devis: HistoryDevis = {
  id: "devis-1",
  numero: "DEV-001",
  titre: null,
  date_emission: "2026-12-01",
  date_validite: "2026-12-10",
  statut: "envoye",
  total_ttc: 50000,
  clients: client,
};

const facture: HistoryFacture = {
  id: "facture-1",
  numero: "FAC-001",
  titre: null,
  date_emission: "2026-12-02",
  date_echeance: "2026-12-12",
  statut: "partiellement_payee",
  total_ttc: 100000,
  montant_paye: 40000,
  clients: client,
};

const paiement: HistoryPaiement = {
  id: "paiement-1",
  facture_id: "facture-1",
  montant: 40000,
  date_paiement: "2026-12-14",
  mode: "wave",
  reference: "WAVE-123",
};

const relance: HistoryRelance = {
  id: "relance-1",
  entreprise_id: "entreprise-1",
  devis_id: null,
  facture_id: "facture-1",
  date_relance: "2026-12-15",
  canal: "whatsapp",
  note: "Client contacté",
  created_at: "2026-12-15T10:00:00Z",
};

describe("historique des devis et factures", () => {
  it("conserve les dates, le statut et le paiement exacts d’une facture", () => {
    const [item] = buildDocumentHistory(
      { devis: [], factures: [facture], paiements: [paiement], relances: [] },
      "2026-12-15",
    );

    expect(item).toMatchObject({
      numero: "FAC-001",
      dateEmission: "2026-12-02",
      dateLimite: "2026-12-12",
      statut: "partiellement_payee",
      totalTtc: 100000,
      montantPaye: 40000,
      reste: 60000,
    });
    expect(item?.paiements[0]).toMatchObject({ date_paiement: "2026-12-14", montant: 40000 });
  });

  it("marque à relancer une facture impayée dont l’échéance est dépassée", () => {
    const [item] = buildDocumentHistory(
      { devis: [], factures: [facture], paiements: [paiement], relances: [] },
      "2026-12-15",
    );

    expect(item?.aRelancer).toBe(true);
    expect(item?.peutRelancer).toBe(true);
  });

  it("ne propose aucune relance pour une facture payée ou annulée", () => {
    const payee = { ...facture, statut: "payee" as const, montant_paye: 100000 };
    const annulee = { ...facture, id: "facture-2", statut: "annulee" as const };
    const items = buildDocumentHistory(
      { devis: [], factures: [payee, annulee], paiements: [], relances: [] },
      "2026-12-15",
    );

    expect(items.every((item) => !item.peutRelancer && !item.aRelancer)).toBe(true);
  });

  it("propose la relance d’un devis envoyé expiré, mais pas d’un devis accepté", () => {
    const accepte = { ...devis, id: "devis-2", statut: "accepte" as const };
    const items = buildDocumentHistory(
      { devis: [devis, accepte], factures: [], paiements: [], relances: [] },
      "2026-12-15",
    );

    expect(items.find((item) => item.id === "devis-1")?.aRelancer).toBe(true);
    expect(items.find((item) => item.id === "devis-2")?.peutRelancer).toBe(false);
  });

  it("classe la relance enregistrée comme dernière activité, sans en inventer", () => {
    const avecRelance = buildDocumentHistory(
      { devis: [], factures: [facture], paiements: [paiement], relances: [relance] },
      "2026-12-15",
    )[0];
    const sansRelance = buildDocumentHistory(
      { devis: [], factures: [facture], paiements: [paiement], relances: [] },
      "2026-12-15",
    )[0];

    expect(avecRelance?.derniereActivite).toBe("2026-12-15");
    expect(avecRelance?.evenements[0]).toMatchObject({ kind: "relance", date: "2026-12-15" });
    expect(sansRelance?.relances).toEqual([]);
    expect(sansRelance?.evenements.some((event) => event.kind === "relance")).toBe(false);
  });
});
