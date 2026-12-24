const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const read = path => fs.readFileSync(require.resolve('../' + path), 'utf8');
const sidebar = '/tools/sidebar/';
const canonical = 'https://www.undergradtechlaw.org' + sidebar;

test('the Tools link, sitemap and social previews point to Sidebar', () => {
  assert.ok(read('tools/index.html').includes(`href="${sidebar}"`));
  assert.ok(read('sitemap.xml').includes(`<loc>${canonical}</loc>`));
  for (const path of ['tools/sidebar/index.html', 'tools/litigation-tracker/index.html']) {
    const page = read(path);
    assert.ok(page.includes(`rel="canonical" href="${canonical}"`));
    assert.ok(page.includes(`property="og:url" content="${canonical}"`));
  }
});

test('legacy bookmarks keep filters and query strings without adding a history entry', () => {
  const page = read('tools/litigation-tracker/index.html');
  const script = page.match(/<script>([\s\S]*?)<\/script>/)[1];
  for (const [search, hash] of [['', ''], ['?ref=utl', '#archive/rulings']]) {
    const targets = [];
    const location = { search, hash, replace: url => targets.push(url) };
    vm.runInNewContext(script, { window: { location } });
    assert.deepEqual(targets, [sidebar + search + hash]);
  }
  assert.ok(page.includes(`<noscript><meta http-equiv="refresh" content="0; url=${sidebar}">`));
});
