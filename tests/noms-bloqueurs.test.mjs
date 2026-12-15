// Les bloqueurs de publicité (uBlock, AdBlock, Brave, Safari…) refusent les fichiers dont le
// nom ressemble à de la pub ou du pistage. Le 14/12/2026, « affiliate.js » bloqué vidait la
// page panier chez les visiteurs équipés d'un bloqueur : on n'achetait plus rien.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const MOTS = /affiliat|track|analytic|advert|(^|[-_.])ads?([-_.]|$)|banner|sponsor|pixel|beacon|telemetry|stats?([-_.]|$)/i;

test('aucun script du site ne porte un nom refusé par les bloqueurs de publicité', () => {
  for (const dossier of ['public/js', 'public/vendor']) {
    for (const f of readdirSync(join(ROOT, dossier))) {
      assert.ok(!MOTS.test(f), `${dossier}/${f} : nom bloqué par les bloqueurs de pub, le renommer`);
    }
  }
});

test('parrainage et provenance ne sont jamais importés en statique (un fichier bloqué casserait la page)', async () => {
  const { readFileSync } = await import('node:fs');
  const fichiers = [
    ...readdirSync(join(ROOT, 'pages')).filter(f => f.endsWith('.html')).map(f => join(ROOT, 'pages', f)),
    ...readdirSync(join(ROOT, 'public/js')).filter(f => f.endsWith('.js')).map(f => join(ROOT, 'public/js', f)),
  ];
  for (const f of fichiers) {
    const src = readFileSync(f, 'utf8');
    assert.ok(!/import\s*\{[^}]*\}\s*from\s*["']\/public\/js\/(parrainage|provenance)\.js/.test(src), `${f} : import statique de parrainage/provenance`);
  }
});
