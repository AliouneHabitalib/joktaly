import { LEGAL, LEGAL_LINKS } from "@/components/legal-page";
import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { InteractiveDemo } from "@/components/interactive-demo";
import { DeferredChatWidget } from "@/components/deferred-chat-widget";
import { LiveQuote } from "@/components/landing/live-quote";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ProductMedia } from "@/components/landing/product-media";
import { useReveal } from "@/hooks/use-reveal";
import coiffeuseAssetUrl from "@/assets/hero-coiffeuse.webp";
const coiffeuseImage = coiffeuseAssetUrl;
import menuisierAssetUrl from "@/assets/hero-menuisier.webp";
const menuisierImage = menuisierAssetUrl;
import entrepreneurImage from "@/assets/hero-entrepreneur.webp";
import { PRICING, monthlyPrice, chargedAmount } from "@/lib/pricing";
import { PUBLIC_PLANS, PLANS } from "@/lib/plans";
import { PLAN_COMPARISON } from "@/lib/plan-comparison";
import { LANDING_NAV, LANDING_FAQ, LANDING_SCHEMA, downloadPublicBlankQuote } from "@/lib/landing-content";
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { toast } from "sonner";
import "@/landing.css";
import {
  FileText,
  Users,
  CreditCard,
  BarChart3,
  Zap,
  Send,
  Wallet,
  History,
  Globe,
  Check,
  ArrowRight,
  ShieldCheck,
  Lock,
  HeadphonesIcon,
  Server,
  Menu,
  PlayCircle,
} from "lucide-react";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    if (typeof window === "undefined") return;
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "JOKTALY — Devis & Factures pour PME d'Afrique" },
      { name: "description", content: "Créez vos devis et factures en 2 minutes, envoyez-les par WhatsApp et suivez vos paiements. Pensé pour les entrepreneurs et PME d'Afrique francophone." },
      { property: "og:title", content: "JOKTALY — Devis & Factures pour PME d'Afrique" },
      { property: "og:description", content: "Créez vos devis et factures en 2 minutes, envoyez-les par WhatsApp et suivez vos paiements. Pensé pour les entrepreneurs et PME d'Afrique francophone." },
      { property: "og:url", content: "https://www.joktaly.com/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:image", content: "https://www.joktaly.com/og-joktaly.jpg" },
      { property: "og:image:width", content: "1216" },
      { property: "og:image:height", content: "640" },
      { name: "twitter:image", content: "https://www.joktaly.com/og-joktaly.jpg" },
      { name: "twitter:title", content: "JOKTALY — Devis & Factures pour PME d'Afrique" },
      { name: "twitter:description", content: "Créez vos devis et factures en 2 minutes, envoyez-les par WhatsApp et suivez vos paiements. Pensé pour les entrepreneurs et PME d'Afrique francophone." },
    ],
    links: [
      { rel: "canonical", href: "https://www.joktaly.com/" },
      { rel: "alternate", hrefLang: "fr", href: "https://www.joktaly.com/" },
      { rel: "alternate", hrefLang: "x-default", href: "https://www.joktaly.com/" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(LANDING_SCHEMA),
      },
    ],
  }),
  component: Index,
});

