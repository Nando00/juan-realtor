import { Icon } from "@/components/icons";

export default function AreaNotFound() {
  return (
    <section className="blog-intro blog-not-found container">
      <p className="eyebrow red">NEIGHBORHOODS</p>
      <h1>
        This area
        <br />
        <em>isn’t on the map yet.</em>
      </h1>
      <p>
        The guide may have moved. You can browse the neighborhoods that are
        ready, or tell Juan where you want to look.
      </p>
      <a href="/areas" className="button button-black">
        All neighborhoods <Icon name="arrow-up" size={17} />
      </a>
    </section>
  );
}
