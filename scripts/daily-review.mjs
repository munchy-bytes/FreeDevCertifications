// Run from the repository root. No arguments = read-only daily inventory.
// Pass --completed free OR --completed discounts only after that review passes.
// Review the diff and commit all changed files together. This script never pushes.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const args = process.argv.slice(2);
const scope = args[1];
if (args.length && !(args.length === 2 && args[0] === '--completed' &&
    ['free', 'discounts'].includes(scope))) {
  throw Error('Usage: node scripts/daily-review.mjs [--completed free|discounts]');
}
const now = new Date();
const iso = now.toISOString();
const day = iso.slice(0, 10);
const clock = iso.slice(11, 16) + ' UTC';
const version = iso.replace(/\D/g, '');
const long = now.toLocaleDateString('en-US', {dateStyle:'long', timeZone:'UTC'});
const short = now.toLocaleDateString('en-GB', {dateStyle:'medium', timeZone:'UTC'});
const pending = new Map();
const read = path => pending.get(path) ?? readFileSync(path, 'utf8');
function change(path, pattern, value) {
  const source = read(path);
  assert.equal(source.match(pattern)?.length, 1, path + ' expected one match for ' + pattern);
  pending.set(path, source.replace(pattern, value));
}
function catalog(path, name) {
  const source = read(path).trim();
  const prefix = 'window.' + name + ' = ';
  assert(source.startsWith(prefix), path);
  return JSON.parse(source.slice(prefix.length).replace(/;$/, ''));
}
function versionScripts(path, names) {
  for (const name of names) {
    change(path, new RegExp('src="' + name + '\\.js\\?v=[^"]+"', 'g'),
      'src="' + name + '.js?v=' + version + '"');
  }
}
function inventory(rows) {
  console.log(rows.length, 'records');
  const ids = new Set();
  for (const [id, terms] of rows) {
    assert(id && !ids.has(id), 'Missing or duplicate key: ' + id);
    ids.add(id);
    for (const key of ['opens','claimBy','claimClosesAt','examBy']) {
      const date = terms?.[key];
      if (!date) continue;
      assert(Number.isFinite(Date.parse(date)), id + ' ' + key);
      if (date.slice(0,10) <= new Date(+now + 30 * 86400000).toISOString().slice(0,10)
          && (key !== 'opens' || date.slice(0,10) >= day)) console.log(id, key, date);
    }
  }
}
if (!scope || scope === 'free') {
  const path = 'docs/catalog.js';
  const data = catalog(path, 'CATALOG');
  console.log('Free catalog, reviewed', data.reviewed);
  for (const row of data.upcoming || []) {
    if (row[7]?.countryEnrollment) {
      const end = row[7].trainingEnds;
      assert(/^\d{4}-\d{2}-\d{2}$/.test(end) && new Date(end).toISOString().slice(0,10) === end, row[1]);
      assert(!data.active.some(r => r[0] === row[0] && r[1] === row[1]), row[1]);
      console.log(end < day ? 'Training ended' : 'Check national calls', end, row[1], row[5]);
      continue;
    }
    const month = row[7]?.opensMonth;
    assert(/^\d{4}-(0[1-9]|1[0-2])$/.test(month), row[1]);
    assert(!data.active.some(r => r[0] === row[0] && r[1] === row[1]), row[1]);
    console.log(month <= day.slice(0,7) ? 'Recheck now' : 'Upcoming', month, row[1], row[5]);
  }
  inventory(data.active.map(row => [row[0] + '|' + row[1], row[7]]));
  if (scope) {
    assert(Date.parse(data.updatedAt) <= +now, 'Check system clock');
    change(path, /"reviewed": "[^"]+"/g, '"reviewed": "' + long + '"');
    change(path, /"updatedAt": "[^"]+"/g, '"updatedAt": "' + iso + '"');
    assert.deepEqual(catalog(path,'CATALOG'), {...data, reviewed:long, updatedAt:iso});
    change('README.md', /\*\*Last reviewed: [^*\n]+\*\*/g, '**Last reviewed: ' + long + '**');
    change('README.md', /\*\*Last updated: [^*\n]+\*\*/g, '**Last updated: ' + long + ', ' + clock + '**');
    change('README.md', /Dates below are as reviewed [A-Za-z]+ \d+, \d{4}/g,
      'Dates below are as reviewed ' + long);
    for (const page of ['docs/index.html','docs/archive.html']) {
      change(page, /<time id="last-updated" datetime="[^"]+">[^<]+<\/time>/g,
        '<time id="last-updated" datetime="' + iso + '">' + short + ', ' + clock + '</time>');
      versionScripts(page, ['catalog','media','app']);
    }
  }
}
if (!scope || scope === 'discounts') {
  const path = 'docs/discounts.js';
  const data = catalog(path, 'DISCOUNT_CATALOG');
  console.log('Discounts, reviewed', data.reviewed);
  inventory(data.offers.map(offer => [offer.id, offer]));
  if (scope && data.reviewed !== day) {
    assert(data.reviewed < day, 'Check system clock');
    change(path, /"reviewed": "[^"]+"/g, '"reviewed": "' + day + '"');
    assert.deepEqual(catalog(path,'DISCOUNT_CATALOG'), {...data, reviewed:day});
    change('docs/discounts.html', /<time id="discount-footer-reviewed" datetime="[^"]+">[^<]+<\/time>/g,
      '<time id="discount-footer-reviewed" datetime="' + day + '">' + short + '</time>');
    versionScripts('docs/discounts.html', ['discounts','discounts-app']);
  }
}
for (const [path, content] of pending) {
  writeFileSync(path, content);
  console.log('Prepared', path);
}
