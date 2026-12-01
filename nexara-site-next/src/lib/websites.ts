// Website development page: the pure model behind the live preview and the scope studio.
// No React and no wording that differs by voice lives here, so tests can run it directly.
// Wording is COPY.websites (copy.ts). Timelines are the ones Nexara states: Starter 2 weeks, E-commerce and
// Dynamic 3 to 6 weeks depending on scope, portals and ERP scoped after a conversation.

export type PackId = 'starter' | 'ecommerce' | 'dynamic' | 'portal' | 'erp';
export const PACK_IDS: PackId[] = ['starter', 'ecommerce', 'dynamic', 'portal', 'erp'];

/** weeks is the stated range, or null when the work is scoped after a conversation. */
export interface Pack { id: PackId; weeks: [number, number] | null; client?: string }
export const PACKS: Pack[] = [
  { id: 'starter', weeks: [2, 2], client: 'Sai Nirmaan Architects' },
  { id: 'ecommerce', weeks: [3, 6], client: 'Sri Engineering Works' },
  { id: 'dynamic', weeks: [3, 6], client: 'Rise Medical Hub' },
  { id: 'portal', weeks: null, client: 'IARSA Skating Academy' },
  { id: 'erp', weeks: null },
];
export const packById = (id: PackId): Pack => PACKS.find((p) => p.id === id)!;

export type FeatureId =
  | 'whatsapp' | 'gallery' | 'blog' | 'booking' | 'login' | 'admin'
  | 'store' | 'payments' | 'integrations' | 'portal' | 'erp';

/** weight is how much the feature adds to scope (1 light, 3 heavy). It is a scope signal, never a price. */
export interface Feature { id: FeatureId; label: string; weight: 1 | 2 | 3 }
export const FEATURES: Feature[] = [
  { id: 'whatsapp', label: 'WhatsApp button', weight: 1 },
  { id: 'gallery', label: 'Photo gallery', weight: 1 },
  { id: 'blog', label: 'Blog', weight: 1 },
  { id: 'booking', label: 'Appointment booking', weight: 2 },
  { id: 'login', label: 'Login and accounts', weight: 2 },
  { id: 'admin', label: 'Admin to edit content', weight: 2 },
  { id: 'store', label: 'Online store', weight: 3 },
  { id: 'payments', label: 'Online payments', weight: 2 },
  { id: 'integrations', label: 'Third-party integrations', weight: 2 },
  { id: 'portal', label: 'Staff portal', weight: 3 },
  { id: 'erp', label: 'ERP modules', weight: 3 },
];

export const PAGES_MIN = 5;
export const PAGES_MAX = 20;
/** Starter is 5 to 10 pages; past this the site is no longer a Starter. */
export const STARTER_PAGES_MAX = 10;

export interface Scope { features: FeatureId[]; pages: number }

export const clampPages = (pages: number): number =>
  Math.min(PAGES_MAX, Math.max(PAGES_MIN, Math.round(Number.isFinite(pages) ? pages : PAGES_MIN)));

const has = (scope: Scope, id: FeatureId) => scope.features.includes(id);

/** The pack that fits the scope. Order matters: the heaviest need wins. */
export function recommendPack(scope: Scope): PackId {
  if (has(scope, 'erp')) return 'erp';
  if (has(scope, 'portal')) return 'portal';
  if (has(scope, 'store') || has(scope, 'payments')) return 'ecommerce';
  if (has(scope, 'login') || has(scope, 'admin') || has(scope, 'booking') || has(scope, 'integrations') || scope.pages > STARTER_PAGES_MAX) return 'dynamic';
  return 'starter';
}

/** Sum of feature weights plus half a point per page beyond Starter size. */
export function scopePoints(scope: Scope): number {
  const weights = scope.features.reduce((sum, id) => sum + (FEATURES.find((f) => f.id === id)?.weight ?? 0), 0);
  return weights + Math.max(0, scope.pages - STARTER_PAGES_MAX) / 2;
}

export type ScopeLevel = 'light' | 'moderate' | 'heavy';
export function scopeLevel(scope: Scope): ScopeLevel {
  const points = scopePoints(scope);
  return points <= 3 ? 'light' : points <= 8 ? 'moderate' : 'heavy';
}

/** Where in the stated range this scope sits, 0 to 1. Only meaningful for packs with a week range. */
export const scopePosition = (scope: Scope): number => Math.min(1, scopePoints(scope) / 12);

/** The stated range, and the indicative week inside it for this scope. Null when scoped after a conversation. */
export function timeline(pack: PackId, scope: Scope): { min: number; max: number; likely: number } | null {
  const weeks = packById(pack).weeks;
  if (!weeks) return null;
  const [min, max] = weeks;
  return { min, max, likely: Math.round(min + (max - min) * scopePosition(scope)) };
}

/** One shape for every project: the share of the timeline each stage takes. A shape, not a schedule. */
export const STAGES = [
  { id: 'frame', share: 10 },
  { id: 'scope', share: 15 },
  { id: 'build', share: 50 },
  { id: 'review', share: 15 },
  { id: 'launch', share: 10 },
] as const;
export type StageId = (typeof STAGES)[number]['id'];

export const PRESETS: Record<PackId, Scope> = {
  starter: { features: ['whatsapp', 'gallery'], pages: 8 },
  ecommerce: { features: ['whatsapp', 'store', 'payments'], pages: 12 },
  dynamic: { features: ['blog', 'booking', 'admin'], pages: 12 },
  portal: { features: ['portal', 'login'], pages: 10 },
  erp: { features: ['erp', 'login', 'integrations'], pages: 10 },
};

export function toggleFeature(scope: Scope, id: FeatureId): Scope {
  const features = scope.features.includes(id) ? scope.features.filter((f) => f !== id) : [...scope.features, id];
  return { ...scope, features };
}

/** The message a visitor sends on WhatsApp. Plain English on purpose: it goes to the Nexara team, not the page. */
export function scopeMessage(scope: Scope, packName: string, timelineText: string): string {
  const needs = FEATURES.filter((f) => scope.features.includes(f.id)).map((f) => f.label);
  return [
    'Hi Nexara, I would like a website estimate.',
    `Pack: ${packName}`,
    `Pages: about ${scope.pages}`,
    `Needs: ${needs.length ? needs.join(', ') : 'not sure yet'}`,
    `Timeline shown: ${timelineText}`,
    'Sent from the website development page.',
  ].join('\n');
}

export const whatsappLink = (phoneHref: string, text: string): string =>
  `https://wa.me/${phoneHref.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
