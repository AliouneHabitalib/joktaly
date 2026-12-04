import { LEGAL_LINKS } from "@/components/legal-page";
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
import { MobileMockup } from "@/components/mobile-mockup";
import { DeferredChatWidget } from "@/components/deferred-chat-widget";
import heroAsset from "@/assets/hero-entrepreneur.webp.asset.json";
const heroImage = heroAsset.url;
import coiffeuseAsset from "@/assets/hero-coiffeuse.webp.asset.json";
const coiffeuseImage = coiffeuseAsset.url;
import menuisierAsset from "@/assets/hero-menuisier.webp.asset.json";
const menuisierImage = menuisierAsset.url;
import { DEMO_DEVIS, fmtFcfa } from "@/lib/demo-data";
import { PRICING, monthlyPrice, chargedAmount } from "@/lib/pricing";
import { PUBLIC_PLANS } from "@/lib/plans";
import { LANDING_NAV, LANDING_FAQ, LANDING_SCHEMA, downloadPublicBlankQuote } from "@/lib/landing-content";
import { Sheet, SheetTrigger, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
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
  GraduationCap,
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
  const [showExitPopup, setShowExitPopup] = useState(false);
  const [exitShown, setExitShown] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !exitShown) {
        setShowExitPopup(true);
        setExitShown(true);
      }
    };
    document.addEventListener("mouseout", onLeave);
    return () => document.removeEventListener("mouseout", onLeave);
  }, [exitShown]);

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
        <div className="container relative mx-auto grid gap-8 px-4 py-10 text-secondary-foreground sm:py-20 md:grid-cols-2 md:items-center md:gap-12 md:py-24">
          <div className="text-center md:text-left animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-secondary-foreground/30 bg-secondary-foreground/10 px-3 py-1.5 text-xs font-medium backdrop-blur sm:text-sm">
              <Check className="h-3.5 w-3.5 text-accent" />
              <span>Fait à Dakar, pour les entrepreneurs d'Afrique francophone</span>
            </div>
            <h1 className="mt-4 text-[2rem] font-bold leading-[1.1] sm:text-5xl md:text-6xl">
              Vous faites le travail.
              <br />
              <span className="text-accent">Nous faisons la paperasse.</span>
            </h1>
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
                  Créer mon premier devis gratuit <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="w-full bg-secondary-foreground/10 text-secondary-foreground border-secondary-foreground/40 hover:bg-secondary-foreground/20 hover:text-secondary-foreground sm:w-auto"
                asChild
              >
                <a href="#demo">
                  <PlayCircle className="mr-2 h-4 w-4" /> Voir la démo en 60s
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
          <HeroVisual />
        </div>
      </section>

      <UserStoriesSection />

      {/* Features */}
      <section id="fonctionnalites" aria-label="Fonctionnalités" className="container mx-auto grid gap-6 px-4 py-20 md:grid-cols-4">
        {[
          { icon: FileText, title: "Devis pro", desc: "Numérotés auto, PDF en 1 clic" },
          { icon: CreditCard, title: "Factures", desc: "Enregistrement des paiements reçus" },
          { icon: Users, title: "Clients", desc: "Historique complet, WhatsApp intégré" },
          { icon: BarChart3, title: "Statistiques", desc: "CA, impayés, conversion devis" },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="rounded-lg border bg-card p-6 shadow-[var(--shadow-card)]">
            <Icon className="mb-3 h-8 w-8 text-primary" />
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{desc}</p>
          </div>
        ))}
      </section>

      {/* Voir l'app en action — démo interactive */}
      <section id="demo" className="bg-muted/40 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              Démo interactive
            </span>
            <h2 className="mt-3 text-3xl font-bold md:text-4xl">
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
              <MobileMockup />
              <p className="mt-3 text-center text-xs text-muted-foreground">
                La même app dans votre poche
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
            <h2 className="text-3xl font-bold md:text-4xl">Pourquoi choisir JOKTALY ?</h2>
            <p className="mt-4 text-muted-foreground">
              L'outil de facturation pensé pour vous faire gagner du temps et de l'argent.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Zap,
                title: "Création rapide de devis professionnels",
                desc: "Préparez un devis avec numérotation automatique et téléchargement PDF.",
              },
              {
                icon: FileText,
                title: "Conversion de devis en facture",
                desc: "Transformez un devis accepté en facture en un clic. Les lignes et montants sont repris.",
              },
              {
                icon: Send,
                title: "Partage par WhatsApp et préparation d’e-mail",
                desc: "WhatsApp prépare un message. Pour les factures, ouvrez aussi votre messagerie ; joignez le PDF vous-même.",
              },
              {
                icon: Wallet,
                title: "Suivi des paiements",
                desc: "Enregistrez les paiements reçus et préparez une relance WhatsApp des impayés.",
              },
              {
                icon: History,
                title: "Historique client",
                desc: "Retrouvez l'intégralité des transactions, devis et factures par client.",
              },
              {
                icon: Globe,
                title: "Adapté aux entrepreneurs africains",
                desc: "Devis en FCFA, TVA configurable et utilisation depuis votre téléphone.",
              },
              {
                icon: GraduationCap,
                title: "Simple à utiliser sans compétence comptable",
                desc: "Interface intuitive. Aucune formation nécessaire pour démarrer.",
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
          <h2 className="text-3xl font-bold md:text-4xl">Pour qui ?</h2>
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
            <h2 className="text-3xl font-bold md:text-4xl">Tarifs</h2>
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
                className={`relative flex flex-col rounded-lg border bg-card p-6 shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:shadow-lg ${highlight ? "border-2 border-primary" : ""}`}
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
          <p className="mx-auto mt-8 max-w-4xl text-center text-sm leading-relaxed text-muted-foreground">Sans engagement — pour arrêter ou modifier votre formule, écrivez à <a href="mailto:support@joktaly.com" className="underline">support@joktaly.com</a> (voir <Link to="/cgv" className="underline">CGV et résiliation</Link>).</p>
        </div>
      </section>

      {/* Confiance & Sécurité */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold md:text-4xl">Confiance & sécurité</h2>
            <p className="mt-4 text-muted-foreground">
              Des informations claires sur vos documents, vos échanges et notre assistance.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { icon: Lock, title: "Connexion HTTPS", desc: "Vos échanges sont chiffrés (HTTPS)." },
              { icon: Server, title: "Données enregistrées en ligne", desc: "Retrouvez vos documents avec votre compte et une connexion Internet." },
              { icon: ShieldCheck, title: "Informations de l’entreprise", desc: "NINEA, RC/RCCM, mentions légales et TVA à renseigner selon votre situation." },
              { icon: CreditCard, title: "Abonnement via Wave", desc: "Paiement par lien Wave, puis validation manuelle de la formule." },
              { icon: HeadphonesIcon, title: "Support par e-mail", desc: "Support par e-mail : support@joktaly.com" },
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
      {/* CTA */}
      <section className="container mx-auto px-4 py-12 sm:py-20">
        <div className="mx-auto max-w-2xl rounded-lg border bg-card p-6 text-center shadow-[var(--shadow-card)] sm:p-10">
          <h2 className="text-2xl font-bold md:text-3xl">Prêt à simplifier votre facturation ?</h2>
          <p className="mt-4 text-muted-foreground">
            Créez vos devis et suivez vos factures dans votre espace JOKTALY.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" className="w-full sm:w-auto" asChild>
              <Link to="/register" search={{ plan: undefined, cycle: undefined }}>
                Essayer gratuitement <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="faq" className="bg-muted/30 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center"><h2 className="text-3xl font-bold md:text-4xl">Questions fréquentes</h2><p className="mt-4 text-muted-foreground">Tout ce que vous devez savoir pour bien démarrer avec JOKTALY.</p></div>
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
      <Dialog open={showExitPopup} onOpenChange={setShowExitPopup}>
        <DialogContent className="public-landing [&>button]:min-h-11 [&>button]:min-w-11">
          <DialogTitle>Une dernière chose !</DialogTitle>
          <DialogDescription>Inscrivez-vous gratuitement pour créer vos devis dans les limites de la formule Gratuit.</DialogDescription>
          <Button className="min-h-11" asChild><Link to="/register" search={{ plan: undefined, cycle: undefined }}>Créer mon compte gratuit</Link></Button>
          <Button variant="ghost" className="min-h-11" onClick={() => setShowExitPopup(false)}>Non merci</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md md:max-w-lg">
      <figure className="relative overflow-hidden rounded-[2rem] border border-secondary-foreground/30 shadow-[var(--shadow-elegant)]">
        <img
          src={heroImage}
          alt="Illustration d’une entrepreneure préparant un devis sur son téléphone"
          width={960}
          height={960}
          fetchPriority="high"
          className="aspect-[16/11] w-full object-cover sm:aspect-square"
        />
      </figure>
      <p className="mt-3 pb-8 text-xs leading-relaxed text-secondary-foreground">Exemple d’usage : une couturière à Dakar prépare son devis avant que le client ne quitte sa boutique.</p>

      {/* Carte devis flottante */}
      <div className="absolute -bottom-8 -left-2 w-[15rem] rounded-lg border bg-card p-3.5 text-card-foreground shadow-2xl sm:-left-8 sm:w-[17rem] sm:p-4">
        <div className="flex items-center justify-between gap-2 border-b pb-2">
          <div className="flex items-center gap-2">
            <img src="/joktaly-insigne.png" width={64} height={64} alt="Logo JOKTALY dans l’exemple de devis" className="h-6 w-6 object-contain" />
            <span className="text-sm font-bold">JOKTALY</span>
          </div>
          <span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
            {DEMO_DEVIS.numero}
          </span>
        </div>
        <p className="mt-2.5 truncate text-xs font-semibold">{DEMO_DEVIS.client}</p>
        <div className="mt-2 flex items-center justify-between rounded-lg bg-primary/10 px-2.5 py-2 text-primary">
          <span className="text-[10px] font-semibold uppercase tracking-wide">Total TTC</span>
          <span className="text-sm font-bold tabular-nums">{fmtFcfa(DEMO_DEVIS.total)}</span>
        </div>
        <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-success/15 px-2.5 py-1 text-[11px] font-semibold text-foreground">
          <Send className="h-3 w-3" /> Exemple de devis
        </span>
      </div>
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
          Pensé pour ceux qui font tourner leur business au quotidien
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
