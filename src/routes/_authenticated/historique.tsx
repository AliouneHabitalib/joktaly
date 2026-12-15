import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  BellRing,
  CalendarDays,
  Clock3,
  FileText,
  History,
  Plus,
  Receipt,
  Search,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useEntreprise } from "@/hooks/use-entreprise";
import { privateHead } from "@/lib/private-head";
import { formatDate, formatMontant, toDateInput } from "@/lib/format";
import {
  buildDocumentHistory,
  documentStatusLabel,
  PAIEMENT_MODE_LABEL,
  RELANCE_CANAL_LABEL,
  type DocumentHistoryItem,
  type HistoryDevis,
  type HistoryFacture,
  type HistoryPaiement,
  type HistoryRelance,
  type RelanceCanal,
} from "@/lib/document-history";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/historique")({
  head: privateHead(
    "Historique & relances",
    "Consultez les dates, statuts, paiements et relances de vos devis et factures.",
  ),
  component: HistoriquePage,
});

type Filter = "tous" | "devis" | "factures" | "a_relancer";

function statusClass(item: DocumentHistoryItem): string {
  if (item.statut === "payee" || item.statut === "accepte") {
    return "border-primary/20 bg-primary/10 text-primary";
  }
  if (item.statut === "non_payee" || item.statut === "refuse" || item.enRetard) {
    return "border-destructive/20 bg-destructive/10 text-destructive";
  }
  return "border-border bg-secondary text-secondary-foreground";
}

