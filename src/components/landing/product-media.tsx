import dashboardImage from "@/assets/dashboard-preview.webp";
import demoPoster from "@/assets/demo-poster.webp";
import { PlayCircle } from "lucide-react";

export function ProductMedia() {
  return (
    <section aria-labelledby="product-preview-title" className="border-b bg-muted/30 py-10 sm:py-16">
      <div className="container mx-auto max-w-5xl px-4">
        <div className="mb-6 text-center">
          <h2 id="product-preview-title" className="text-2xl font-bold sm:text-3xl">Votre activité, au même endroit.</h2>
          <p className="mt-3 text-muted-foreground">Devis, factures, clients et dépenses : retrouvez votre espace de travail.</p>
        </div>
        <figure>
          <img src={dashboardImage} width={1280} height={900} loading="lazy" decoding="async" alt="Tableau de bord réel de JOKTALY : indicateurs, factures et derniers devis sur un compte de test vide" className="mx-auto h-auto w-full rounded-lg border" />
          <figcaption className="mt-3 text-center text-xs text-muted-foreground">Capture réelle de JOKTALY · Compte de test sans documents ni données clients.</figcaption>
        </figure>
        <details className="mt-8 border-y">
          <summary className="flex min-h-14 cursor-pointer items-center justify-center gap-3 py-4 font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            <PlayCircle className="size-5 shrink-0 text-primary" aria-hidden="true" />
            Voir la démonstration vidéo · 46 secondes
          </summary>
          <div className="pb-6">
            <video controls playsInline preload="none" poster={demoPoster} width={960} height={720} aria-label="Démonstration JOKTALY : devis, partage simulé, factures, relance simulée et clients" className="mx-auto aspect-[4/3] h-auto w-full rounded-lg border bg-background">
              <source src="/joktaly-demo.mp4" type="video/mp4" />
              <track kind="captions" src="/joktaly-demo.fr.vtt" srcLang="fr" label="Français" />
              <a href="/joktaly-demo.mp4">Télécharger la démonstration vidéo</a>
            </video>
            <p className="mt-3 text-center text-sm text-muted-foreground">Voix off en français · Musique africaine douce · Sous-titres disponibles. Données fictives : devis, partage et relance simulés, factures et clients. Aucun message n’est envoyé.</p>
          </div>
        </details>
      </div>
    </section>
  );
}