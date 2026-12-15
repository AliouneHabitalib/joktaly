import dashboardImage from "@/assets/dashboard-preview.webp";
import demoPoster from "@/assets/demo-poster.webp";
import { ArrowRight, Headphones, PlayCircle } from "lucide-react";

export function ProductMedia() {
  return (
    <section id="video" aria-labelledby="product-preview-title" className="scroll-mt-24 border-b bg-muted/30 py-12 sm:py-20">
      <div className="container mx-auto max-w-5xl px-4">
        <div className="mb-8 text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-primary">Un aperçu, avant de vous lancer</p>
          <h2 id="product-preview-title" className="text-2xl font-bold sm:text-3xl">Votre activité, au même endroit.</h2>
          <p className="mt-3 text-muted-foreground">Devis, factures, clients et dépenses : retrouvez votre espace de travail.</p>
        </div>
        <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] lg:gap-10">
        <figure className="min-w-0">
          <img src={dashboardImage} width={1280} height={900} loading="lazy" decoding="async" alt="Tableau de bord réel de JOKTALY : indicateurs, factures et derniers devis sur un compte de test vide" className="mx-auto h-auto w-full rounded-lg border" />
          <figcaption className="mt-3 text-center text-xs text-muted-foreground">Capture réelle de JOKTALY · Compte de test sans documents ni données clients.</figcaption>
        </figure>
        <div className="min-w-0 rounded-3xl border bg-card p-6 text-card-foreground shadow-[var(--shadow-card)]">
          <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"><Headphones className="size-4" aria-hidden="true" />46 secondes · En français</span>
          <h3 className="mt-4 text-xl font-bold">Regardez. Écoutez. Essayez.</h3>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Une visite guidée, avec une voix explicative et une musique africaine douce. Sans compte et sans lecture automatique.</p>
          <ol className="mt-5 space-y-4 text-sm">
            <li className="flex gap-3"><span className="font-mono text-primary">00:00</span><span><strong className="block">Un devis clair</strong><span className="text-muted-foreground">Lignes, remise, TVA et partage simulé.</span></span></li>
            <li className="flex gap-3"><span className="font-mono text-primary">00:15</span><span><strong className="block">Des factures à suivre</strong><span className="text-muted-foreground">Montants, statuts et relance simulée.</span></span></li>
            <li className="flex gap-3"><span className="font-mono text-primary">00:28</span><span><strong className="block">Vos contacts réunis</strong><span className="text-muted-foreground">Clients et documents associés.</span></span></li>
          </ol>
          <a href="#demo" className="mt-5 inline-flex min-h-11 items-center gap-2 font-semibold text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">Essayer la démo interactive<ArrowRight className="size-4" aria-hidden="true" /></a>
        </div>
        </div>
        <details className="group mt-8 overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-[var(--shadow-card)]">
          <summary className="flex min-h-16 cursor-pointer items-center gap-4 px-5 py-4 font-semibold focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring sm:px-6">
            <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"><PlayCircle className="size-6" aria-hidden="true" /></span>
            <span className="min-w-0 flex-1">Voir la démonstration vidéo · 46 secondes<span className="mt-1 block text-xs font-normal text-muted-foreground">Voix française, musique douce et sous-titres</span></span>
            <ArrowRight className="size-5 shrink-0 transition-transform group-open:rotate-90 motion-reduce:transition-none" aria-hidden="true" />
          </summary>
          <div className="border-t p-4 sm:p-6">
            <video controls playsInline preload="none" poster={demoPoster} width={960} height={720} aria-label="Démonstration JOKTALY : devis, partage simulé, factures, relance simulée et clients" className="mx-auto aspect-[4/3] h-auto w-full rounded-lg border bg-background">
              <source src="/joktaly-demo.mp4" type="video/mp4" />
              <track kind="captions" src="/joktaly-demo.fr.vtt" srcLang="fr" label="Français" />
              <a href="/joktaly-demo.mp4">Télécharger la démonstration vidéo</a>
            </video>
            <p className="mt-3 text-center text-sm text-muted-foreground">Voix off en français · Musique africaine douce · Sous-titres disponibles. Données fictives : devis, partage et relance simulés, factures et clients. Aucun message n’est envoyé.</p>
            <details className="mt-4 rounded-xl border bg-muted/30 px-4">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium focus-visible:outline-2 focus-visible:outline-ring">Lire les explications sans le son</summary>
              <div className="space-y-3 pb-4 text-sm leading-relaxed text-muted-foreground">
                <p>Découvrez JOKTALY, votre espace pour gérer devis, factures et clients. Sur ce devis d’exemple : les prestations, les montants, la remise et la TVA. Le total apparaît clairement. Le bouton de partage illustre l’envoi. Ici, tout est simulé.</p>
                <p>Passons aux factures. Vous voyez les montants et les statuts : payée, en attente ou en retard. Une relance est simulée pour rappeler un paiement.</p>
                <p>Dans l’onglet Clients : les contacts et les documents associés. Ces données sont fictives. Aucun message n’est envoyé. JOKTALY : vos documents professionnels, en français et en francs CFA.</p>
              </div>
            </details>
          </div>
        </details>
      </div>
    </section>
  );
}