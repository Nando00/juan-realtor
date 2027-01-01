import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { areaStructuredData } from "../src/lib/area-seo.ts";
import {
  extractFaqs,
  getAllAreas,
  parseArea,
  postsForArea,
} from "../src/lib/areas.ts";
import { getAllPosts } from "../src/lib/blog.ts";

const frontmatter = `---
title: "A neighborhood"
description: "A short guide."
area: "Spring, TX"
slug: "spring-tx-realtor"
date: "2026-11-29"
coverImage: "/images/IMG_1193.JPEG"
coverImageAlt: "A house"
nearby:
  - Klein
---
`;

test("Spring guide has the required frontmatter, FAQs, and schema", async () => {
  const areas = await getAllAreas();
  const area = areas.find((item) => item.slug === "spring-tx-realtor");
  assert.ok(area);
  assert.equal(area.area, "Spring, TX");
  assert.ok(area.description.length <= 160);
  assert.equal(area.coverImage, "/images/covers/spring-tx-realtor.jpg");
  assert.equal(area.faqs.length, 5);
  assert.match(area.html, /<h2>Why people move to Spring<\/h2>/);
  assert.equal(new Set(areas.map((item) => item.slug)).size, areas.length);

  const raw = await readFile("content/areas/spring-tx-realtor.md", "utf8");
  const body = raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "").trim();
  const words = body.split(/\s+/).filter(Boolean);
  assert.ok(words.length >= 900 && words.length <= 1300, `${words.length} words`);
  assert.doesNotMatch(body, /\$\s?\d/);
  assert.doesNotMatch(
    body,
    /\d{2,5}\s+\w+\s+(Street|St\.|Avenue|Ave\.|Drive|Dr\.|Lane|Ln\.|Boulevard|Blvd\.)\b/,
  );

  const data = areaStructuredData(area);
  const json = JSON.stringify(data);
  assert.match(json, /RealEstateAgent/);
  assert.match(json, /LocalBusiness/);
  assert.match(json, /"legalName":"Lanza Enterprises LLC"/);
  assert.match(json, /FAQPage/);
  assert.match(json, /areaServed/);
  assert.doesNotMatch(json, /streetAddress/);
  assert.equal(data["@graph"][1].mainEntity.length, 5);
});

test("related journal links skip other neighborhoods when the area is new", async () => {
  const related = postsForArea("Spring, TX", await getAllPosts());
  assert.equal(related.length, 3);
  assert.ok(related.every((post) => !/heights/i.test(post.title)));
});

test("invalid area frontmatter fails with an actionable error", () => {
  assert.throws(
    () =>
      parseArea(
        frontmatter.replace("A short guide.", "x".repeat(161)) + "Body",
        "bad.md",
      ),
    /160 characters/,
  );
  assert.throws(
    () =>
      parseArea(
        frontmatter.replace("/images/IMG_1193.JPEG", "/images/IMG_1197.JPEG") +
          "Body",
        "bad.md",
      ),
    /coverImage/,
  );
  assert.throws(
    () => parseArea(frontmatter.replace("2026-11-29", "2026-02-30") + "Body", "bad.md"),
    /YYYY-MM-DD/,
  );
  assert.throws(() => parseArea(frontmatter + "", "bad.md"), /body is empty/);
});

test("FAQ answers are read from the FAQ section only", () => {
  const faqs = extractFaqs(`## Intro

### Not a question

## Frequently asked questions

### Is this a real question?

Yes. It is the answer.

### Second?

Another answer.
`);
  assert.deepEqual(
    faqs.map((faq) => faq.question),
    ["Is this a real question?", "Second?"],
  );
  assert.equal(faqs[0].answer, "Yes. It is the answer.");
});
