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
    if (!loaderData) return { meta: [{ title: "Guide — JOKTALY" }, { name: "robots", content: "noindex" }] };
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
      links: [{ rel: "canonical", href: url }],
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
