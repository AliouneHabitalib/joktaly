import { PLANS, PUBLIC_PLANS } from "./plans";

export const LANDING_NAV = [
  { id: "fonctionnalites", label: "Fonctionnalités" },
  { id: "demo", label: "Démo" },
  { id: "tarifs", label: "Tarifs" },
  { id: "faq", label: "FAQ" },
];

export const LANDING_FAQ = [
  { theme: "Démarrer", q: "Puis-je essayer sans créer de compte ?", a: "Oui, la démo interactive de cette page est accessible sans compte. Elle utilise un exemple fictif ; vos essais ne créent aucun document dans votre entreprise." },
  { theme: "Démarrer", q: "Comment fonctionne l’envoi WhatsApp ?", a: "Ouvrez le partage depuis un devis ou une facture enregistré. Vérifiez le message pré-rempli, téléchargez le PDF et joignez-le vous-même dans WhatsApp. L’envoi reste à confirmer dans WhatsApp." },
  { theme: "Démarrer", q: "Puis-je mettre mon logo sur les devis PDF ?", a: "Oui. Importez une image PNG ou JPEG dans les Paramètres entreprise. Votre logo est repris sur vos devis et factures PDF." },
  { theme: "Démarrer", q: "Que se passe-t-il si je dépasse ma limite mensuelle ?", a: "La création est bloquée quand le quota est atteint. Vos documents existants restent accessibles. Le compteur repart au mois suivant ; une formule supérieure augmente le quota après activation." },
  { theme: "Paiement", q: "Quels moyens de paiement pour l’abonnement ?", a: "L’abonnement se paie par lien Wave, au montant affiché. La validation du paiement et l’activation sont manuelles. Le délai dépend de cette vérification et n’est pas garanti ; aucun délai indicatif chiffré n’est annoncé. En cas de besoin, écrivez à support@joktaly.com. Orange Money et les cartes ne sont pas intégrés pour l’abonnement." },
  { theme: "Paiement", q: "Comment annuler mon abonnement ?", a: "Pour demander l’arrêt ou une modification de votre formule, écrivez à support@joktaly.com. Il n’y a pas de bouton d’annulation automatique dans le tableau de bord ; consultez les CGV et résiliation." },
  { theme: "Données", q: "Mes données sont-elles sécurisées ?", a: "Vos échanges avec le site sont chiffrés par HTTPS. L’accès à vos documents nécessite votre compte. Cela ne signifie pas un chiffrement de bout en bout et ne garantit pas une fréquence de sauvegarde." },
  { theme: "Données", q: "Puis-je exporter mes données en Excel ?", a: "Vous pouvez télécharger vos devis et factures en PDF et exporter les rapports en CSV, ouvrable dans Excel. Il ne s’agit pas d’un export complet de toutes les données de votre compte." },
  { theme: "Données", q: "Est-ce que JOKTALY fonctionne sans connexion rapide ?", a: "Une connexion Internet est nécessaire pour accéder à votre compte et enregistrer vos documents. Les performances dépendent de votre appareil et du réseau ; le fonctionnement hors ligne n’est pas garanti." },
];

export const LANDING_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": "https://www.joktaly.com/#organization", name: "JOKTALY", url: "https://www.joktaly.com/", logo: "https://www.joktaly.com/joktaly-insigne.png", email: "support@joktaly.com", address: { "@type": "PostalAddress", addressLocality: "Dakar", addressCountry: "SN" } },
    { "@type": "SoftwareApplication", name: "JOKTALY", applicationCategory: "BusinessApplication", operatingSystem: "Web", url: "https://www.joktaly.com/", inLanguage: "fr", publisher: { "@id": "https://www.joktaly.com/#organization" }, offers: PUBLIC_PLANS.map((id) => ({ "@type": "Offer", name: PLANS[id].nom, price: PLANS[id].prix_fcfa, priceCurrency: "XOF", url: "https://www.joktaly.com/#tarifs", priceSpecification: { "@type": "UnitPriceSpecification", price: PLANS[id].prix_fcfa, priceCurrency: "XOF", unitText: "mois" } })) },
    { "@type": "FAQPage", mainEntity: LANDING_FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) },
  ],
};

/** Public download: no session, persistence, numbering or quota call. */
export async function downloadPublicBlankQuote() {
  const { downloadBlankPdf } = await import("./pdf");
  const response = await fetch("/joktaly-insigne.png");
  if (!response.ok) throw new Error("Logo indisponible");
  const blob = await response.blob();
  const logo = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Logo illisible"));
    reader.onerror = () => reject(new Error("Logo illisible"));
    reader.readAsDataURL(blob);
  });
  downloadBlankPdf("devis", { nom: "JOKTALY", logo_url: logo, devise: "FCFA", couleur_primaire: "#0A63F0" });
}