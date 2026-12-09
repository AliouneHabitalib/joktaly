export interface Guide {
  slug: string;
  title: string;
  description: string;
  sections: { heading: string; paragraphs: string[] }[];
}

export const GUIDES: Guide[] = [
  {
    slug: "faire-un-devis",
    title: "Comment faire un devis professionnel en FCFA",
    description: "Les éléments à mettre sur un devis au Sénégal et en Afrique de l'Ouest, et comment le préparer depuis son téléphone.",
    sections: [
      { heading: "Ce qu'un devis doit contenir", paragraphs: [
        "Un devis clair indique le nom et les coordonnées de votre entreprise, ceux du client, une date, une durée de validité, la liste des produits ou services avec quantités et prix unitaires, et le total en FCFA.",
        "Si vous êtes immatriculé, ajoutez vos références (NINEA, RCCM) et précisez si la TVA s'applique. Vérifiez les règles qui s'appliquent à votre activité auprès de votre comptable ou de l'administration fiscale.",
      ]},
      { heading: "Le préparer avec JOKTALY", paragraphs: [
        "Enregistrez vos coordonnées une seule fois dans les paramètres, puis ajoutez le client et les lignes du devis. JOKTALY calcule les totaux, numérote le document et produit un PDF que vous pouvez télécharger ou partager, par exemple sur WhatsApp.",
        "Pour écrire à la main, un devis vierge à imprimer est aussi disponible depuis la page d'accueil, sans compte.",
      ]},
    ],
  },
  {
    slug: "suivre-les-factures-impayees",
    title: "Suivre ses factures impayées sans tableur",
    description: "Une méthode simple pour savoir qui vous doit combien, enregistrer les paiements partiels et relancer vos clients.",
    sections: [
      { heading: "Savoir qui vous doit de l'argent", paragraphs: [
        "Chaque facture a un statut : en attente, partiellement payée ou payée. En notant chaque paiement reçu avec sa date, le reste dû se calcule tout seul.",
        "Dans JOKTALY, le tableau de bord affiche le total des impayés et les sommes encaissées dans le mois.",
      ]},
      { heading: "Relancer poliment", paragraphs: [
        "Un message court rappelant le numéro de facture, le montant restant et le moyen de paiement suffit souvent. JOKTALY prépare un message WhatsApp ou un e-mail que vous relisez et envoyez vous-même.",
      ]},
    ],
  },
  {
    slug: "suivre-sa-tresorerie",
    title: "Suivre sa trésorerie quand on est artisan ou commerçant",
    description: "Distinguer ce qui est facturé de ce qui est réellement encaissé, et noter ses dépenses pour connaître son bénéfice estimé.",
    sections: [
      { heading: "Facturé n'est pas encaissé", paragraphs: [
        "Une facture envoyée n'est pas encore de l'argent en caisse. Pour connaître votre trésorerie, comptez les paiements réellement reçus et les dépenses réellement payées, à leur date.",
      ]},
      { heading: "Noter ses dépenses et son stock", paragraphs: [
        "Enregistrez achats, loyers et transports avec les fournisseurs concernés. JOKTALY rapproche entrées et sorties sur la période choisie, à partir d'un solde de départ que vous indiquez, et propose des exports PDF et CSV.",
      ]},
    ],
  },
];

export function findGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
