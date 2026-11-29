# Lanza Realty Group

A Houston-based real estate website and journal built with Next.js App Router, React, and TypeScript. Warm ivory, red, and charcoal styling, responsive layouts, and locally served photography.

## Run locally

```sh
npm install
npm run dev
```

Open http://localhost:3000. To validate a production build, run `npm run build`; then run `npm start` to serve it.

## Features

- A Markdown-powered blog at `/blog`, with article pages, automatic pagination, reading times, social metadata, and a sitemap. See [the authoring guide](content/blog/README.md) to add posts.
- Markdown neighborhood guides at `/areas`, starting with Spring, Texas. See [the area guide](content/areas/README.md).
- Shared home/blog navigation, footer, and contact sections using the existing Lanza design tokens.
- A photo collection accessible from the hero, using all 13 supplied photographs.
- A streamlined page without property listings, fictional prices, search, sale/rental controls, or saved homes.
- Houston Heights, Montrose, Memorial, and Oak Forest neighborhood notes on the homepage, plus full area guides under `/areas`.
- Houston-focused introduction, agent information, and process sections.
- Mobile navigation and keyboard-accessible dialogs.
- A lead form in the contact section, the contact dialog, blog articles, and neighborhood pages. Phone and email stay available as direct links. Submissions go to `POST /api/lead`.
- A LeadConnector chat and SMS opt-in widget loaded once through the root layout using Next.js Script.
- Directly accessible Privacy Policy (`/privacy-policy`) and Terms & Conditions (`/terms-and-conditions`) with SMS privacy and messaging terms.
- Responsive styling and reduced-motion support.

## Content and production setup

This is a Houston-based website concept. The site is branded for Lanza Realty Group. Supplied photographs are illustrative and have not been verified as depicting the named neighborhoods. The photo collection does not represent available inventory.

All 13 supplied JPEG photographs (`IMG_1184.JPEG` through `IMG_1196.JPEG`) are copied from the parent directory into `public/images` and used in the photo collection. Their original files remain unchanged in the parent directory. The website serves the copies locally from `/images/`.

Business contact: **juan@lanzacorporation.com** · **(832) 379-0358**. The lead form, the phone and email links, and the LeadConnector widget are the ways a visitor can reach the team. Do not publish a street address in page content, hidden markup, metadata, structured data, or static assets.

Confirm permission to use the supplied imagery. Add the actual agent name, licensing and brokerage details, required disclosures, and contact information. Have `src/lib/legal.ts` reviewed and completed for the actual business, jurisdiction, hosting provider, messaging provider, and other integrations before launch. Policies describe the present implementation, not legal compliance with all jurisdictions.

Google Fonts load from an external provider; photographs are served by the website host. The site also loads the third-party LeadConnector widget, which handles chat and SMS consent submissions. Widget storage and submission handling are managed by LeadConnector. Visitors to an earlier version can clear any old site data through their browser settings.

## LeadConnector chat widget

The root layout embeds the supplied widget with these attributes:

- Script: https://widgets.leadconnectorhq.com/loader.js
- Resources: https://widgets.leadconnectorhq.com/chat-widget/loader.js
- Widget ID: `6ad594834e3a6a8f9590529e`
- Source: `WEB_USER`
- Loading strategy: `afterInteractive`

The previous custom SMS form and webhook endpoint have been removed. The website lead form and the LeadConnector widget are the inquiry forms on the site. Calling or emailing does not, by itself, collect SMS marketing consent. The lead form collects consent only when the visitor checks the consent box.

Widget appearance, fields, consent wording, policy links, allowed domains, messaging delivery, and STOP/HELP handling are managed in the LeadConnector account. The supplied setup screenshot shows an age-gated setting enabled; this integration preserves the supplied configuration. Confirm the widget settings match the business’s intended program. Installing the script does not verify SMS delivery or campaign approval.

## Website lead form

The homepage contact section, the contact dialog, each blog article, and each neighborhood page share one lead form. Visitors enter their name, email, phone, whether they are buying, selling, or both, and a timeline. They also confirm consent. The form sends the page URL and includes a hidden honeypot field. The honeypot is discarded with a normal success response and is not forwarded. The submit button stays disabled until every field and the consent box are complete.

`POST /api/lead` checks the fields, then delivers the lead in parallel to every destination that has credentials. A destination counts only when its required variables are set.

| Destination | Required variables | What is sent |
| --- | --- | --- |
| Lofty | `LOFTY_API_KEY` | `POST https://api.lofty.com/v1.0/leads` with `Authorization: token …`, `X-Error-Status: true`, first and last name, email, phone, source `Website - lanzacorporation.com`, lead type ids, tags `website-lead` and the timeline, and a note in Lofty’s `content` field with the timeline and page URL. The response is read as text because `leadId` can be a 64-bit number. |
| HighLevel | `HIGHLEVEL_PRIVATE_TOKEN` and `HIGHLEVEL_LOCATION_ID` | `POST https://services.leadconnectorhq.com/contacts/upsert` with `Authorization: Bearer …` and `Version: v3`. The current [upsert contact](https://marketplace.gohighlevel.com/docs/ghl/contacts/upsert-contact/) and [add tags](https://marketplace.gohighlevel.com/docs/ghl/contacts/add-tags/) docs require `v3`. The upsert body is location, name, email, phone, and source. Tags are added afterward at `/contacts/{contactId}/tags` and are not sent on the upsert. |
| Resend | `RESEND_API_KEY` | `POST https://api.resend.com/emails`. `LEAD_NOTIFY_FROM` defaults to `Lanza Realty Group Leads <onboarding@resend.dev>`. `LEAD_NOTIFY_TO` defaults to `realtorjuanlanza@gmail.com`. The message is a text and HTML summary of every field. The default Resend onboarding address can only deliver to the address on the Resend account until a domain is verified. |

Copy `.env.example` to `.env.local` and fill in the keys you have. Leave a variable blank to skip that destination. If none is configured, or every configured destination fails, the server logs the failure and returns 503. The visitor sees: “Something went wrong. Please call or text (832) 379-0358.” Errors from Lofty, HighLevel, or Resend are not shown on the page.

## Commands

```sh
npm run dev        # Development server
npm run typecheck  # TypeScript check
npm run test:blog  # Blog frontmatter and pagination checks
npm run test:areas # Neighborhood guide checks
npm run test:lead  # Lead validation and delivery checks
npm run build      # Production compilation and route generation
npm start          # Serve production build
```
