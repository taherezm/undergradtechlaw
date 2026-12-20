const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const DocketText = require('../tools/litigation-tracker/docket-text.js');
const cases = require('../tools/litigation-tracker/cases.json');
const html = fs.readFileSync(require.resolve('../tools/litigation-tracker/index.html'), 'utf8');
const script = html.match(/<script>\s*(document\.addEventListener\('DOMContentLoaded'[\s\S]*?)<\/script>/)[1];
const docket = id => cases.find(c => c.courtlistener_docket_id === id);

// Run the page's real refresh, statistics, card and source-reader code. Capture
// the rendered HTML and the click handlers without a browser dependency.
async function render(rows) {
  const elements = {};
  const cards = [];
  let ready;
  const document = {
    addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; },
    getElementById(id) {
      return elements[id] ??= {
        childElementCount: 0, addEventListener() {}, replaceChildren() {}, appendChild() {},
        querySelector() { return null; }, showModal() {}
      };
    },
    createElement(tag) {
      assert.equal(tag, 'template');
      return {
        content: { querySelectorAll() { return cards; } },
        set innerHTML(markup) {
          for (const [card, id] of markup.matchAll(/<article [^>]*data-case-id="([^"]+)"[\s\S]*?<\/article>/g)) {
            const source = { addEventListener(name, fn) { this[name] = fn; } };
            cards.push({
              id, card, source, addEventListener() {}, getAttribute() { return id; },
              querySelector(selector) {
                if (selector === '.case-toggle') return { addEventListener() {} };
                return selector === '.source-link' && card.includes('class="source-link"') ? source : null;
              }
            });
          }
        }
      };
    }
  };
  vm.runInNewContext(script, {
    document, DocketText, URL, window: { setInterval() {} },
    fetch: async () => ({ ok: true, json: async () => rows.slice() }),
    console: { warn(message, error) { throw error; } }
  });
  await ready();
  return { count: Number(elements['stat-active'].textContent), cards, elements };
}

test('Emmerich counts once and both courts retain their links and complete histories', async () => {
  const pair = [docket('74915508'), docket('75500386')].map(c => ({ ...c, status: 'active' }));
  const snapshot = JSON.stringify(pair);
  const { count, cards, elements } = await render(pair);
  assert.equal(count, 1);
  assert.equal(cards.length, 2);
  for (const row of pair) {
    const { card, source } = cards.find(c => c.id === row.id);
    assert.ok(card.includes('href="' + row.courtlistener_url + '"'));
    assert.ok(card.includes(row.docket_number));
    assert.ok(card.includes('View original entries'));
    source.click();
    const records = elements['source-records'].innerHTML;
    const refs = Array.from(records.matchAll(/data-ref="([^"]+)"/g), m => m[1]);
    assert.deepEqual(refs.sort(), row.docket_entries.map(e => e.entry_number).sort());
  }
  assert.equal(JSON.stringify(pair), snapshot);
});

test('the receiving docket controls the count, including stays and closure', async () => {
  const sender = { ...docket('74915508'), status: 'active' };
  const receiver = docket('75500386');
  for (const [status, count] of [['stayed', 1], ['resolved', 0]]) {
    assert.equal((await render([{ ...receiver, status }, sender])).count, count);
  }
});

test('matching captions and parties alone do not combine two open dockets', async () => {
  const base = {
    name: 'Doe v. Example', parties: { plaintiff: 'Doe', defendant: 'Example' },
    court: 'District Court, D. Oregon', status: 'active', docket_entries: []
  };
  const a = { ...base, id: 'a', courtlistener_docket_id: '123', docket_number: '1:26-cv-00301' };
  const b = { ...base, id: 'b', courtlistener_docket_id: '124', docket_number: '1:26-cv-00302' };
  assert.equal((await render([a, b])).count, 2);
  assert.equal((await render([a, { ...b, status: 'resolved' }])).count, 1);
});

test('the closed UMG v. Suno subpoena proceeding leaves the main lawsuit open', async () => {
  const main = { ...docket('74812464'), status: 'active' };
  const subpoena = { ...docket('74958474'), status: 'resolved' };
  assert.match(subpoena.docket_entries.find(e => e.entry_number === '18').raw_text, /Quash Deposition Subpoena/);
  assert.equal((await render([subpoena, main])).count, 1);
  assert.equal((await render([main, { ...subpoena, status: 'active' }])).count, 2);
});

test('multi-hop transfers follow the terminal docket and incomplete or conflicting chains stay separate', async () => {
  function row(id, to, status = 'active') {
    return {
      id, courtlistener_docket_id: id, name: 'Case ' + id, status,
      docket_entries: [{ entry_number: '1' }, { entry_number: '2' }],
      case_transfer: to && { to_docket_id: to, order_entry: '2', receipt_entry: '1' }
    };
  }
  const a = row('1', '2'), b = row('2', '3'), c = row('3');
  assert.equal((await render([b, c, a])).count, 1);
  assert.equal((await render([a, b, { ...c, status: 'resolved' }])).count, 0);
  assert.equal((await render([a, b])).count, 2);
  assert.equal((await render([a, row('2', '1')])).count, 2);
  assert.equal((await render([a, row('2'), row('3', '2')])).count, 3);
  assert.equal((await render([a, row('2'), row('2')])).count, 3);
  assert.equal((await render([a, { ...row('2'), docket_entries: [] }])).count, 2);
});
