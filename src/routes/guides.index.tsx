import { createFileRoute, Link } from "@tanstack/react-router";
import { LegalPage, publicHead } from "@/components/legal-page";
import { GUIDES } from "@/lib/guides";

export const Route = createFileRoute("/guides/")({
  head: publicHead("/guides", "Guides pratiques", "Guides gratuits pour faire ses devis, suivre ses factures impayées et sa trésorerie en FCFA."),
  component: () => (
    <LegalPage title="Guides pratiques">
      <p>Des conseils simples pour gérer devis, factures et trésorerie au quotidien.</p>
      <ul className="!list-none !pl-0 space-y-4">
        {GUIDES.map((g) => (
          <li key={g.slug} className="rounded-lg border bg-card p-4">
            <Link to="/guides/$slug" params={{ slug: g.slug }} className="inline-flex min-h-11 items-center text-lg font-semibold">{g.title}</Link>
            <p className="mt-1 text-sm text-muted-foreground">{g.description}</p>
          </li>
        ))}
      </ul>
    </LegalPage>
  ),
});