function Index() {
  useReveal();
  const heroRef = useRef<HTMLElement>(null);
  const [pastHero, setPastHero] = useState(false);
  const [blankBusy, setBlankBusy] = useState(false);
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setPastHero(Boolean(entry && !entry.isIntersecting && entry.boundingClientRect.bottom < 0)));
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);
  async function downloadBlank() {
    setBlankBusy(true);
    try { await downloadPublicBlankQuote(); }
    catch { toast.error("Le téléchargement a échoué. Veuillez réessayer."); }
    finally { setBlankBusy(false); }
  }
  const [billing, setBilling] = useState<"monthly" | "yearly">("monthly");

  return (
    <div className="public-landing min-h-screen bg-background">
      {/* Sticky Nav avec CTA */}
      <header className="border-b bg-card/90 backdrop-blur sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto flex items-center justify-between gap-2 px-4 py-3 sm:py-4">
          <div className="flex items-center gap-2">
            <img src="/joktaly-insigne.png" width={64} height={64} alt="Logo JOKTALY — application de devis et factures" className="h-9 w-9 object-contain" />
            <span className="text-lg font-bold sm:text-xl">JOKTALY</span>
          </div>
          <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
            {LANDING_NAV.map(({ id, label }) => <Button key={id} variant="ghost" asChild><a href={`#${id}`}>{label}</a></Button>)}
          </nav>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="hidden min-h-11 lg:inline-flex" asChild>
              <Link to="/login">Connexion</Link>
            </Button>
            <Button
              size="sm"
              className="hidden min-h-11 bg-accent text-accent-foreground hover:bg-accent/90 shadow-md lg:inline-flex"
              asChild
            >
              <Link to="/register" search={{ plan: undefined, cycle: undefined }}>Essayer gratuitement</Link>
            </Button>
            <Sheet>
              <SheetTrigger asChild><Button variant="ghost" size="icon" className="min-h-11 min-w-11 lg:hidden" aria-label="Ouvrir le menu"><Menu /></Button></SheetTrigger>
              <SheetContent className="public-landing [&>button]:min-h-11 [&>button]:min-w-11 [&>button>span]:hidden">
                <SheetTitle>Menu JOKTALY</SheetTitle><SheetDescription className="sr-only">Navigation de la page d’accueil</SheetDescription>
                <nav aria-label="Navigation mobile" className="mt-8 flex flex-col gap-2">
                  {LANDING_NAV.map(({ id, label }) => <SheetClose key={id} asChild><Button variant="ghost" className="min-h-11 justify-start" asChild><a href={`#${id}`}>{label}</a></Button></SheetClose>)}
                  <Button variant="outline" className="min-h-11" asChild><Link to="/login">Connexion</Link></Button>
                  <Button className="min-h-11" asChild><Link to="/register" search={{ plan: undefined, cycle: undefined }}>Essayer gratuitement</Link></Button>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main>
      {/* Hero */}
      <section ref={heroRef} className="landing-hero relative overflow-hidden">
        <img src={entrepreneurImage} width={960} height={960} fetchPriority="high" alt="Entrepreneuse dans un atelier de couture à Dakar, téléphone en main" className="landing-hero-photo absolute inset-0 h-full w-full object-cover" />
        <div className="landing-hero-shade absolute inset-0" aria-hidden="true" />
        <div className="container relative mx-auto px-4 py-12 text-secondary-foreground sm:py-16 lg:py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/30 bg-secondary-foreground/10 px-3 py-1.5 text-xs font-medium backdrop-blur sm:text-sm">
              <Check className="h-3.5 w-3.5 text-accent" />
              <span>Fait à Dakar, pour les entrepreneurs d'Afrique francophone</span>
            </div>
            <h1 className="mt-6 font-display text-5xl font-extrabold sm:text-6xl lg:text-7xl">JOKTALY</h1>
            <p className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">Votre savoir-faire mérite<br /><span className="text-accent">des documents à sa hauteur.</span></p>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-secondary-foreground sm:mt-5 sm:text-lg md:mx-0">
              Devis, factures et relances depuis votre téléphone — en français et en FCFA.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:justify-center md:justify-start">
              <Button
                size="lg"
                className="w-full bg-accent text-accent-foreground hover:bg-accent/90 shadow-lg sm:w-auto"
                asChild
              >
                <Link to="/register" search={{ plan: undefined, cycle: undefined }}>
                  Créer mon premier devis <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full bg-secondary-foreground/10 text-secondary-foreground border-secondary-foreground/40 hover:bg-secondary-foreground/20 hover:text-secondary-foreground sm:w-auto"
                asChild
              >
                <a href="#demo">
                  <PlayCircle className="mr-2 h-4 w-4" /> Essayer la démo
                </a>
              </Button>
            </div>
            <p className="mt-4 text-sm text-secondary-foreground">Gratuit · Sans carte bancaire · Prêt en 2 minutes</p>
            <Button variant="link" className="mt-2 min-h-11 h-auto whitespace-normal px-0 text-secondary-foreground" onClick={downloadBlank} disabled={blankBusy}>
              <FileText className="mr-2 size-4" /> {blankBusy ? "Préparation du devis…" : "Télécharger un devis vierge"}
            </Button>
            {/* Payment methods */}
            <div className="mt-8 hidden flex-wrap items-center justify-center gap-3 sm:flex md:justify-start">
              <span className="text-xs uppercase tracking-wide text-secondary-foreground">
                Abonnement
              </span>
              {["Wave · validation manuelle"].map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center rounded-md bg-card px-2.5 py-1 text-xs font-semibold text-card-foreground shadow-sm"
                >
                  {p}
                </span>
              ))}
            </div>
          </div>
          <p className="mt-8 max-w-lg text-xs leading-relaxed text-secondary-foreground/90">Scène illustrative · À Dakar comme à Abidjan, votre activité garde le premier rôle.</p>
        </div>
      </section>

      <ProductMedia />

      <HowItWorks />

      <UserStoriesSection />

      {/* Features */}
      <section id="fonctionnalites" aria-label="Fonctionnalités" className="border-y bg-muted/40">
      <div className="container mx-auto grid gap-6 px-4 py-10 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { icon: FileText, title: "Devis pro", desc: "Numérotés auto, PDF en 1 clic" },
          { icon: CreditCard, title: "Factures", desc: "Enregistrement des paiements reçus" },
          { icon: Users, title: "Clients", desc: "Historique, message et PDF à partager" },
          { icon: Wallet, title: "Dépenses et stocks", desc: "Fournisseurs, sorties de caisse, stock" },
          { icon: BarChart3, title: "Statistiques", desc: "CA, impayés, conversion devis" },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="reveal flex items-start gap-4">
            <Icon className="mb-3 h-8 w-8 text-primary" />
            <div>
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
            </div>
          </div>
        ))}
      </div>
      </section>

      {/* Voir l'app en action — démo interactive */}
      <section id="demo" className="bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              Démo interactive
            </span>
            <h2 className="mt-3 text-title font-bold">
              Un exemple de devis de chantier, du premier clic au partage
            </h2>
            <p className="mt-3 text-muted-foreground">
              Exemple fictif : rénovation de bureaux à Dakar, remise, TVA 18 % et suivi des
              paiements. Cliquez, tout est interactif — sans créer de compte.
            </p>
          </div>
          <div className="mt-10 flex flex-col items-center gap-8 lg:flex-row lg:items-center lg:justify-center">
            <div className="w-full flex-1">
              <InteractiveDemo />
            </div>
            <div className="flex flex-col items-center">
              <LiveQuote />
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Aperçu animé · Données d’exemple
              </p>
            </div>
          </div>
          <div className="mx-auto mt-8 max-w-md text-center">
            <Button size="lg" className="w-full" asChild>
              <Link to="/register" search={{ plan: undefined, cycle: undefined }}>
                Créer mon compte gratuitement <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <p className="mt-3 text-xs text-muted-foreground">
              Gratuit · Aucune carte requise · Prêt en 2 minutes
            </p>
          </div>
        </div>
      </section>

      {/* Pourquoi choisir JOKTALY ? */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-title font-bold">Moins de paperasse.<br />Plus de place pour votre métier.</h2>
            <p className="mt-4 text-muted-foreground">
              Vos documents, vos clients et vos paiements, enfin au même endroit.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Zap,
                title: "Présentez un devis qui inspire confiance",
                desc: "Préparez un devis avec numérotation automatique et téléchargement PDF.",
              },
              {
                icon: FileText,
                title: "Ne ressaisissez pas le même travail",
                desc: "Transformez un devis accepté en facture en un clic. Les lignes et montants sont repris.",
              },
              {
                icon: Send,
                title: "Retrouvez vos clients là où ils échangent",
                desc: "WhatsApp prépare un message. Pour les factures, ouvrez aussi votre messagerie ; joignez le PDF vous-même.",
              },
              {
                icon: Wallet,
                title: "Sachez ce qui reste à encaisser",
                desc: "Enregistrez les paiements reçus et préparez une relance WhatsApp des impayés.",
              },
              {
                icon: History,
                title: "Gardez le fil avec chaque client",
                desc: "Retrouvez l'intégralité des transactions, devis et factures par client.",
              },
              {
                icon: Globe,
                title: "Travaillez en français et en FCFA",
                desc: "Devis en FCFA, TVA configurable et utilisation depuis votre téléphone.",
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-lg border bg-card p-6 shadow-[var(--shadow-card)] transition-shadow hover:shadow-lg"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pour qui ? */}
      <section className="container mx-auto px-4 py-20">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-title font-bold">Pour qui ?</h2>
          <p className="mt-4 text-muted-foreground">
            JOKTALY s'adresse à tous les professionnels qui veulent facturer simplement et professionnellement.
          </p>
        </div>
        <div className="mt-12 flex flex-wrap justify-center gap-3">
          {[
            "Entrepreneurs",
            "Artisans",
            "Commerçants",
            "Agences",
            "Consultants",
            "Prestataires de services",
            "Entreprises BTP",
            "Agences immobilières",
            "Restaurants",
            "Boutiques",
            "PME",
          ].map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full border bg-card px-4 py-2 text-sm font-medium shadow-sm"
            >
              {tag}
            </span>
          ))}
        </div>
      </section>

      {/* Tarifs */}
      <section id="tarifs" className="py-12 sm:py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-title font-bold">Tarifs</h2>
            <p className="mt-3 text-lg font-medium">Choisissez la formule adaptée à votre activité</p>
            <p className="mt-2 text-muted-foreground">
              Commencez gratuitement et évoluez selon vos besoins
            </p>
            {/* Toggle Monthly/Yearly */}
            <div className="mt-6 inline-flex items-center gap-1 rounded-full border bg-card p-1 shadow-sm">
              <Button variant="ghost" aria-pressed={billing === "monthly"}
                onClick={() => setBilling("monthly")}
                className={`min-h-11 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${billing === "monthly" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                Mensuel
              </Button>
              <Button variant="ghost" aria-pressed={billing === "yearly"}
                onClick={() => setBilling("yearly")}
                className={`min-h-11 rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${billing === "yearly" ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
              >
                Annuel <span className="ml-1 text-xs">-20 %</span>
              </Button>
            </div>
          </div>
          <div className="mx-auto mt-8 grid max-w-6xl gap-5 sm:mt-12 md:grid-cols-2 lg:grid-cols-4">
            {PUBLIC_PLANS.map((id) => {
              const plan = PRICING[id];
              const isFree = id === "gratuit";
              const highlight = id === "pro";
              const display = monthlyPrice(id, billing);
              return (
              <div
                key={plan.nom}
                className={`reveal relative flex flex-col rounded-lg border bg-card p-6 shadow-[var(--shadow-card)] motion-safe:transition-all motion-safe:hover:-translate-y-1 hover:shadow-lg ${highlight ? "border-2 border-primary bg-primary/5 shadow-[var(--shadow-layered)]" : ""}`}
              >
                {highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary-foreground shadow-md">
                    Populaire
                  </span>
                )}
                <h3 className="text-lg font-semibold">{plan.nom}</h3>
                <div className="mt-3 flex h-10 items-end gap-1.5 sm:h-11">
                  <span className="text-[1.5rem] font-bold leading-none tabular-nums whitespace-nowrap sm:text-[1.65rem]">
                    {display.toLocaleString("fr-FR")}
                  </span>
                  <span className="mb-0.5 whitespace-nowrap text-sm text-muted-foreground">
                    FCFA / mois
                  </span>
                </div>
                <div className="mt-2 min-h-14 text-sm text-muted-foreground">
                  {!isFree && billing === "yearly" && <><p><s>{plan.base.toLocaleString("fr-FR")} FCFA / mois</s></p><p className="font-medium text-foreground">{chargedAmount(id, billing).toLocaleString("fr-FR")} FCFA / an</p></>}
                  {isFree && <p>0 FCFA / an</p>}
                </div>
                <p className="mt-2 min-h-10 text-sm text-muted-foreground">{plan.ideal}</p>
                <ul className="mt-5 flex-1 space-y-2.5 sm:mt-6 sm:space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-6 min-h-11 w-full"
                  asChild
                >
                  <Link to="/register" search={{ plan: id, cycle: billing === "yearly" ? "yearly" : undefined }}>
                    {isFree ? "Commencer gratuitement" : `Choisir ${plan.nom}`}
                  </Link>
                </Button>
              </div>
            );})}
          </div>
          <div className="mx-auto mt-10 max-w-6xl overflow-x-auto rounded-lg border bg-card">
            <table className="w-full min-w-[640px] text-sm">
              <caption className="sr-only">Comparatif détaillé des formules</caption>
              <thead className="bg-muted/60"><tr><th scope="col" className="p-3 text-left">Comparatif</th>{PUBLIC_PLANS.map((id) => <th key={id} scope="col" className="p-3 text-left">{PLANS[id].nom}</th>)}</tr></thead>
              <tbody className="divide-y">
                {PLAN_COMPARISON.map(([label, value]) => <tr key={label}><th scope="row" className="p-3 text-left font-medium">{label}</th>{PUBLIC_PLANS.map((id) => <td key={id} className="p-3 text-muted-foreground">{value(PLANS[id])}</td>)}</tr>)}
              </tbody>
            </table>
          </div>
          <p className="mx-auto mt-3 max-w-4xl text-center text-xs text-muted-foreground">« Bientôt » signale une fonction annoncée mais pas encore disponible. Aucune limite de stockage n’est définie par formule.</p>
          <p className="mx-auto mt-8 max-w-4xl text-center text-sm leading-relaxed text-muted-foreground">Sans engagement — pour arrêter ou modifier votre formule, écrivez à <a href="mailto:support@joktaly.com" className="underline">support@joktaly.com</a> (voir <Link to="/cgv" className="underline">CGV et résiliation</Link>).</p>
        </div>
      </section>

      {/* Confiance & Sécurité */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-title font-bold">Confiance & sécurité</h2>
            <p className="mt-4 text-muted-foreground">
              Des informations claires sur vos documents, vos échanges et notre assistance.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { icon: Lock, title: "Connexion HTTPS", desc: "Vos échanges sont chiffrés (HTTPS)." },
              { icon: Server, title: "Données enregistrées en ligne", desc: "Chaque entreprise ne voit que ses données. Aucune fréquence de sauvegarde ni restauration à la demande n’est garantie." },
              { icon: ShieldCheck, title: "Informations de l’entreprise", desc: "NINEA, RC/RCCM, mentions légales et TVA à renseigner selon votre situation." },
              { icon: CreditCard, title: "Abonnement via Wave", desc: "Paiement par lien Wave, puis validation manuelle de la formule." },
              { icon: HeadphonesIcon, title: "Compte et données", desc: "Mot de passe oublié : lien de réinitialisation par e-mail. Export de rapports en CSV et documents en PDF ; suppression ou export complet sur demande à support@joktaly.com." },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex flex-col items-center rounded-lg border bg-card p-5 text-center shadow-[var(--shadow-card)]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="mt-3 text-sm font-semibold">{title}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <nav aria-label="Informations de confiance" className="flex flex-wrap justify-center gap-3 py-5">
        <Button variant="link" asChild><Link to="/confidentialite">Confidentialité</Link></Button>
        <Button variant="link" asChild><Link to="/cgu">CGU</Link></Button>
        <Button variant="link" asChild><Link to="/cgv">CGV et résiliation</Link></Button>
      </nav>
      <section id="faq" className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center"><h2 className="text-title font-bold">Questions fréquentes</h2><p className="mt-4 text-muted-foreground">Tout ce que vous devez savoir pour bien démarrer avec JOKTALY.</p></div>
          <div className="mx-auto mt-10 max-w-3xl space-y-8">
            {["Démarrer", "Paiement", "Données"].map((theme) => <div key={theme}>
              <h3 className="mb-2 text-lg font-semibold">{theme}</h3>
              <Accordion type="multiple" className="border-t">
                {LANDING_FAQ.filter((item) => item.theme === theme).map((item) => <AccordionItem key={item.q} value={item.q} className="[&>div[data-state=closed]]:hidden">
                  <AccordionTrigger className="min-h-11 text-left text-base font-semibold">{item.q}</AccordionTrigger>
                  <AccordionContent forceMount className="text-sm leading-relaxed text-foreground">{item.a}</AccordionContent>
                </AccordionItem>)}
              </Accordion>
            </div>)}
          </div>
        </div>
      </section>
      <section className="border-t bg-secondary py-16 text-secondary-foreground sm:py-20" aria-labelledby="start-title">
        <div className="container mx-auto grid gap-8 px-4 md:grid-cols-[1fr_auto] md:items-center">
          <div className="max-w-2xl">
            <p className="mb-4 text-sm font-semibold text-accent">Votre prochain client attend votre devis.</p>
            <h2 id="start-title" className="text-title font-bold">Donnez à votre travail<br />la présentation qu’il mérite.</h2>
            <p className="mt-4 leading-relaxed">Commencez avec la formule Gratuit. Choisissez la suite à votre rythme.</p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Button size="lg" className="min-h-12 w-full bg-accent text-accent-foreground hover:bg-accent/90 md:w-auto" asChild>
              <Link to="/register" search={{ plan: undefined, cycle: undefined }}>Créer mon premier devis <ArrowRight className="size-4" /></Link>
            </Button>
            <p className="text-sm">Sans carte bancaire · En français · En FCFA</p>
            <Button variant="link" className="min-h-11 text-secondary-foreground" asChild><a href="#demo">Découvrir d’abord la démo</a></Button>
          </div>
        </div>
      </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-card py-12 pb-28 lg:pb-12">
        <div className="container mx-auto px-4">
          <div className="max-w-md">
            <div className="flex items-center gap-2">
              <img src="/joktaly-insigne.png" width={64} height={64} loading="lazy" alt="Logo JOKTALY en pied de page" className="h-8 w-8 object-contain" />
              <span className="text-lg font-bold">JOKTALY</span>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              L'outil de facturation pensé pour les entrepreneurs africains.
            </p>
            <p className="mt-2 text-sm text-muted-foreground">Dakar, Sénégal</p>
            <div className="mt-4 flex flex-col gap-1 text-sm">
              <a
                href="mailto:contact@joktaly.com"
                className="font-medium text-primary hover:underline"
              >
                contact@joktaly.com
              </a>
              <a
                href="mailto:support@joktaly.com"
                className="text-muted-foreground hover:text-primary hover:underline"
              >
                support@joktaly.com
              </a>
              <a href={LEGAL.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-primary hover:underline">
                Support WhatsApp : {LEGAL.whatsapp}
              </a>
            </div>
          </div>
        </div>
        <div className="container mx-auto mt-10 flex flex-col items-center justify-between gap-2 border-t px-4 pt-6 text-sm text-muted-foreground md:flex-row">
          <p>© {new Date().getFullYear()} JOKTALY. Tous droits réservés.</p>
          <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            {LEGAL_LINKS.map((l) => (
              <Link key={l.to} to={l.to} className="hover:text-primary">{l.label}</Link>
            ))}
          </nav>

        </div>
      </footer>

      {/* Assistant IA en ligne */}
      <DeferredChatWidget elevated={pastHero} />

      {pastHero && <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden"><Button className="min-h-11 w-full" asChild><Link to="/register" search={{ plan: undefined, cycle: undefined }}>Essayer gratuitement <ArrowRight className="size-4" /></Link></Button></div>}
    </div>
  );
}

function UserStoriesSection() {


  const stories = [
    {
      image: coiffeuseImage,
      alt: "Fatou, coiffeuse à Dakar, facture une cliente depuis son ordinateur portable dans son salon moderne",
      legend: "Je prépare mes factures entre deux rendez-vous.",
      name: "Fatou N. — Salon Éclat, Dakar",
      role: "Coiffeuse & esthéticienne",
    },
    {
      image: menuisierImage,
      alt: "Ousmane, menuisier dans son atelier, envoie un devis depuis son téléphone entouré de bois et d'outils",
      legend: "J'envoie mes devis par WhatsApp directement depuis mon téléphone.",
      name: "Ousmane D. — Atelier Bois & Design, Abidjan",
      role: "Menuisier indépendant",
    },
  ];

  return (
    <section
      className="container mx-auto px-4 py-10 sm:py-20"
      aria-labelledby="user-stories-title"
    >
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
          Pensé pour vous
        </span>
        <h2
          id="user-stories-title"
          className="mt-3 text-2xl font-bold sm:text-3xl md:text-4xl"
        >
          Derrière chaque devis,<br />il y a votre savoir-faire.
        </h2>
        <p className="mt-3 text-muted-foreground">
          Des exemples d’usage pour les activités de tous les jours.
        </p>
      </div>

      <div
        className="mt-8 grid gap-6 sm:mt-10 sm:grid-cols-2"
      >
        {stories.map((story) => (
          <figure
            key={story.name}
            className="group overflow-hidden rounded-lg border bg-card shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:shadow-lg"
          >
            <div className="relative aspect-[16/11] overflow-hidden sm:aspect-[4/3]">
              <img
                src={story.image}
                alt={story.alt}
                width={960}
                height={960}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

            </div>
            <figcaption className="p-4 sm:p-6">
              <p className="mb-3 inline-block rounded-md bg-muted px-2 py-1 text-xs font-medium text-foreground">Exemple d’usage — témoignage fictif</p>
              <blockquote>
                <p className="text-base font-semibold leading-snug text-foreground sm:text-lg">
                  « {story.legend} »
                </p>
              </blockquote>
              <div className="mt-4 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent/20 text-sm font-bold text-accent-foreground">
                  {story.name
                    .split(" ")
                    .filter((_, i) => i === 0 || i === 1)
                    .map((n) => n[0])
                    .join("")}
                </div>
                <div>
                  <p className="text-sm font-semibold">{story.name}</p>
                  <p className="text-xs text-muted-foreground">{story.role}</p>
                </div>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
