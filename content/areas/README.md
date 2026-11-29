# Area guides

Add one Markdown file to this folder and rebuild to publish a neighborhood page. `README.md` is not a page. The first guide is Spring, Texas, at `/areas/spring-tx-realtor`.

```yaml
---
title: "Spring, TX Realtor | Buying & Selling Homes in Spring"
description: "A short summary of 160 characters or fewer for search results."
area: "Spring, TX"
slug: "spring-tx-realtor"
date: "2026-11-29"
coverImage: "/images/IMG_1193.JPEG"
coverImageAlt: "Describe the actual photograph"
nearby:
  - The Woodlands
  - Klein
---
```

`title`, `description`, `area`, `slug`, `date`, `coverImage`, `coverImageAlt`, and `nearby` are required. Keep `description` to 160 characters or fewer. Slugs must be unique lowercase words separated by hyphens. Dates must be valid `YYYY-MM-DD` values. `coverImage` must be one of the local photographs `/images/IMG_1184.JPEG` through `/images/IMG_1196.JPEG`, and `coverImageAlt` must describe that photograph. Those photos are illustrative. They are not verified listings or pictures of the named area.

`nearby` is a list of neighboring place names. A name becomes a link when another guide uses that name as its `area` or `slug`.

Use `##` for sections. End the page with `## Frequently asked questions` and one `###` question per answer. Those questions become FAQPage structured data. The page also publishes RealEstateAgent and LocalBusiness structured data with `areaServed` set from the `area` field. Do not put a street address in the article, the alt text, or the frontmatter.

Each guide is rendered at `/areas/<slug>`. The index is `/areas`. Both are included in the sitemap. The page shows the lead form, links to related journal articles, and the shared contact section.
