import { notFound } from "next/navigation";
import { LeadForm } from "@/components/lead-form";
import { Icon } from "@/components/icons";
import {
  getAllAreas,
  getAreaBySlug,
  postsForArea,
} from "@/lib/areas";
import { areaMetadata, areaStructuredData } from "@/lib/area-seo";
import { formatPostDate, getAllPosts } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getAllAreas()).map((area) => ({ slug: area.slug }));
}

export async function generateMetadata({ params }: Props) {
  const area = await getAreaBySlug((await params).slug);
  if (!area) notFound();
  return areaMetadata(area);
}

export default async function AreaPage({ params }: Props) {
  const area = await getAreaBySlug((await params).slug);
  if (!area) notFound();
  const areas = await getAllAreas();
  const related = postsForArea(area.area, await getAllPosts());

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(areaStructuredData(area)).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />
      <header className="blog-article-intro container">
        <nav className="blog-breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <a href="/areas">Neighborhoods</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{area.area}</span>
        </nav>
        <p className="eyebrow red">
          <span className="mini-line" />
          {area.area.toUpperCase()}
        </p>
        <h1>{area.title}</h1>
        <p className="blog-article-description">{area.description}</p>
        <div className="blog-byline">
          <span>Juan Lanza, Lanza Realty Group</span>
          <time dateTime={area.date}>{formatPostDate(area.date)}</time>
        </div>
        <figure className="blog-cover">
          <img
            src={area.coverImage}
            alt={area.coverImageAlt}
            fetchPriority="high"
          />
          <figcaption>Illustrative home photography.</figcaption>
        </figure>
      </header>
      <div className="blog-article-layout container">
        <div className="blog-article-content">
          <a className="section-link" href="/areas">
            <Icon name="arrow" size={16} className="arrow-back" />
            All neighborhoods
          </a>
          <article
            className="blog-prose"
            aria-label={area.title}
            dangerouslySetInnerHTML={{ __html: area.html }}
          />
          {related.length > 0 && (
            <section className="area-related" aria-labelledby="related-journal">
              <h2 id="related-journal">From the journal</h2>
              <ul>
                {related.map((post) => (
                  <li key={post.slug}>
                    <a href={`/blog/${post.slug}`}>{post.title}</a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {area.nearby.length > 0 && (
            <section className="area-related" aria-labelledby="nearby-areas">
              <h2 id="nearby-areas">Nearby</h2>
              <ul className="area-nearby">
                {area.nearby.map((name) => {
                  const match = areas.find(
                    (item) =>
                      item.slug === name ||
                      item.area.toLowerCase() === name.toLowerCase(),
                  );
                  return (
                    <li key={name}>
                      {match ? (
                        <a href={`/areas/${match.slug}`}>{match.area}</a>
                      ) : (
                        name
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
          <section className="article-lead" aria-labelledby="area-lead-title">
            <h2 id="area-lead-title">Tell us about your move.</h2>
            <LeadForm />
          </section>
        </div>
        <aside className="blog-sidebar" aria-label="Contact Lanza Realty Group">
          <p className="eyebrow red">JUAN LANZA</p>
          <h2>
            Houston, and the
            <br />
            <em>places around it.</em>
          </h2>
          <p>
            Tell Juan whether you are buying, selling, or still deciding. He
            will follow up about {area.area}.
          </p>
          <LeadForm heading="Send a note." compact />
        </aside>
      </div>
    </>
  );
}
