import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const load = async (file) => import('data:text/javascript;base64,' + Buffer.from(ts.transpileModule(fs.readFileSync(new URL(file, import.meta.url), 'utf8'), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext } }).outputText).toString('base64'));
const W = await load('../src/lib/websites.ts');
const scope = (features, pages = 8) => ({ features, pages });

test('timelines are the stated ones', () => {
  assert.deepEqual(W.packById('starter').weeks, [2, 2]);
  assert.deepEqual(W.packById('ecommerce').weeks, [3, 6]);
  assert.deepEqual(W.packById('dynamic').weeks, [3, 6]);
  assert.equal(W.packById('portal').weeks, null);
  assert.equal(W.packById('erp').weeks, null);
});

test('the heaviest need decides the pack', () => {
  assert.equal(W.recommendPack(scope([])), 'starter');
  assert.equal(W.recommendPack(scope(['whatsapp', 'gallery', 'blog'])), 'starter');
  assert.equal(W.recommendPack(scope(['login'])), 'dynamic');
  assert.equal(W.recommendPack(scope(['booking'])), 'dynamic');
  assert.equal(W.recommendPack(scope([], 14)), 'dynamic', 'past Starter size');
  assert.equal(W.recommendPack(scope(['store'])), 'ecommerce');
  assert.equal(W.recommendPack(scope(['payments', 'login'])), 'ecommerce');
  assert.equal(W.recommendPack(scope(['portal', 'store'])), 'portal');
  assert.equal(W.recommendPack(scope(['erp', 'portal', 'store'])), 'erp');
});

test('every preset resolves to its own pack', () => {
  for (const id of W.PACK_IDS) assert.equal(W.recommendPack(W.PRESETS[id]), id, id);
});

test('timeline stays inside the stated range and grows with scope', () => {
  const light = W.timeline('ecommerce', scope(['store'], 8));
  const heavy = W.timeline('ecommerce', scope(['store', 'payments', 'login', 'admin', 'integrations', 'booking'], 20));
  for (const t of [light, heavy]) { assert.ok(t.likely >= 3 && t.likely <= 6); assert.deepEqual([t.min, t.max], [3, 6]); }
  assert.ok(heavy.likely >= light.likely);
  assert.deepEqual(W.timeline('starter', scope(['whatsapp'])), { min: 2, max: 2, likely: 2 });
  assert.equal(W.timeline('erp', scope(['erp'])), null);
});

test('scope level is a scope signal that rises with features and pages', () => {
  assert.equal(W.scopeLevel(scope([])), 'light');
  assert.equal(W.scopeLevel(scope(['login', 'admin'])), 'moderate');
  assert.equal(W.scopeLevel(scope(['store', 'payments', 'login', 'admin'], 18)), 'heavy');
});

test('stage shares add up to the whole timeline', () => {
  assert.equal(W.STAGES.reduce((n, s) => n + s.share, 0), 100);
});

test('pages are clamped, features toggle, and the WhatsApp link carries the scope', () => {
  assert.equal(W.clampPages(1), W.PAGES_MIN); assert.equal(W.clampPages(99), W.PAGES_MAX); assert.equal(W.clampPages(NaN), W.PAGES_MIN);
  const s = W.toggleFeature(scope(['blog']), 'store');
  assert.deepEqual(s.features, ['blog', 'store']); assert.deepEqual(W.toggleFeature(s, 'blog').features, ['store']);
  const url = W.whatsappLink('tel:+919257535757', W.scopeMessage(scope(['store', 'payments'], 12), 'E-commerce', 'About 5 weeks'));
  assert.ok(url.startsWith('https://wa.me/919257535757?text='));
  const text = decodeURIComponent(url.split('?text=')[1]);
  assert.match(text, /Pack: E-commerce/); assert.match(text, /Online store, Online payments/); assert.match(text, /about 12/);
});

test('the page component uses tokens and the shared model, not theme checks', () => {
  const src = fs.readFileSync(new URL('../src/components/shared/WebsiteDevelopment.tsx', import.meta.url), 'utf8');
  assert.ok(!/theme\s*===/.test(src), 'no theme checks');
  assert.ok(src.includes("from '@/lib/websites'"));
  const css = fs.readFileSync(new URL('../src/styles/shared.css', import.meta.url), 'utf8');
  const block = css.slice(css.indexOf('Website development page'));
  assert.ok(!/!important/.test(block), 'no !important in the new block');
  assert.match(block, /prefers-reduced-motion/);
});
