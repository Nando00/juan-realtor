import type { Metadata } from "next";
import type { AreaPage } from "./areas";
import { LEGAL_NAME, SITE_NAME, SITE_URL } from "./blog-seo";

export function areaIndexMetadata(): Metadata {
  const title = `Neighborhoods | ${SITE_NAME}`;
  const description =
    "Neighborhood guides for buying and selling around Houston with Juan Lanza and Lanza Realty Group.";
  const url = `${SITE_URL}/areas`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
    },
    twitter: { card: "summary", title, description },
  };
}

export function areaMetadata(area: AreaPage): Metadata {
  const url = `${SITE_URL}/areas/${area.slug}`;
  const images = [
    {
      url: new URL(area.coverImage, SITE_URL).href,
      alt: area.coverImageAlt,
    },
  ];
  return {
    title: area.title,
    description: area.description,
    alternates: { canonical: url },
    openGraph: {
      title: area.title,
      description: area.description,
      url,
      siteName: SITE_NAME,
      type: "article",
      locale: "en_US",
      publishedTime: area.date,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: area.title,
      description: area.description,
      images,
    },
  };
}

export function areaStructuredData(area: AreaPage) {
  const pageUrl = `${SITE_URL}/areas/${area.slug}`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": ["RealEstateAgent", "LocalBusiness"],
      name: SITE_NAME,
      legalName: LEGAL_NAME,
      url: SITE_URL,
      telephone: "+1-832-379-0358",
      email: "juan@lanzacorporation.com",
      image: new URL(area.coverImage, SITE_URL).href,
      areaServed: {
        "@type": "Place",
        name: area.area,
      },
      employee: {
        "@type": "Person",
        name: "Juan Lanza",
      },
      mainEntityOfPage: pageUrl,
    },
  ];
  if (area.faqs.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: area.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }
  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
