import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";
import { findGuide, GUIDES } from "@/lib/guides";

export const Route = createFileRoute("/guides/$slug")({
  loader: ({ params }) => {
    const guide = findGuide(params.slug);
    if (!guide) throw notFound();
    return guide;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [
      { title: "Guide introuvable — JOKTALY" },
      { name: "description", content: "Retrouvez les guides pratiques JOKTALY sur les devis, les factures et la trésorerie en FCFA." },
      { property: "og:title", content: "Guide introuvable — JOKTALY" },
      { property: "og:description", content: "Consultez les guides pratiques JOKTALY." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ] };
    const url = `https://www.joktaly.com/guides/${loaderData.slug}`;
    return {
      meta: [
        { title: `${loaderData.title} — JOKTALY` },
        { name: "description", content: loaderData.description },
        { property: "og:title", content: loaderData.title },
        { property: "og:description", content: loaderData.description },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
      links: [
        { rel: "canonical", href: url },
        { rel: "alternate", hrefLang: "fr", href: url },
      ],
      scripts: [{
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Article",
              headline: loaderData.title,
              description: loaderData.description,
              inLanguage: "fr",
              mainEntityOfPage: url,
              author: { "@type": "Organization", name: "JOKTALY", url: "https://www.joktaly.com" },
              publisher: { "@type": "Organization", name: "JOKTALY", url: "https://www.joktaly.com" },
              articleBody: loaderData.sections.map((section) => [section.heading, ...section.paragraphs].join("\n")).join("\n\n"),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "JOKTALY", item: "https://www.joktaly.com/" },
                { "@type": "ListItem", position: 2, name: "Guides pratiques", item: "https://www.joktaly.com/guides" },
                { "@type": "ListItem", position: 3, name: loaderData.title, item: url },
              ],
            },
          ],
        }),
      }],
    };
  },
  component: GuidePage,
  notFoundComponent: () => (
    <LegalPage title="Guide introuvable"><p><Link to="/guides">Voir tous les guides</Link></p></LegalPage>
  ),
  errorComponent: () => (
    <LegalPage title="Erreur"><p><Link to="/guides">Voir tous les guides</Link></p></LegalPage>
  ),
});

function GuidePage() {
  const guide = Route.useLoaderData();
  const others = GUIDES.filter((g) => g.slug !== guide.slug);
  return (
    <LegalPage title={guide.title}>
      <nav aria-label="Fil d’Ariane" className="flex flex-wrap items-center gap-2 text-sm">
        <Link to="/" className="inline-flex min-h-11 items-center">Accueil</Link>
        <span aria-hidden="true">/</span>
        <Link to="/guides" className="inline-flex min-h-11 items-center">Guides pratiques</Link>
      </nav>
      <p className="text-muted-foreground">{guide.description}</p>
      {guide.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          {s.paragraphs.map((p) => <p key={p} className="mt-3">{p}</p>)}
        </section>
      ))}
      <p><Link to="/register" search={{ plan: undefined, cycle: undefined }}>Essayer JOKTALY gratuitement</Link></p>
      <h2>Autres guides</h2>
      <ul>{others.map((g) => <li key={g.slug}><Link to="/guides/$slug" params={{ slug: g.slug }}>{g.title}</Link></li>)}</ul>
    </LegalPage>
  );
}
