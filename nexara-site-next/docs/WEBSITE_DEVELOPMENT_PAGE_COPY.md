# Website development page: draft copy (Neo + Trust)

Status: SUPERSEDED by the built page (shared/WebsiteDevelopment.tsx, COPY.websites in copy.ts, lib/websites.ts). Kept for reference.
Rules followed: no em dashes, no invented specifics, plain "is/has", Trust in British spelling.

## Placement decision needed (before building)

Per `data.ts`, websites sit with **Marketing / Digital Solutions** and software with **Labs**. This page spans both
(Starter, E-commerce, Dynamic = websites; Portals, ERP = Labs). Options:

1. **Labs subpage** `/labs/website-development` (real route, SubNav tab, existing machinery). Page names Digital Solutions as the team for sites.
2. **New top-level page** added to `NAV`. More work, more visible.
3. **Marketing anchor** (`#websites`). No own URL, weaker for search.

Recommendation: option 1. Reuses routes and SEO plumbing. Add the slug to `DATA.sections.labs.subpages`, and update the FAQ line
"Websites and digital presence sit with our Marketing team" so the two do not contradict.

## SEO

- Title (under 60): `Website Development Company in Vizag | Nexara`
- Description, Neo: `Websites, e-commerce and portals built in Vizag. Starter sites go live in 2 weeks. WhatsApp us and get a written estimate: +91 92575 35757.`
- Description, Trust: `Website, e-commerce and portal development in Visakhapatnam. Starter sites in 2 weeks, larger builds in 3 to 6 weeks. Enquire on +91 92575 35757.`
- Schema: `Service` per pack + `FAQPage` + `BreadcrumbList`. No `Offer` / `PriceSpecification` (no published prices).

## 1. Hero

**Neo**
- Kicker: Website development
- H1: Websites that go live in weeks, not quarters.
- Body: Starter sites are live in 2 weeks. Bigger builds take 3 to 6 weeks, depending on what is in them. Built in Vizag, for businesses that sell, book and get found.
- CTA primary: WhatsApp us
- CTA secondary: Send an email

**Trust**
- Kicker: Website development
- H1: Business websites, delivered on a stated timeline.
- Body: Starter websites are delivered in 2 weeks. E-commerce and dynamic websites take 3 to 6 weeks, depending on scope. Delivered from Visakhapatnam by a named owner against a written scope.
- CTA primary: Enquire on WhatsApp
- CTA secondary: Email the team

## 2. Packs

Intro, Neo: Pick the pack closest to what you need. We adjust it after a short chat.
Intro, Trust: Select the pack closest to your requirement. Scope is refined after an initial conversation.

| Pack | Neo | Trust | Timeline |
|---|---|---|---|
| Starter | A clean, fast business website. 5 to 10 pages, works on phones, WhatsApp and enquiry built in. | A professional business website of 5 to 10 pages, mobile-ready, with WhatsApp and enquiry channels. | 2 weeks |
| E-commerce | Sell online. Catalogue, cart, checkout and an admin to run orders. | An online store with catalogue, cart, checkout and an administration area for order management. | 3 to 6 weeks, depending on scope |
| Dynamic website | A site you control. Login and modules you can manage without calling us. | A website with login and managed modules, controlled by your team without developer involvement. | 3 to 6 weeks, depending on scope and number of pages |
| Internal portals | One place for your team: logins, roles, dashboards, workflows. | Staff portals with authentication, roles, dashboards and workflow support. | Scoped after a call |
| ERP systems | Software built around how your business actually runs. | Operational software modelled on your departments and processes. | Scoped after a call |

Footnote, Neo: Most services go live within weeks to a month. Larger scopes run longer and we say so up front.
Footnote, Trust: Most engagements go live within weeks to a month. Larger scopes take longer, and this is stated before work begins.

> Open item: "weeks to a month maximum" conflicts with "3 to 6 weeks". The footnote above says "most" and admits larger scopes run longer. Owner to confirm.

## 3. What decides the price

**Neo**
- H2: How we price it.
- Body: There is no single price, because no two businesses need the same site. These things move it:
- List: Number of pages or modules. Custom design or a ready layout. Logins, roles and admin control. Payments and integrations. Who writes the content and brings the images. Support after launch.
- Close: Tell us what you need and we reply with a written estimate.

**Trust**
- H2: How engagements are priced.
- Body: Pricing is tailored to each engagement. The principal factors are:
- List: Number of pages or modules. Custom design versus a standard layout. Authentication, roles and administrative control. Payment and third-party integrations. Responsibility for content and imagery. Post-launch support.
- Close: A written estimate follows an initial conversation.

