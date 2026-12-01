'use client';
import React from 'react';
import Link from 'next/link';
import { DATA } from '@/lib/data';
import { COPY } from '@/lib/copy';
import { CLIENTS, clientDomain, clientSlug } from '@/lib/clients';
import { LOCAL_FAQS, routePath } from '@/lib/seo';
import { voiced, type Theme } from '@/lib/site';
import {
  FEATURES, PACKS, PACK_IDS, PAGES_MAX, PAGES_MIN, PRESETS, STAGES,
  clampPages, packById, recommendPack, scopeLevel, scopeMessage, timeline, toggleFeature, whatsappLink,
  type FeatureId, type PackId, type Scope,
} from '@/lib/websites';
import { getLenis } from '../useSmoothScroll';
import { FaqBand } from './FaqBand';
import { useHeroInView, useMagnet, usePointerTilt, usePrefersReducedMotion } from './useHeroMotion';

// Website development page. One shared component for Neo and Trust; wording is COPY.websites, the model is
// lib/websites.ts, the skin is the --nx-lp-* tokens of the Labs page (shared.css, "Website development" block).
// Everything is CSS transitions and timers. Server HTML and reduced motion show the finished Starter preview.

const W = COPY.websites;
const TOUR: PackId[] = ['ecommerce', 'dynamic', 'portal', 'erp', 'starter'];
const TOUR_MS = 2100;

const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
    <path d="M3 9h11M10 4.5L14.5 9 10 13.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const fill = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

/* ─── The preview: a small website that builds itself from the scope ─────────────────────────────── */

function SitePreview({ pack, scope, label }: { pack: PackId; scope: Scope; label: string }) {
  const on = (id: FeatureId) => scope.features.includes(id);
  const app = pack === 'portal' || pack === 'erp';
  return (
    <div className="nx-wd-device" data-pack={pack} role="img" aria-label={label}>
      <div className="nx-wd-bar" aria-hidden="true"><i /><i /><i /><span>yourbusiness.com</span></div>
      <div className="nx-wd-screen" aria-hidden="true">
        <div className={`nx-wd-site${app ? ' is-off' : ''}`}>
          <div className="nx-wd-nav">
            <b />
            <span className="nx-wd-links"><u /><u /><u /><u /></span>
            <em className={`nx-wd-cart${on('store') ? ' is-on' : ''}`} />
            <em className={`nx-wd-user${on('login') ? ' is-on' : ''}`} />
          </div>
          <div className="nx-wd-hero"><s /><s /><s /></div>
          <div className="nx-wd-grid">
            <div className={`nx-wd-block nx-wd-shop${on('store') ? ' is-on' : ''}`}>{Array.from({ length: 6 }, (_, i) => <span key={i}><s /><u /></span>)}</div>
            <div className={`nx-wd-block nx-wd-gallery${on('gallery') ? ' is-on' : ''}`}>{Array.from({ length: 4 }, (_, i) => <s key={i} />)}</div>
            <div className={`nx-wd-block nx-wd-blog${on('blog') ? ' is-on' : ''}`}>{Array.from({ length: 3 }, (_, i) => <span key={i}><s /><u /><u /></span>)}</div>
            <div className={`nx-wd-block nx-wd-book${on('booking') ? ' is-on' : ''}`}>{Array.from({ length: 14 }, (_, i) => <s key={i} className={i === 9 ? 'is-pick' : undefined} />)}</div>
            <div className={`nx-wd-block nx-wd-pay${on('payments') ? ' is-on' : ''}`}><u /><u /><s /></div>
            <div className={`nx-wd-block nx-wd-int${on('integrations') ? ' is-on' : ''}`}><s /><u /><s /><u /><s /></div>
          </div>
          <i className={`nx-wd-wa${on('whatsapp') ? ' is-on' : ''}`} />
        </div>
        <div className={`nx-wd-app${app ? ' is-on' : ''}`}>
          <div className="nx-wd-side"><s /><s /><s /><s /></div>
          <div className="nx-wd-main">
            <div className="nx-wd-kpis"><s /><s /><s /></div>
            <div className="nx-wd-chart">{[38, 64, 46, 82, 58, 90, 70].map((h, i) => <u key={i} style={{ '--h': h } as React.CSSProperties} />)}</div>
            <div className="nx-wd-rows"><u /><u /><u /></div>
            <div className={`nx-wd-mods${pack === 'erp' ? ' is-on' : ''}`}>{Array.from({ length: 6 }, (_, i) => <s key={i} />)}</div>
          </div>
        </div>
        <div className={`nx-wd-admin${on('admin') ? ' is-on' : ''}`}><b /><u /><u /><u /><s /></div>
      </div>
      <div className="nx-wd-pages" aria-hidden="true">
        {Array.from({ length: PAGES_MAX }, (_, i) => <i key={i} className={i < scope.pages ? 'is-on' : undefined} style={{ '--i': i } as React.CSSProperties} />)}
      </div>
    </div>
  );
}

