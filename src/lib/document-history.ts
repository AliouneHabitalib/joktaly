export type DevisStatut = "brouillon" | "envoye" | "accepte" | "refuse" | "expire";
export type FactureStatut = "non_payee" | "partiellement_payee" | "payee" | "annulee";
export type RelanceCanal = "whatsapp" | "email" | "telephone" | "autre";

export const DEVIS_STATUT_LABEL: Record<DevisStatut, string> = {
  brouillon: "Brouillon",
  envoye: "Envoyé",
  accepte: "Accepté",
  refuse: "Refusé",
  expire: "Expiré",
};

export const FACTURE_STATUT_LABEL: Record<FactureStatut, string> = {
  non_payee: "Non payée",
  partiellement_payee: "Partiellement payée",
  payee: "Payée",
  annulee: "Annulée",
};

export const RELANCE_CANAL_LABEL: Record<RelanceCanal, string> = {
  whatsapp: "WhatsApp",
  email: "E-mail",
  telephone: "Téléphone",
  autre: "Autre",
};

export const PAIEMENT_MODE_LABEL: Record<string, string> = {
  virement: "Virement",
  wave: "Wave",
  orange_money: "Orange Money",
  especes: "Espèces",
  cheque: "Chèque",
};

type ClientLite = {
  nom: string;
  prenom: string | null;
  entreprise_nom: string | null;
} | null;

export type HistoryDevis = {
  id: string;
  numero: string;
  titre: string | null;
  date_emission: string;
  date_validite: string;
  statut: DevisStatut;
  total_ttc: number;
  clients: ClientLite;
};

export type HistoryFacture = {
  id: string;
  numero: string;
  titre: string | null;
  date_emission: string;
  date_echeance: string;
  statut: FactureStatut;
  total_ttc: number;
  montant_paye: number;
  clients: ClientLite;
};

export type HistoryPaiement = {
  id: string;
  facture_id: string;
  montant: number;
  date_paiement: string;
  mode: string;
  reference: string | null;
};

export type HistoryRelance = {
  id: string;
  entreprise_id: string;
  devis_id: string | null;
  facture_id: string | null;
  date_relance: string;
  canal: RelanceCanal;
  note: string | null;
  created_at: string;
};

export type HistoryEvent = {
  id: string;
  kind: "emission" | "paiement" | "relance";
  date: string;
  title: string;
  detail: string | null;
  montant: number | null;
};

export type DocumentHistoryItem = {
  id: string;
  type: "devis" | "facture";
  numero: string;
  titre: string | null;
  client: string;
  dateEmission: string;
  dateLimite: string;
  statut: DevisStatut | FactureStatut;
  totalTtc: number;
  montantPaye: number | null;
  reste: number | null;
  paiements: HistoryPaiement[];
  relances: HistoryRelance[];
  evenements: HistoryEvent[];
  derniereActivite: string;
  enRetard: boolean;
  aRelancer: boolean;
  peutRelancer: boolean;
};

function clientName(client: ClientLite): string {
  if (!client) return "Client non renseigné";
  return client.entreprise_nom || `${client.prenom ?? ""} ${client.nom}`.trim() || "Client non renseigné";
}

function latestDate(dates: string[]): string {
  return dates.reduce((latest, date) => (date > latest ? date : latest), "0000-00-00");
}

function byRecentDate<T extends { date: string }>(a: T, b: T): number {
  return b.date.localeCompare(a.date);
}

function buildRelanceEvent(relance: HistoryRelance): HistoryEvent {
  return {
    id: `relance-${relance.id}`,
    kind: "relance",
    date: relance.date_relance,
    title: `Relance enregistrée · ${RELANCE_CANAL_LABEL[relance.canal]}`,
    detail: relance.note?.trim() || null,
    montant: null,
  };
}

