import { useEffect, useState } from "react";
import { Check, Send } from "lucide-react";
import { DEMO_DEVIS, fmtFcfa } from "@/lib/demo-data";

/** Aperçu animé : un devis d'exemple qui se construit ligne par ligne, puis s'envoie. */
export function LiveQuote() {
  const total = DEMO_DEVIS.lignes.length;
  const [step, setStep] = useState(total + 2);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStep(0);
    let n = 0;
    const id = window.setInterval(() => {
      n = n >= total + 4 ? 0 : n + 1;
      setStep(n);
    }, 1100);
    return () => window.clearInterval(id);
  }, [total]);

  const shown = DEMO_DEVIS.lignes.slice(0, Math.min(step, total));
  const done = step > total;
  const sent = step > total + 1;
  const running = shown.reduce((s, l) => s + l.total, 0);

  return (
    <div className="relative mx-auto w-full max-w-md">
      <div aria-hidden className="absolute -inset-6 rounded-[2.5rem] bg-primary/30 blur-3xl" />
      <div
        role="img"
        aria-label={`Exemple de devis ${DEMO_DEVIS.numero} pour ${DEMO_DEVIS.client}, total ${fmtFcfa(DEMO_DEVIS.total)}`}
        className="relative rounded-3xl border border-secondary-foreground/15 bg-card p-5 text-card-foreground shadow-[var(--shadow-layered)] sm:p-6"
      >
        <div className="flex items-center justify-between gap-3 border-b pb-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <img src="/joktaly-insigne.png" width={64} height={64} alt="" className="size-8 shrink-0 object-contain" />
            <div className="min-w-0">
              <p className="font-display text-lg font-bold leading-none">DEVIS</p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">{DEMO_DEVIS.numero}</p>
            </div>
          </div>
          <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${sent ? "bg-success/15 text-foreground" : "bg-muted text-muted-foreground"}`}>
            {sent ? <><Check className="size-3.5 text-success" /> Envoyé</> : "Brouillon"}
          </span>
        </div>
        <p className="mt-4 text-xs uppercase tracking-wide text-muted-foreground">Client</p>
        <p className="truncate font-semibold">{DEMO_DEVIS.client}</p>

        <ul className="mt-4 min-h-[8.5rem] space-y-2">
          {shown.map((l) => (
            <li key={l.designation} className="animate-line-in grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-xl bg-muted/60 px-3 py-2 text-sm">
              <span className="truncate">{l.designation}</span>
              <span className="font-mono tabular-nums">{new Intl.NumberFormat("fr-FR").format(l.total)}</span>
            </li>
          ))}
          {!done && (
            <li aria-hidden className="h-9 rounded-xl skeleton-shimmer" />
          )}
        </ul>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-secondary px-4 py-3 text-secondary-foreground">
          <span className="text-xs font-semibold uppercase tracking-wide">Total TTC</span>
          <span className="font-mono text-lg font-bold tabular-nums">{fmtFcfa(done ? DEMO_DEVIS.total : running)}</span>
        </div>
        <div className={`mt-3 flex items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold transition-all duration-500 ${sent ? "bg-success text-success-foreground" : done ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>
          <Send className="size-4" /> {sent ? "Envoyé par WhatsApp" : "Envoyer au client"}
        </div>
      </div>
    </div>
  );
}