/* ─── The timeline: stated range, indicative week, and the shape of a project ───────────────────── */

function Track({ pack, scope, theme }: { pack: PackId; scope: Scope; theme: Theme }) {
  const t = <T,>(value: { neo: T; trust: T }) => voiced(value, theme);
  const span = timeline(pack, scope);
  const bar = span ? (span.likely / 6) * 100 : 100;
  const reach = span ? (span.max / 6) * 100 : 100;
  return (
    <div className="nx-wd-track" data-open={span ? undefined : ''}>
      <div className="nx-wd-weeks" aria-hidden="true">{[1, 2, 3, 4, 5, 6].map((w) => <i key={w}>{w}</i>)}</div>
      <div className="nx-wd-rail" aria-hidden="true">
        <span className="nx-wd-reach" style={{ width: `${reach}%` }} />
        <span className="nx-wd-run" style={{ width: `${bar}%` }}>
          {span && STAGES.map((s) => <b key={s.id} data-stage={s.id} style={{ flexBasis: `${s.share}%` }} />)}
        </span>
      </div>
      <ul className="nx-wd-stages" aria-label={t(W.studio.stagesNote)}>
        {STAGES.map((s) => <li key={s.id} data-stage={s.id}>{t(W.studio.stages[s.id])}</li>)}
      </ul>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────────────────────────────── */

export function WebsiteDevelopment({ theme }: { theme: Theme }) {
  const t = <T,>(value: { neo: T; trust: T }) => voiced(value, theme);
  const root = React.useRef<HTMLDivElement>(null);
  const heroRef = React.useRef<HTMLDivElement>(null);
  const deviceRef = React.useRef<HTMLDivElement>(null);
  const ctaRef = React.useRef<HTMLAnchorElement>(null);
  const reduced = usePrefersReducedMotion();
  const inView = useHeroInView(heroRef);
  useMagnet(ctaRef);
  usePointerTilt(deviceRef, { max: 3 });

  // Hero: one tour through the packs, then it rests on Starter. Any interaction stops it.
  const [heroPack, setHeroPack] = React.useState<PackId>('starter');
  const [tour, setTour] = React.useState<'ready' | number | 'done'>('ready');
  React.useEffect(() => {
    if (!inView || reduced || tour !== 'ready') return;
    setTour(0);
  }, [inView, reduced, tour]);
  React.useEffect(() => {
    if (typeof tour !== 'number') return;
    setHeroPack(TOUR[tour]!);
    const id = window.setTimeout(() => setTour(tour + 1 < TOUR.length ? tour + 1 : 'done'), TOUR_MS);
    return () => window.clearTimeout(id);
  }, [tour]);
  const stopTour = () => setTour((s) => (typeof s === 'number' ? 'done' : s === 'ready' ? 'done' : s));

  // Studio: the visitor's scope. The pack and timeline are derived from it.
  const [scope, setScope] = React.useState<Scope>(PRESETS.starter);
  const pack = recommendPack(scope);
  const span = timeline(pack, scope);
  const level = scopeLevel(scope);
  const packName = t(W.packs[pack].name);
  const timeText = span
    ? span.min === span.max
      ? fill(t(W.studio.weeksFixed), { n: span.min })
      : fill(t(W.studio.weeksRange), { n: span.likely, min: span.min, max: span.max })
    : t(W.packs[pack].time);
  const phone = DATA.contact.phone.href;
  const waScope = whatsappLink(phone, scopeMessage(scope, packName, timeText));
  const waPlain = whatsappLink(phone, 'Hi Nexara, I would like a website estimate.');
  const studioLabel = fill(t(W.studio.summary), { pack: packName, pages: scope.pages });

  const go = React.useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const chrome = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nx-chrome-top')) || 72;
    const target = Math.max(0, el.getBoundingClientRect().top + window.scrollY - chrome - 16);
    const lenis = getLenis();
    const instant = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (lenis) lenis.scrollTo(target, { immediate: instant });
    else window.scrollTo({ top: target, behavior: instant ? 'auto' : 'smooth' });
  }, []);

  const choosePack = (id: PackId) => { setScope(PRESETS[id]); go('nx-wd-studio'); };

  // Method rail fills as each step is reached.
  const [reached, setReached] = React.useState(0);
  React.useEffect(() => {
    const steps = root.current?.querySelectorAll('.nx-wd-step');
    if (!steps || !('IntersectionObserver' in window)) { setReached(3); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const i = Number((entry.target as HTMLElement).dataset.i);
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) setReached((r) => Math.max(r, i + 1));
      });
    }, { rootMargin: '0px 0px -35% 0px' });
    steps.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  const faqs = [...(DATA.sections.labs.faqs as [string, string][]).filter(([q]) => /marketing websites/i.test(q)), ...(LOCAL_FAQS['labs/website-development'] ?? [])];
  const heroScope = PRESETS[heroPack];

  return (
    <div className="nx-wd" ref={root}>
      {/* Hero: the promise, and a live site that builds itself */}
      <section className="nx-wd-hero-band" ref={heroRef}>
        <div className="nx-lab-wrap nx-wd-hero-grid">
          <div className="nx-wd-copy">
            <p className="nx-lab-kicker">{t(W.kicker)}</p>
            <h1 className="nx-wd-h1"><span>{t(W.hero.line1)}</span><span>{t(W.hero.line2)}</span></h1>
            <p className="nx-wd-lead">{t(W.hero.lead)}</p>
            <div className="nx-lab-actions">
              <button type="button" className="nx-lab-cta nx-lab-cta--lg" onClick={() => go('nx-wd-studio')}>{t(W.hero.cta)} <Arrow /></button>
              <a className="nx-lab-cta nx-lab-cta--lg nx-lab-cta--ghost" href={waPlain} target="_blank" rel="noopener noreferrer">{t(W.hero.alt)}</a>
            </div>
          </div>
          <div className="nx-wd-stage nx-tilt" ref={deviceRef} onPointerEnter={stopTour} onFocus={stopTour} onClick={stopTour}>
            <SitePreview pack={heroPack} scope={heroScope} label={`${t(W.hero.previewLabel)}: ${t(W.packs[heroPack].name)}`} />
            <div className="nx-wd-tabs" role="group" aria-label={t(W.hero.caption)}>
              {PACK_IDS.map((id) => (
                <button type="button" key={id} aria-pressed={heroPack === id} onClick={() => { stopTour(); setHeroPack(id); }}>
                  {t(W.packs[id].name)}
                </button>
              ))}
            </div>
            <p className="nx-wd-cap" aria-live={tour === 'done' ? 'polite' : 'off'}>
              <strong>{t(W.packs[heroPack].time)}</strong> {t(W.packs[heroPack].line)}
            </p>
          </div>
        </div>
      </section>

      {/* Studio: shape the scope, watch the preview and timeline follow, send it */}
      <section className="nx-lab-band nx-wd-studio" id="nx-wd-studio" aria-labelledby="nx-wd-studio-h">
        <div className="nx-lab-wrap">
          <div className="nx-lab-head">
            <p className="nx-lab-kicker">{t(W.studio.kicker)}</p>
            <h2 className="nx-lab-h2" id="nx-wd-studio-h">{t(W.studio.title)}</h2>
            <p className="nx-lab-lede">{t(W.studio.body)}</p>
          </div>
          <div className="nx-wd-studio-grid">
            <div className="nx-wd-controls">
              <div className="nx-wd-presets" role="group" aria-label={t(W.studio.fits)}>
                {PACK_IDS.map((id) => (
                  <button type="button" key={id} aria-pressed={pack === id} onClick={() => setScope(PRESETS[id])}>{t(W.packs[id].name)}</button>
                ))}
              </div>
              <label className="nx-wd-field" htmlFor="nx-wd-pages">
                <span>{t(W.studio.pages)} <b>{scope.pages}</b></span>
                <input id="nx-wd-pages" type="range" min={PAGES_MIN} max={PAGES_MAX} step={1} value={scope.pages}
                  onChange={(e) => setScope((s) => ({ ...s, pages: clampPages(Number(e.target.value)) }))} />
                <small>{t(W.studio.pagesHint)}</small>
              </label>
              <fieldset className="nx-wd-feats">
                <legend>{t(W.studio.features)}</legend>
                {FEATURES.map((f) => (
                  <button type="button" key={f.id} aria-pressed={scope.features.includes(f.id)} onClick={() => setScope((s) => toggleFeature(s, f.id))}>
                    <span className="nx-wd-dots" aria-hidden="true">{[1, 2, 3].map((n) => <i key={n} className={n <= f.weight ? 'is-on' : undefined} />)}</span>
                    {f.label}
                  </button>
                ))}
              </fieldset>
            </div>
            <div className="nx-wd-live">
              <SitePreview pack={pack} scope={scope} label={studioLabel} />
              <dl className="nx-wd-read" aria-live="polite">
                <div><dt>{t(W.studio.fits)}</dt><dd>{packName}</dd></div>
                <div><dt>{t(W.studio.time)}</dt><dd>{timeText}</dd></div>
                <div>
                  <dt>{t(W.studio.level)}</dt>
                  <dd><span className="nx-wd-level" data-level={level} aria-hidden="true"><i /><i /><i /></span>{t(W.studio.levels[level])}</dd>
                </div>
              </dl>
              <Track pack={pack} scope={scope} theme={theme} />
              <p className="nx-wd-note">{t(W.studio.stagesNote)} {t(W.studio.note)}</p>
              <div className="nx-lab-actions">
                <a className="nx-lab-cta nx-lab-cta--lg" href={waScope} target="_blank" rel="noopener noreferrer">{t(W.studio.send)} <Arrow /></a>
                <Link prefetch={false} className="nx-lab-cta nx-lab-cta--lg nx-lab-cta--ghost" href={routePath(theme, 'contact', 'labs')}>{t(W.studio.talk)}</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Proof: each pack next to a real client, linked to the live site and the client profile */}
      <section className="nx-lab-band nx-wd-proof" aria-labelledby="nx-wd-proof-h">
        <div className="nx-lab-wrap">
          <div className="nx-lab-head">
            <p className="nx-lab-kicker">{t(W.proof.kicker)}</p>
            <h2 className="nx-lab-h2" id="nx-wd-proof-h">{t(W.proof.title)}</h2>
          </div>
          <ul className="nx-wd-packs">
            {PACKS.map((p) => {
              const client = p.client ? CLIENTS.find((c) => c.name === p.client) : undefined;
              return (
                <li key={p.id} data-pack={p.id}>
                  <div className="nx-wd-pack-head">
                    <h3>{t(W.packs[p.id].name)}</h3>
                    <span>{t(W.packs[p.id].time)}</span>
                  </div>
                  <p>{t(W.packs[p.id].line)}</p>
                  {client ? (
                    <div className="nx-wd-client">
                      <img src={client.logo} alt={`${client.name} logo`} width={40} height={40} loading="lazy" />
                      <div>
                        <strong>{client.name}</strong>
                        <small>{client.sector}, {client.place}</small>
                        <span className="nx-wd-links-row">
                          <a href={client.url} target="_blank" rel="noopener noreferrer">{t(W.proof.live)} <small>{clientDomain(client.url)}</small></a>
                          <Link prefetch={false} href={`${routePath(theme, 'customers')}#case-${clientSlug(client.name)}`}>{t(W.proof.profile)}</Link>
                        </span>
                      </div>
                    </div>
                  ) : <p className="nx-wd-none">{t(W.proof.none)}</p>}
                  <button type="button" className="nx-wd-use" onClick={() => choosePack(p.id)}>{t(W.proof.use)} <Arrow /></button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Method: three steps, rail fills as you read */}
      <section className="nx-lab-band nx-wd-method" aria-labelledby="nx-wd-method-h">
        <div className="nx-lab-wrap">
          <div className="nx-lab-head">
            <p className="nx-lab-kicker">{t(W.method.kicker)}</p>
            <h2 className="nx-lab-h2" id="nx-wd-method-h">{t(W.method.title)}</h2>
          </div>
          <ol className="nx-wd-steps" style={{ '--reached': reached } as React.CSSProperties}>
            {([W.method.s1, W.method.s2, W.method.s3] as const).map((step, i) => (
              <li key={i} className={`nx-wd-step${i < reached ? ' is-on' : ''}`} data-i={i}>
                <span className="nx-wd-n" aria-hidden="true">{i + 1}</span>
                <h3>{t(step.title)}</h3>
                <p>{t(step.body)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <nav className="nx-lab-band nx-wd-related" aria-label={t(W.related.label)}>
        <div className="nx-lab-wrap">
          <p className="nx-lab-kicker">{t(W.related.label)}</p>
          <ul>
            <li><Link prefetch={false} href={routePath(theme, 'labs', 'ecommerce')}>{t(W.related.ecommerce)}</Link></li>
            <li><Link prefetch={false} href={routePath(theme, 'labs', 'products')}>{t(W.related.products)}</Link></li>
            <li><Link prefetch={false} href={routePath(theme, 'customers')}>{t(W.related.work)}</Link></li>
            <li><Link prefetch={false} href={routePath(theme, 'blog', 'website-development-cost-in-visakhapatnam')}>{t(W.related.cost)}</Link></li>
            <li><Link prefetch={false} href={routePath(theme, 'blog', 'website-development-company-visakhapatnam-checklist')}>{t(W.related.checklist)}</Link></li>
          </ul>
        </div>
      </nav>

      <FaqBand theme={theme} copy={COPY.labs.faqs} faqs={faqs} id="nx-lab-faq-website-development" />

      <section className="nx-lab-ask nx-wd-ask">
        <div className="nx-lab-wrap">
          <h2 className="nx-lab-h2">{t(W.cta.title)}</h2>
          <p className="nx-lab-lede">{t(W.cta.body)}</p>
          <div className="nx-lab-actions">
            <a ref={ctaRef} className="nx-lab-cta nx-lab-cta--lg nx-magnet" href={waPlain} target="_blank" rel="noopener noreferrer">{t(W.cta.primary)} <Arrow /></a>
            <Link prefetch={false} className="nx-lab-cta nx-lab-cta--lg nx-lab-cta--ghost" href={routePath(theme, 'contact', 'labs')}>{t(W.cta.secondary)}</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
