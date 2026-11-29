import { Icon } from "@/components/icons";
import { getAllAreas } from "@/lib/areas";
import { formatPostDate } from "@/lib/blog";
import { areaIndexMetadata } from "@/lib/area-seo";

export const metadata = areaIndexMetadata();

export default async function AreasPage() {
  const areas = await getAllAreas();
  return (
    <>
      <header className="blog-intro container">
        <nav className="blog-breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Neighborhoods</span>
        </nav>
        <div className="blog-intro-grid">
          <div>
            <p className="eyebrow">
              <span className="mini-line" />
              AROUND HOUSTON
            </p>
            <h1>
              Neighborhoods.
              <br />
              <em>A closer look.</em>
            </h1>
          </div>
          <div className="blog-intro-copy">
            <p>
              Juan Lanza and Lanza Realty Group help people buy and sell in
              Houston and the surrounding areas. These guides are a plain
              starting point for the places you are considering.
            </p>
            <a className="section-link" href="/#contact">
              Tell us where you are looking <Icon name="arrow-up" size={17} />
            </a>
          </div>
        </div>
      </header>
      <section className="blog-journal" aria-labelledby="areas-title">
        <div className="container">
          <div className="blog-section-heading">
            <h2 id="areas-title">
              Area guides <span>{String(areas.length).padStart(2, "0")}</span>
            </h2>
            <p>LOCAL NOTES</p>
          </div>
          {areas.length ? (
            areas.map((area) => (
              <article key={area.slug} className="area-card">
                <a href={`/areas/${area.slug}`}>
                  <img src={area.coverImage} alt="" />
                  <div>
                    <p className="blog-category">{area.area}</p>
                    <h3>{area.title}</h3>
                    <p>{area.description}</p>
                    <time dateTime={area.date}>{formatPostDate(area.date)}</time>
                  </div>
                </a>
              </article>
            ))
          ) : (
            <p>Guides are on the way.</p>
          )}
        </div>
      </section>
    </>
  );
}
