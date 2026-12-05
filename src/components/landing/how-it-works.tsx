import { UserPlus, FilePlus2, Wallet } from "lucide-react";

const STEPS = [
  { icon: UserPlus, title: "Créez votre compte", desc: "Votre nom, votre logo, votre NINEA : votre en-tête est prêt pour tous vos documents." },
  { icon: FilePlus2, title: "Préparez le devis", desc: "Ajoutez le client et les lignes depuis votre catalogue. Le total, la remise et la TVA se calculent seuls." },
  { icon: Wallet, title: "Envoyez et encaissez", desc: "Partagez par WhatsApp ou e-mail, transformez en facture et notez chaque paiement reçu." },
] as const;

export function HowItWorks() {
  return (
    <section id="comment" aria-labelledby="comment-title" className="container mx-auto px-4 py-16 sm:py-24">
      <div className="reveal mx-auto max-w-2xl text-center">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Comment ça marche</p>
        <h2 id="comment-title" className="mt-3 text-title font-bold">Du premier devis au paiement, en 3 étapes</h2>
      </div>
      <ol className="mt-12 grid gap-4 md:grid-cols-3 md:gap-6">
        {STEPS.map(({ icon: Icon, title, desc }, i) => (
          <li key={title} className="reveal lift relative rounded-3xl border bg-card p-6 shadow-[var(--shadow-card)]" style={{ transitionDelay: `${i * 80}ms` }}>
            <span className="font-display text-5xl font-extrabold text-primary/15" aria-hidden>0{i + 1}</span>
            <span className="absolute right-6 top-6 grid size-11 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
            <h3 className="mt-2 text-xl font-bold">{title}</h3>
            <p className="mt-2 text-muted-foreground">{desc}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