function HistoriquePage() {
  const { user } = useAuth();
  const { data: entreprise } = useEntreprise(user?.id);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("tous");
  const [relanceTarget, setRelanceTarget] = useState<DocumentHistoryItem | null>(null);
  const [relanceDate, setRelanceDate] = useState(toDateInput(new Date()));
  const [relanceCanal, setRelanceCanal] = useState<RelanceCanal>("whatsapp");
  const [relanceNote, setRelanceNote] = useState("");
  const today = toDateInput(new Date());

  const historyQuery = useQuery({
    queryKey: ["document-history", entreprise?.id],
    enabled: !!entreprise?.id,
    queryFn: async () => {
      const entrepriseId = entreprise!.id;
      const [devisResult, facturesResult, paiementsResult, relancesResult] = await Promise.all([
        supabase
          .from("devis")
          .select("id, numero, titre, date_emission, date_validite, statut, total_ttc, clients(nom, prenom, entreprise_nom)")
          .eq("entreprise_id", entrepriseId),
        supabase
          .from("factures")
          .select("id, numero, titre, date_emission, date_echeance, statut, total_ttc, montant_paye, clients(nom, prenom, entreprise_nom)")
          .eq("entreprise_id", entrepriseId),
        supabase
          .from("paiements")
          .select("id, facture_id, montant, date_paiement, mode, reference, facture:factures!inner(entreprise_id)")
          .eq("facture.entreprise_id", entrepriseId),
        supabase
          .from("document_relances")
          .select("id, entreprise_id, devis_id, facture_id, date_relance, canal, note, created_at")
          .eq("entreprise_id", entrepriseId),
      ]);

      if (devisResult.error) throw devisResult.error;
      if (facturesResult.error) throw facturesResult.error;
      if (paiementsResult.error) throw paiementsResult.error;
      if (relancesResult.error) throw relancesResult.error;

      return buildDocumentHistory(
        {
          devis: devisResult.data as unknown as HistoryDevis[],
          factures: facturesResult.data as unknown as HistoryFacture[],
          paiements: paiementsResult.data as unknown as HistoryPaiement[],
          relances: relancesResult.data as unknown as HistoryRelance[],
        },
        toDateInput(new Date()),
      );
    },
  });

  const items = useMemo(() => historyQuery.data ?? [], [historyQuery.data]);
  const filteredItems = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("fr");
    return items.filter((item) => {
      if (filter === "devis" && item.type !== "devis") return false;
      if (filter === "factures" && item.type !== "facture") return false;
      if (filter === "a_relancer" && !item.aRelancer) return false;
      if (!query) return true;
      return `${item.numero} ${item.client} ${item.titre ?? ""}`
        .toLocaleLowerCase("fr")
        .includes(query);
    });
  }, [filter, items, search]);

  const totals = useMemo(() => {
    const paiements = items.flatMap((item) => item.paiements);
    return {
      recu: paiements.reduce((sum, paiement) => sum + Number(paiement.montant), 0),
      paiements: paiements.length,
      relances: items.reduce((sum, item) => sum + item.relances.length, 0),
      aRelancer: items.filter((item) => item.aRelancer).length,
    };
  }, [items]);

  const addRelance = useMutation({
    mutationFn: async () => {
      if (!entreprise || !relanceTarget) throw new Error("Document introuvable");
      if (!relanceDate || relanceDate > today) throw new Error("Choisissez une date de relance valide");
      const { error } = await supabase.from("document_relances").insert({
        entreprise_id: entreprise.id,
        devis_id: relanceTarget.type === "devis" ? relanceTarget.id : null,
        facture_id: relanceTarget.type === "facture" ? relanceTarget.id : null,
        date_relance: relanceDate,
        canal: relanceCanal,
        note: relanceNote.trim() || null,
      });
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["document-history", entreprise?.id] });
      toast.success("Relance ajoutée à l’historique");
      setRelanceTarget(null);
      setRelanceNote("");
    },
    onError: (error: Error) => {
      toast.error(error.message === "Choisissez une date de relance valide"
        ? error.message
        : "Impossible d’enregistrer la relance. Réessayez.");
    },
  });

  const openRelanceDialog = (item: DocumentHistoryItem) => {
    addRelance.reset();
    setRelanceTarget(item);
    setRelanceDate(today);
    setRelanceCanal("whatsapp");
    setRelanceNote("");
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-primary">
            <History className="h-4 w-4" aria-hidden="true" />
            Suivi commercial
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Historique & relances</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
            Retrouvez les dates, les statuts actuels et les paiements de chaque document, puis notez les relances déjà effectuées.
          </p>
        </div>
        <Badge variant="outline" className="w-fit px-3 py-1.5">
          <Clock3 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
          Au {formatDate(today)}
        </Badge>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Documents</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{items.length}</p>
          <p className="mt-1 text-xs text-muted-foreground">Devis et factures</p>
        </div>
        <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Paiements</p>
          <p className="mt-2 truncate text-lg font-bold tabular-nums sm:text-xl">
            {formatMontant(totals.recu, entreprise?.devise ?? "FCFA")}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{totals.paiements} enregistré(s)</p>
        </div>
        <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Relances</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{totals.relances}</p>
          <p className="mt-1 text-xs text-muted-foreground">Ajoutées manuellement</p>
        </div>
        <div className="rounded-2xl border bg-card p-4 shadow-[var(--shadow-card)]">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">À relancer</p>
          <p className="mt-2 text-2xl font-bold tabular-nums">{totals.aRelancer}</p>
          <p className="mt-1 text-xs text-muted-foreground">Échéance ou validité dépassée</p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-2xl border bg-card p-3 sm:flex-row sm:items-center">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            aria-label="Rechercher dans l’historique"
            placeholder="Numéro, client ou titre…"
            className="min-h-11 pl-9"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Select value={filter} onValueChange={(value) => setFilter(value as Filter)}>
          <SelectTrigger className="min-h-11 w-full sm:w-56" aria-label="Filtrer l’historique">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="tous">Tous les documents</SelectItem>
            <SelectItem value="devis">Devis uniquement</SelectItem>
            <SelectItem value="factures">Factures uniquement</SelectItem>
            <SelectItem value="a_relancer">À relancer</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {historyQuery.isLoading ? (
        <div className="space-y-3" aria-label="Chargement de l’historique">
          {[0, 1, 2].map((item) => <Skeleton key={item} className="h-56 w-full rounded-2xl" />)}
        </div>
      ) : historyQuery.isError ? (
        <div role="alert" className="rounded-2xl border border-destructive/30 bg-card p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-destructive" aria-hidden="true" />
          <h2 className="mt-3 font-semibold">L’historique n’a pas pu être chargé</h2>
          <p className="mt-1 text-sm text-muted-foreground">Vérifiez votre connexion puis réessayez.</p>
          <Button className="mt-4 min-h-11" variant="outline" onClick={() => historyQuery.refetch()}>
            Réessayer
          </Button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-2xl border bg-card px-5 py-12 text-center shadow-[var(--shadow-card)]">
          <History className="mx-auto h-12 w-12 text-muted-foreground/40" aria-hidden="true" />
          <h2 className="mt-4 text-lg font-semibold">
            {items.length === 0 ? "Votre historique commence avec votre premier document" : "Aucun document ne correspond"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
            {items.length === 0
              ? "Créez un devis ou une facture : sa date et son statut apparaîtront ici. Les paiements et relances s’ajouteront ensuite."
              : "Modifiez votre recherche ou choisissez un autre filtre."}
          </p>
          {items.length === 0 && (
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
              <Button asChild className="min-h-11">
                <Link to="/devis/$id" params={{ id: "new" }}><Plus className="mr-1 h-4 w-4" /> Créer un devis</Link>
              </Button>
              <Button asChild variant="outline" className="min-h-11">
                <Link to="/factures/$id" params={{ id: "new" }}><Plus className="mr-1 h-4 w-4" /> Créer une facture</Link>
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => (
            <article key={`${item.type}-${item.id}`} className="overflow-hidden rounded-2xl border bg-card shadow-[var(--shadow-card)]">
              <div className="grid gap-5 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] lg:items-start">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.type === "devis" ? (
                      <FileText className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                    ) : (
                      <Receipt className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                    )}
                    <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                      {item.type === "devis" ? "Devis" : "Facture"}
                    </span>
                    <Badge variant="outline" className={statusClass(item)}>{documentStatusLabel(item)}</Badge>
                    {item.aRelancer && <Badge variant="destructive">À relancer</Badge>}
                  </div>
                  <h2 className="mt-3 break-words text-lg font-bold">{item.numero}</h2>
                  <p className="mt-0.5 break-words text-sm font-medium">{item.client}</p>
                  {item.titre && <p className="mt-1 break-words text-sm text-muted-foreground">{item.titre}</p>}
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Émis le</p>
                    <p className="mt-1 font-medium">{formatDate(item.dateEmission)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">{item.type === "devis" ? "Valide jusqu’au" : "Échéance"}</p>
                    <p className={`mt-1 font-medium ${item.enRetard ? "text-destructive" : ""}`}>{formatDate(item.dateLimite)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Dernière activité</p>
                    <p className="mt-1 font-medium">{formatDate(item.derniereActivite)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total</p>
                    <p className="mt-1 font-semibold tabular-nums">{formatMontant(item.totalTtc, entreprise?.devise ?? "FCFA")}</p>
                  </div>
                  {item.type === "facture" && (
                    <div className="col-span-2 rounded-xl bg-muted/50 p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Wallet className="h-3.5 w-3.5" /> Payé</span>
                        <span className="font-semibold tabular-nums">{formatMontant(item.montantPaye ?? 0, entreprise?.devise ?? "FCFA")}</span>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-3">
                        <span className="text-xs text-muted-foreground">Reste dû</span>
                        <span className="font-semibold tabular-nums">{formatMontant(item.reste ?? 0, entreprise?.devise ?? "FCFA")}</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-2 sm:flex-row lg:flex-col">
                  <Button asChild variant="outline" className="min-h-11 lg:min-w-36">
                    {item.type === "devis" ? (
                      <Link to="/devis/$id" params={{ id: item.id }}>Ouvrir <ArrowRight className="ml-1 h-4 w-4" /></Link>
                    ) : (
                      <Link to="/factures/$id" params={{ id: item.id }}>Ouvrir <ArrowRight className="ml-1 h-4 w-4" /></Link>
                    )}
                  </Button>
                  {item.peutRelancer && (
                    <Button className="min-h-11 lg:min-w-36" onClick={() => openRelanceDialog(item)}>
                      <BellRing className="mr-1 h-4 w-4" /> Noter une relance
                    </Button>
                  )}
                </div>
              </div>

              <details className="border-t">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-medium marker:hidden sm:px-5">
                  <span>Voir l’historique ({item.evenements.length} événement{item.evenements.length > 1 ? "s" : ""})</span>
                  <CalendarDays className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </summary>
                <ol className="space-y-0 border-t px-4 py-2 sm:px-5">
                  {item.evenements.map((event) => (
                    <li key={event.id} className="grid gap-2 border-b py-3 last:border-0 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:items-start">
                      <time dateTime={event.date} className="text-xs text-muted-foreground">{formatDate(event.date)}</time>
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{event.title}</p>
                        {event.detail && <p className="mt-1 whitespace-pre-wrap break-words text-xs text-muted-foreground">{event.detail}</p>}
                      </div>
                      {event.montant !== null && (
                        <p className="text-sm font-semibold tabular-nums">{formatMontant(event.montant, entreprise?.devise ?? "FCFA")}</p>
                      )}
                    </li>
                  ))}
                </ol>
              </details>
            </article>
          ))}
        </div>
      )}

      <Dialog open={!!relanceTarget} onOpenChange={(open) => !open && setRelanceTarget(null)}>
        <DialogContent className="max-w-lg">
          <form onSubmit={(event) => { event.preventDefault(); addRelance.mutate(); }}>
            <DialogHeader>
              <DialogTitle>Enregistrer une relance</DialogTitle>
              <DialogDescription>
                {relanceTarget?.numero} · {relanceTarget?.client}. Notez une relance déjà effectuée : cette action n’envoie aucun message.
              </DialogDescription>
            </DialogHeader>
            <div className="mt-5 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="relance-date">Date de la relance</Label>
                  <Input
                    id="relance-date"
                    type="date"
                    required
                    max={today}
                    value={relanceDate}
                    onChange={(event) => setRelanceDate(event.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="relance-canal">Canal utilisé</Label>
                  <Select value={relanceCanal} onValueChange={(value) => setRelanceCanal(value as RelanceCanal)}>
                    <SelectTrigger id="relance-canal" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(RELANCE_CANAL_LABEL) as RelanceCanal[]).map((canal) => (
                        <SelectItem key={canal} value={canal}>{RELANCE_CANAL_LABEL[canal]}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="relance-note">Note (facultatif)</Label>
                <Textarea
                  id="relance-note"
                  rows={4}
                  maxLength={1000}
                  placeholder="Ex. Le client confirme un paiement la semaine prochaine."
                  value={relanceNote}
                  onChange={(event) => setRelanceNote(event.target.value)}
                />
              </div>
            </div>
            <DialogFooter className="mt-6 gap-2 sm:gap-2">
              <Button type="button" variant="outline" className="min-h-11" onClick={() => setRelanceTarget(null)}>
                Annuler
              </Button>
              <Button type="submit" className="min-h-11" disabled={addRelance.isPending}>
                <BellRing className="mr-1 h-4 w-4" />
                {addRelance.isPending ? "Enregistrement…" : "Enregistrer la relance"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