## 4. How it runs

**Neo** (3 steps, matching the site's existing method)
1. We frame the problem. What the site must do for you.
2. We agree the scope in writing. Pages, features, timeline.
3. We build, review it with you, then launch.

**Trust**
1. Problem framing. The business outcome the website must support.
2. Written scope. Pages, features and timeline agreed before development.
3. Build, review with the client, then production launch.

Quality line, Neo: Tested before every launch. You see it before it goes live.
Quality line, Trust: Tested before every launch and reviewed with the client before release.

> Deliberately not "quality is assured": a guarantee reads as a legal promise and cannot be evidenced. Swap if the owner can back a stronger claim.

## 5. Proof (links to client profiles)

Each card links to the live site and to the Proof page (`@customers`), where the client profile sits. Data comes from `DATA.work.live`, shown with `ClientCard`, so no wording is duplicated.

| Pack | Client | Why it fits | Source line (already in `data.ts`) |
|---|---|---|---|
| Starter | Sai Nirmaan Architects | First client. Portfolio site with enquiry path. | "We built their portfolio website and run their digital marketing." |
| E-commerce | Sri Engineering Works | First e-commerce build. Catalogue, inventory, estimator, survey flow. | "We built their e-commerce and product site, inventory tracking, an AC model directory, a Cooling Estimator and a free site survey request flow." |
| Dynamic website | Rise Medical Hub | Appointment pathways and a medical journal. | "We built their website, appointment pathways and medical journal, and run their digital marketing." |
| Portals | IARSA Skating Academy | Live Happy Forms registration, attendee lists, organiser admin. | Academy & Sports apps entry |
| ERP | none | No live ERP client. | Do not show a proof card. |

Heading, Neo: Built, live, clickable.
Heading, Trust: Delivery proof.
Link text, Neo: See all client work. Link text, Trust: View all delivery proof.

Notes: no results or numbers are shown beyond what is already in `data.ts`. HappyGrow is demo data and is not offered as ERP proof.
Open item: confirm Proof has a per-client deep link. The Proof page uses a default selected case, so the card may land on the page rather than that client's case.

## 6. FAQ (shared facts, two voices)

| Q | Neo | Trust |
|---|---|---|
| How long does a website take? | Starter is 2 weeks. E-commerce and dynamic sites are 3 to 6 weeks, depending on scope and pages. | Starter websites take 2 weeks. E-commerce and dynamic websites take 3 to 6 weeks, depending on scope and page count. |
| How much does it cost? | It depends on what is in it, so we quote per project. Message us on WhatsApp or email and we send a written estimate. | Cost depends on scope and is quoted per engagement. Contact us by WhatsApp or email for a written estimate. |
| What is in the Starter pack? | A 5 to 10 page business website, mobile-ready, with WhatsApp and enquiry built in. | A business website of 5 to 10 pages, mobile-ready, with WhatsApp and enquiry channels. |
| Starter, Dynamic or E-commerce: which one? | Starter if you need to be found. Dynamic if you want to manage content and logins. E-commerce if you sell products online. | Starter for an online presence. Dynamic for managed content and user login. E-commerce for selling products online. |
| Do you build portals and ERP? | Yes. Those are scoped after a call because they depend on your process. | Yes. These are scoped after a call because they depend on the client's process. |
| Do you work outside Vizag? | [CONFIRM] | [CONFIRM] |
| What do you need from us to start? | A short chat about what the site must do, plus your content and images, or tell us you want help with them. | An initial conversation on requirements, and your content and imagery, or an agreement that we provide them. |

## 7. Closing CTA

**Neo**: H2 `Got a site in mind?` Body `Tell us what you need on WhatsApp or by email. We reply with a written estimate.` Buttons: WhatsApp +91 92575 35757, Email [CONFIRM ADDRESS].
**Trust**: H2 `Discuss your website.` Body `Share your requirements by WhatsApp or email. A written estimate follows.` Buttons: WhatsApp +91 92575 35757, Email [CONFIRM ADDRESS].

## Open items for the owner

1. Placement: Labs subpage (recommended), top-level page, or Marketing anchor.
2. Email address to show.
3. "Weeks to a month maximum" versus "3 to 6 weeks".
4. Outside-Vizag answer for the FAQ.
5. Whether to state a WhatsApp reply time (none stated above).
6. Confirm the E-commerce and Dynamic timelines apply to all scopes in the pack.
