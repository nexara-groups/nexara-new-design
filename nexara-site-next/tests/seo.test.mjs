import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const moduleOf = source => import('data:text/javascript;base64,' + Buffer.from(ts.transpileModule(source, {compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText).toString('base64'));
const { DATA, GOOGLE_ENTITY_URL, GOOGLE_KGMID, INSTAGRAM_URL, OFFICE_ADDRESS } = await moduleOf(fs.readFileSync(new URL('../src/lib/data.ts', import.meta.url), 'utf8'));
const source = fs.readFileSync(new URL('../src/lib/seo.ts', import.meta.url), 'utf8').replace("import { DATA, GOOGLE_ENTITY_URL, GOOGLE_KGMID } from './data';", 'const DATA = ' + JSON.stringify(DATA) + '; const GOOGLE_ENTITY_URL = ' + JSON.stringify(GOOGLE_ENTITY_URL) + '; const GOOGLE_KGMID = ' + JSON.stringify(GOOGLE_KGMID) + ';').replace(/import \{ BLOG_POSTS[^\n]*\n/, "const BLOG_POSTS = [], BLOG_DESCRIPTION = '';\n");
const { getSeo, getRoutes, getStructuredData, getBlogPostStructuredData, getBlogIndexStructuredData, pageUrl, LOCAL_FAQS } = await moduleOf(source);
test('all existing detail pages and intake links have valid metadata', () => {
 const routes = getRoutes(); assert.equal(routes.length, 54); // +8 labs products × 2 themes; academy-sports merged into forms; +1 website-development × 2 themes
 for (const route of routes) { const seo=getSeo(route); assert.equal(seo.valid,true,route.path); assert.ok(seo.title.includes('Nexara')); assert.ok(seo.description.length>80); }
 for(const theme of ['trust','neo']) assert.equal(routes.some(r=>r.path===theme+'/academy/internships'), false);
 for(const theme of ['trust','neo']) for (const slug of ['voice','agency','grow','forms','lms','hr','billing','workflows']) {
   assert.ok(routes.some(r=>r.path===`${theme}/labs/${slug}`), `${theme}/labs/${slug}`);
 }
});
test('website development is a Labs route in both themes, canonical to Neo, with its own title and FAQ', () => {
 for (const theme of ['neo','trust']) assert.ok(getRoutes().some(r=>r.path===`${theme}/labs/website-development`), theme);
 const neo = getSeo({theme:'neo',page:'labs',detail:'website-development'});
 assert.equal(neo.valid, true);
 assert.equal(neo.title, 'Website Development Company in Vizag | Nexara');
 assert.equal(getSeo({theme:'trust',page:'labs',detail:'website-development'}).canonical, neo.canonical);
 assert.notEqual(neo.title, getSeo({theme:'neo',page:'labs',detail:'ecommerce'}).title, 'ecommerce page must not compete on the same title');
 assert.ok(LOCAL_FAQS['labs/website-development'].length >= 4);
 assert.ok(!/—/.test(JSON.stringify(LOCAL_FAQS['labs/website-development'])), 'em dash in website-development FAQ');
});
test('Trust duplicates consolidate to Neo and contact intents consolidate to contact', () => {
 assert.equal(getSeo({theme:'trust',page:'academy',detail:null}).canonical,'https://nexaragroups.com/neo/academy');
 assert.equal(getSeo({theme:'trust',page:'contact',detail:'academy'}).canonical,'https://nexaragroups.com/neo/contact');
 assert.equal(getSeo({theme:'neo',page:'home',detail:null}).canonical,'https://nexaragroups.com');
 assert.equal(new Set(getRoutes().map(r=>getSeo(r).canonical)).size,23);
 for (const route of getRoutes()) {
   const canonical = getSeo(route).canonical;
   assert.equal(canonical, pageUrl(new URL(canonical).pathname), canonical);
   assert.equal(canonical.endsWith('/'), false, canonical);
 }
});
test('invalid service and detail routes cannot be indexed', () => {
 for(const route of [{theme:'trust',page:'made-up',detail:null},{theme:'neo',page:'academy',detail:'made-up'}]) assert.equal(getSeo(route).valid,false);
});
test('local business schema has the exact supplied phone and address', () => {
 const graph=getStructuredData({theme:'trust',page:'contact',detail:null})['@graph'];
 const org=graph.find(x=>x['@type']?.includes('LocalBusiness'));
 assert.equal(org.telephone,'+919257535757'); assert.equal(org.address.postalCode,'530017');
 assert.equal(org.address.streetAddress,DATA.contact.address.street);
 assert.equal(`${org.address.streetAddress}, ${org.address.addressLocality}, ${org.address.addressRegion} ${org.address.postalCode}`, OFFICE_ADDRESS);
 assert.equal(org.url, 'https://nexaragroups.com');
 assert.equal(org.hasMap, GOOGLE_ENTITY_URL);
 assert.ok(org.sameAs.includes(INSTAGRAM_URL));
 assert.ok(org.sameAs.includes(GOOGLE_ENTITY_URL));
 assert.equal(org.sameAs.some(href => href.includes('nexaraprivatelimited')), false);
 assert.ok(org.identifier.some(item => item.propertyID === 'kgmid' && item.value === GOOGLE_KGMID));
});

test('pages with FAQs emit FAQPage JSON-LD instead of a visible SEO dump', () => {
 const home=getStructuredData({theme:'neo',page:'home',detail:null})['@graph'];
 const faq=home.find(x=>x['@type']==='FAQPage');
 assert.ok(faq); assert.ok(faq.mainEntity.length>=3);
 assert.equal(faq.mainEntity[0]['@type'],'Question');
 const academy=getStructuredData({theme:'neo',page:'academy',detail:null})['@graph'];
 assert.ok(academy.find(x=>x['@type']==='FAQPage'), 'division FAQs are in schema');
});

test('site chrome does not mount the old LocalContext SEO band', () => {
 const neo=fs.readFileSync(new URL('../src/components/NeoSiteClient.tsx', import.meta.url),'utf8');
 const trust=fs.readFileSync(new URL('../src/components/TrustSiteClient.tsx', import.meta.url),'utf8');
 assert.equal(neo.includes('LocalContext'), false);
 assert.equal(trust.includes('LocalContext'), false);
 assert.equal(fs.existsSync(new URL('../src/components/LocalContext.tsx', import.meta.url)), false);
});

test('marketing is one page: service lines are anchors, old detail URLs are not routed, FAQ schema follows the visible voice', () => {
 const routes=getRoutes();
 for(const theme of ['neo','trust']) for(const line of ['presence','visibility','performance']) {
  assert.equal(routes.some(r=>r.theme===theme&&r.page==='marketing'&&r.detail===line),false,theme+'/'+line);
  assert.equal(getSeo({theme,page:'marketing',detail:line}).valid,false);
 }
 const config=fs.readFileSync(new URL('../next.config.mjs', import.meta.url),'utf8');
 for(const line of ['presence','visibility','performance']) assert.ok(config.includes(`['${line}', '${line}']`), 'redirect '+line);
 assert.ok(config.includes('/neo/marketing#${to}') && config.includes('/trust/marketing#${to}'));
 for(const theme of ['neo','trust']) {
  const faq=getStructuredData({theme,page:'marketing',detail:null})['@graph'].find(x=>x['@type']==='FAQPage');
  const visible=theme==='neo'?DATA.sections.marketing.page.faqsNeo:DATA.sections.marketing.faqs;
  assert.deepEqual(faq.mainEntity.map(q=>q.name),visible.map(([q])=>q));
 }
});

test('academy is one page: tracks are anchors, old detail URLs are not routed, FAQ schema follows the visible voice', () => {
 const routes=getRoutes();
 for(const theme of ['neo','trust']) for(const line of ['tracks','internships','placements']) {
  assert.equal(routes.some(r=>r.theme===theme&&r.page==='academy'&&r.detail===line),false,theme+'/'+line);
  assert.equal(getSeo({theme,page:'academy',detail:line}).valid,false);
 }
 const config=fs.readFileSync(new URL('../next.config.mjs', import.meta.url),'utf8');
 for(const line of ['tracks','internships','placements']) assert.ok(config.includes(`['${line}', '${line}']`), 'redirect '+line);
 assert.ok(config.includes('/neo/academy#${to}') && config.includes('/trust/academy#${to}'));
 for(const theme of ['neo','trust']) {
  const faq=getStructuredData({theme,page:'academy',detail:null})['@graph'].find(x=>x['@type']==='FAQPage');
  const visible=theme==='neo'?DATA.sections.academy.page.faqsNeo:DATA.sections.academy.faqs;
  assert.deepEqual(faq.mainEntity.map(q=>q.name),visible.map(([q])=>q));
 }
});

test('entity disambiguation covers Nexera variants and local geo signals', () => {
  const graph = getStructuredData({ theme: 'neo', page: 'home', detail: null })['@graph'];
  const org = graph.find(x => x['@type']?.includes('Organization'));
  assert.ok(org, 'organization node exists');
  assert.equal(org.alternateName.includes('Nexera'), false, 'a misspelling is not claimed as an alternate name');
  assert.ok(org.alternateName.includes('Nexara Groups'), 'alternateName includes Nexara Groups');
  assert.ok(org.disambiguatingDescription.includes('misspelled Nexera'), 'disambiguatingDescription explains the misspelling');
  assert.equal(org.priceRange, undefined);
  assert.equal(org.openingHoursSpecification, undefined);
  assert.equal(org.paymentAccepted, undefined);
  const website = graph.find(x => x['@type'] === 'WebSite');
  assert.equal(website.potentialAction, undefined, 'no sitelinks search box without a search page');
  assert.equal(org.geo.latitude, 17.738047);
  assert.equal(org.geo.longitude, 83.341405);
  assert.ok(org.knowsAbout.includes('Next.js'));
  assert.ok(org.knowsAbout.includes('AI Voice Agents'));
});

test('home page FAQ covers Nexera disambiguation, software company in Vizag, contacts, stack, products, and clients', () => {
  const graph = getStructuredData({ theme: 'neo', page: 'home', detail: null })['@graph'];
  const faq = graph.find(x => x['@type'] === 'FAQPage');
  assert.ok(faq, 'FAQPage exists on home');
  const questions = faq.mainEntity.map(q => q.name);
  assert.ok(questions.some(q => /Nexera/i.test(q)), 'Nexera question present');
  assert.ok(questions.some(q => /software company in Vizag/i.test(q)), 'software company in Vizag question present');
  assert.ok(questions.some(q => /websites contacts in Vizag/i.test(q)), 'websites contacts question present');
  assert.ok(questions.some(q => /tech stack/i.test(q)), 'tech stack question present');
  assert.ok(questions.some(q => /products/i.test(q)), 'products question present');
  assert.ok(questions.some(q => /clients/i.test(q)), 'clients question present');
});

test('labs product detail pages emit SoftwareApplication schema', () => {
  for (const slug of ['voice', 'agency', 'grow']) {
    const graph = getStructuredData({ theme: 'neo', page: 'labs', detail: slug })['@graph'];
    const software = graph.find(x => x['@type'] === 'SoftwareApplication');
    assert.ok(software, `SoftwareApplication schema on labs/${slug}`);
    assert.ok(software.name, `software has name on ${slug}`);
    assert.equal(software.offers, undefined, `no free-product offer on ${slug}`);
  }
});

test('customers page emits ItemList portfolio schema with client projects', () => {
  const graph = getStructuredData({ theme: 'neo', page: 'customers', detail: null })['@graph'];
  const portfolio = graph.find(x => x['@type'] === 'ItemList');
  assert.ok(portfolio, 'portfolio ItemList exists on customers page');
  assert.equal(portfolio.itemListElement.length, DATA.work.live.length);
  const clientNames = portfolio.itemListElement.map(el => el.item.name);
  assert.ok(clientNames.includes('Sai Nirmaan Architects'));
  assert.ok(clientNames.includes('Sri Engineering Works'));
  assert.ok(clientNames.includes('Happy Farms'));
  assert.ok(clientNames.includes('Rise Medical Hub'));
  assert.ok(clientNames.includes('Qualigene Lifesciences'));
});

test('titles and descriptions fit a search result', () => {
  for (const route of getRoutes()) {
    const seo = getSeo(route);
    assert.ok(seo.title.length <= 60, `${seo.title} (${seo.title.length})`);
    assert.ok(seo.description.length >= 110 && seo.description.length <= 160, `${route.path} description ${seo.description.length}: ${seo.description}`);
  }
});

test('brand domains redirect on the worker, including Slovenia', () => {
  const hosts = ['nexaraprivatelimited.com', 'nexaraprivatelimited.in', 'nexaraprivatelimited.si'];
  const middleware = fs.readFileSync(new URL('../src/middleware.ts', import.meta.url), 'utf8');
  const wrangler = fs.readFileSync(new URL('../wrangler.toml', import.meta.url), 'utf8');
  for (const host of hosts) {
    assert.ok(middleware.includes(`'${host}'`), host);
    assert.ok(wrangler.includes(`pattern = "${host}/*"`), `apex route ${host}`);
    assert.ok(wrangler.includes(`pattern = "www.${host}/*"`), `www route ${host}`);
  }
  assert.ok(middleware.includes('301'));
  assert.ok(middleware.includes('https://${CANONICAL_HOST}'));
});

test('llms.txt and trust sitemap entry', () => {
  const llms = fs.readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
  const sitemap = fs.readFileSync(new URL('../src/app/sitemap.ts', import.meta.url), 'utf8');
  const neo = fs.readFileSync(new URL('../src/components/neo/Hero.tsx', import.meta.url), 'utf8');
  const trust = fs.readFileSync(new URL('../src/components/trust/Hero.tsx', import.meta.url), 'utf8');
  assert.match(neo, /<h1[^>]*aria-label="Nexara">/);
  assert.match(trust, /<h1[^>]*aria-label="Nexara">/);
  assert.doesNotMatch(neo, /Website & Web App Development Company in Vizag/);
  assert.doesNotMatch(trust, /Website & Web App Development Company in Vizag/);
  assert.match(llms, new RegExp(OFFICE_ADDRESS.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(llms, /\+919257535757/);
  assert.match(llms, /Free cost estimate for your website or app/);
  assert.match(llms, /https:\/\/www\.instagram\.com\/builtbynexara/);
  assert.match(llms, /https:\/\/nexaragroups\.com\/trust/);
  assert.match(sitemap, /\$\{SITE_URL\}\/trust/);
  assert.equal(fs.readFileSync(new URL('../src/lib/data.ts', import.meta.url), 'utf8').includes('Sector 4'), false);
});

test('all routes have targeted keywords populated', () => {
  const routes = getRoutes();
  for (const route of routes) {
    const seo = getSeo(route);
    assert.ok(seo.keywords, `keywords for ${route.path}`);
    assert.ok(seo.keywords.length > 20, `keywords length for ${route.path}`);
  }
});

const danglingRefs = graph => {
  const ids = new Set(graph.map(node => node['@id']).filter(Boolean));
  const refs = [...JSON.stringify(graph).matchAll(/\{"@id":"([^"]+)"\}/g)].map(match => match[1]);
  return refs.filter(id => !ids.has(id));
};

test('every page emits the full Organization, WebSite "Nexara" and the founders it references', () => {
  for (const route of getRoutes()) {
    const graph = getStructuredData(route)['@graph'];
    const org = graph.find(x => x['@type']?.includes('Organization'));
    assert.ok(org, `organization on ${route.path}`);
    assert.equal(graph.find(x => x['@type'] === 'WebSite').name, 'Nexara');
    assert.deepEqual(org.founder.map(f => f['@id']), DATA.company.founders.map((_, i) => `https://nexaragroups.com/#founder-${i + 1}`));
    assert.equal(graph.filter(x => x['@type'] === 'Person').length, DATA.company.founders.length, `people on ${route.path}`);
    assert.deepEqual(danglingRefs(graph), [], `dangling @id on ${route.path}`);
    assert.equal(JSON.stringify(graph).includes('undefined'), false);
    assert.equal(org.brand.name, 'Nexara');
    assert.ok(org.foundingLocation && org.knowsLanguage.includes('Telugu'));
  }
});

test('blog JSON-LD carries Organization, founders and valid references', () => {
  const post = { slug: 'x', title: 'T', description: 'D', date: '2026-10-10', tags: ['a'], author: 'Nexara Team', body: [{ type: 'p', text: 'one two three' }] };
  const graphs = [getBlogPostStructuredData(post)['@graph'], getBlogIndexStructuredData()['@graph']];
  for (const graph of graphs) {
    assert.ok(graph.find(x => x['@type']?.includes('Organization')));
    assert.equal(graph.filter(x => x['@type'] === 'Person').length, DATA.company.founders.length);
    assert.deepEqual(danglingRefs(graph), []);
  }
  const posting = graphs[0].find(x => x['@type'] === 'BlogPosting');
  assert.equal(posting.author['@type'], 'Organization');
  const byFounder = getBlogPostStructuredData({ ...post, author: DATA.company.founders[0].name })['@graph'].find(x => x['@type'] === 'BlogPosting');
  assert.deepEqual(byFounder.author, { '@id': 'https://nexaragroups.com/#founder-1' });
});

test('home and company FAQ answer the brand questions, and the same text feeds the schema', () => {
  for (const page of ['home', 'company']) {
    const questions = LOCAL_FAQS[page].map(([q]) => q);
    assert.ok(questions.some(q => /^What is Nexara/.test(q)), `${page}: what is`);
    assert.ok(questions.includes('Where is Nexara based?'), `${page}: where`);
    const notSame = LOCAL_FAQS[page].find(([q]) => /Nexara Soft/.test(q));
    assert.ok(notSame, `${page}: not the same as Nexara Soft`);
    assert.match(notSame[1], /nexara\.ru/); assert.match(notSame[1], /Hyderabad/);
    const faq = getStructuredData({ theme: 'neo', page, detail: null })['@graph'].find(x => x['@type'] === 'FAQPage');
    assert.deepEqual(faq.mainEntity.map(q => q.name), questions);
  }
  for (const [, items] of Object.entries(LOCAL_FAQS)) for (const [q, a] of items) assert.equal(/\u2014/.test(q + a), false, 'no em dashes');
});

test('home and company titles lead with the brand; no title or description repeats between canonicals', () => {
  const seen = new Map(); const titles = new Set(); const descriptions = new Set();
  for (const route of getRoutes()) {
    const seo = getSeo(route); if (seen.has(seo.canonical)) continue; seen.set(seo.canonical, 1);
    assert.equal(titles.has(seo.title), false, seo.title); titles.add(seo.title);
    assert.equal(descriptions.has(seo.description), false, seo.description); descriptions.add(seo.description);
  }
  assert.ok(getSeo({ theme: 'neo', page: 'home', detail: null }).title.startsWith('Nexara'));
  assert.match(getSeo({ theme: 'neo', page: 'company', detail: null }).title, /About Nexara|Nexara Private Limited/);
});

test('llms.txt product URLs are real routes and the disambiguation covers the contested names', () => {
  const llms = fs.readFileSync(new URL('../public/llms.txt', import.meta.url), 'utf8');
  const paths = new Set(getRoutes().map(r => '/' + r.path));
  for (const [, path] of llms.matchAll(/https:\/\/nexaragroups\.com(\/[a-z/-]+)/g)) assert.ok(paths.has(path) || path === '/blog', path);
  for (const product of DATA.sections.labs.products.filter(p => p.status === 'live' || p.status === 'demo')) assert.ok(llms.includes(`/neo/labs/${product.id}`), product.id);
  assert.match(llms, /Nexara Soft Private Limited/); assert.match(llms, /cryptocurrency token/);
});

test('informative images carry alt text and dimensions; only duplicates of adjacent text stay decorative', () => {
  const read = f => fs.readFileSync(new URL('../src/components/shared/' + f, import.meta.url), 'utf8');
  assert.match(read('ClientCard.tsx'), /alt=\{`\$\{client\.name\} logo`\}/);
  assert.match(read('LabsShowcase.tsx'), /alt=\{`\$\{p\.name\} product screenshot`\}/);
  assert.match(read('ClientSpotlight.tsx'), /alt=\{`\$\{client\.name\} logo`\}/);
  assert.match(read('LabsMap.tsx'), /alt=\{`\$\{client\.name\} logo`\}/);
  assert.match(read('SiteFooter.tsx'), /About Nexara/);
  for (const f of ['ClientCard.tsx', 'LabsShowcase.tsx', 'LabsMap.tsx']) assert.match(read(f), /imgSize\(/, f);
});

test('blog post titles and descriptions fit a search result', async () => {
  const blog = await moduleOf(fs.readFileSync(new URL('../src/lib/blog.ts', import.meta.url), 'utf8').replace(/import \{ OFFICE_ADDRESS \}[^\n]*\n/, `const OFFICE_ADDRESS = ${JSON.stringify(OFFICE_ADDRESS)};\n`));
  for (const post of blog.BLOG_POSTS) {
    assert.ok(post.title.length <= 60, post.title);
    assert.ok(post.description.length >= 110 && post.description.length <= 160, `${post.slug} ${post.description.length}`);
  }
});
