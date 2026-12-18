// Garde-fous de l'audit Modern Web Guidance du 12/12/2026.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const list = (dir, ext) => readdirSync(join(root, dir)).filter((f) => f.endsWith(ext)).map((f) => `${dir}/${f}`);
const pages = [...list('pages', '.html'), ...list('components', '.html')];
const scripts = list('public/js', '.js');

test('Supabase est servi par le site, à une version figée (plus de esm.sh)', () => {
  for (const f of [...pages, ...scripts]) {
    assert.ok(!read(f).includes('https://esm.sh'), `${f} charge encore esm.sh`);
  }
  const m = read('public/js/supabase.js').match(/from "(\/public\/vendor\/supabase-js-[\d.]+\.js)"/);
  assert.ok(m, 'supabase.js doit importer /public/vendor/supabase-js-X.Y.Z.js');
  assert.ok(existsSync(join(root, m[1])), `${m[1]} manquant`);
  assert.ok(!read('server/server.js').includes('esm.sh'), 'la CSP ne doit plus autoriser esm.sh');
});

test('chaque icône utilisée figure dans la police d\'icônes réduite (icon_names)', () => {
  const used = new Set();
  for (const f of [...pages, ...scripts]) {
    for (const m of read(f).matchAll(/material-symbols-outlined[^>]*>\s*([a-z0-9_]+)\s*</g)) used.add(m[1]);
  }
  for (const f of pages) {
    const link = read(f).match(/Material\+Symbols\+Outlined[^"]*/);
    if (!link) continue;
    const names = (link[0].match(/icon_names=([a-z0-9_,]+)/) || [])[1];
    assert.ok(names, `${f} : police d'icônes complète (325 Ko), ajouter icon_names=`);
    const list = names.split(',');
    assert.deepEqual([...list].sort(), list, `${f} : icon_names doit être trié (exigence Google Fonts)`);
    for (const icon of used) assert.ok(list.includes(icon), `${f} : icône « ${icon} » absente de icon_names`);
  }
});

test('liens du pied de page (fond noir) : orange clair au survol', () => {
  for (const f of pages) {
    for (const m of read(f).matchAll(/<footer\b[\s\S]*?<\/footer>/g)) {
      assert.ok(!/hover:text-primary(?!-light)/.test(m[0]), `${f} : hover:text-primary sur le fond noir du pied de page`);
    }
  }
});

test('ancien orange #e64c19 retiré (contraste insuffisant sur fond clair)', () => {
  for (const f of [...pages, ...scripts, 'tailwind.config.js']) {
    assert.ok(!/#e64c19/i.test(read(f).replace(/\/\/[^\n]*/g, '')), `${f} utilise encore #e64c19`);
  }
});

test('le script de consentement Google ne bloque pas l\'affichage', () => {
  for (const f of pages) {
    for (const m of read(f).matchAll(/<script[^>]*gtm-consent\.js[^>]*>/g)) {
      assert.match(m[0], /\bdefer\b/, `${f} : gtm-consent.js sans defer`);
    }
  }
});