function buildPaiementEvent(paiement: HistoryPaiement): HistoryEvent {
  const mode = PAIEMENT_MODE_LABEL[paiement.mode] ?? paiement.mode;
  return {
    id: `paiement-${paiement.id}`,
    kind: "paiement",
    date: paiement.date_paiement,
    title: `Paiement reçu · ${mode}`,
    detail: paiement.reference?.trim() ? `Référence : ${paiement.reference}` : null,
    montant: Number(paiement.montant),
  };
}

export function buildDocumentHistory(
  input: {
    devis: HistoryDevis[];
    factures: HistoryFacture[];
    paiements: HistoryPaiement[];
    relances: HistoryRelance[];
  },
  today: string,
): DocumentHistoryItem[] {
  const devisItems = input.devis.map((devis) => {
    const relances = input.relances
      .filter((relance) => relance.devis_id === devis.id)
      .sort((a, b) => b.date_relance.localeCompare(a.date_relance));
    const evenements: HistoryEvent[] = [
      {
        id: `emission-devis-${devis.id}`,
        kind: "emission" as const,
        date: devis.date_emission,
        title: "Devis émis",
        detail: null,
        montant: null,
      },
      ...relances.map(buildRelanceEvent),
    ].sort(byRecentDate);
    const peutRelancer = devis.statut === "envoye";
    const enRetard = peutRelancer && devis.date_validite < today;

    return {
      id: devis.id,
      type: "devis" as const,
      numero: devis.numero,
      titre: devis.titre,
      client: clientName(devis.clients),
      dateEmission: devis.date_emission,
      dateLimite: devis.date_validite,
      statut: devis.statut,
      totalTtc: Number(devis.total_ttc),
      montantPaye: null,
      reste: null,
      paiements: [],
      relances,
      evenements,
      derniereActivite: latestDate(evenements.map((event) => event.date)),
      enRetard,
      aRelancer: enRetard,
      peutRelancer,
    };
  });

  const factureItems = input.factures.map((facture) => {
    const paiements = input.paiements
      .filter((paiement) => paiement.facture_id === facture.id)
      .sort((a, b) => b.date_paiement.localeCompare(a.date_paiement));
    const relances = input.relances
      .filter((relance) => relance.facture_id === facture.id)
      .sort((a, b) => b.date_relance.localeCompare(a.date_relance));
    const evenements: HistoryEvent[] = [
      {
        id: `emission-facture-${facture.id}`,
        kind: "emission" as const,
        date: facture.date_emission,
        title: "Facture émise",
        detail: null,
        montant: null,
      },
      ...paiements.map(buildPaiementEvent),
      ...relances.map(buildRelanceEvent),
    ].sort(byRecentDate);
    const totalTtc = Number(facture.total_ttc);
    const montantPaye = Number(facture.montant_paye);
    const reste = Math.max(0, totalTtc - montantPaye);
    const peutRelancer = facture.statut !== "payee" && facture.statut !== "annulee" && reste > 0;
    const enRetard = peutRelancer && facture.date_echeance < today;

    return {
      id: facture.id,
      type: "facture" as const,
      numero: facture.numero,
      titre: facture.titre,
      client: clientName(facture.clients),
      dateEmission: facture.date_emission,
      dateLimite: facture.date_echeance,
      statut: facture.statut,
      totalTtc,
      montantPaye,
      reste,
      paiements,
      relances,
      evenements,
      derniereActivite: latestDate(evenements.map((event) => event.date)),
      enRetard,
      aRelancer: enRetard,
      peutRelancer,
    };
  });

  return [...devisItems, ...factureItems].sort(
    (a, b) => b.derniereActivite.localeCompare(a.derniereActivite) || b.numero.localeCompare(a.numero),
  );
}

export function documentStatusLabel(item: Pick<DocumentHistoryItem, "type" | "statut">): string {
  return item.type === "devis"
    ? DEVIS_STATUT_LABEL[item.statut as DevisStatut]
    : FACTURE_STATUT_LABEL[item.statut as FactureStatut];
}
