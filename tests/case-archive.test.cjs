const test = require('node:test');
const assert = require('node:assert/strict');
const CaseArchive = require('../tools/litigation-tracker/case-archive.js');
const { render } = require('./tracker-page.cjs');
const cases = require('../tools/litigation-tracker/cases.json');
const docket = id => cases.find(c => c.courtlistener_docket_id === id);
const entry = (number, text, date = '2026-07-14') =>
  ({ entry_number: String(number), raw_text: text, date, significance: 'minor_update' });
const suit = (...entries) => ({
  id: 'example', name: 'Doe v. Example', status: 'active', docket_entries: entries,
  courtlistener_docket_id: '900', docket_number: '1:26-cv-00900'
});
function closed(record) {
  const end = { ...entry(90, 'Civil Case Terminated.', '2026-09-30'), significance: 'case_resolved' };
  return { ...record, status: 'resolved', brief: { status_ref: '90' }, docket_entries: [...record.docket_entries, end] };
}

test('index and archive load ten at a time and collapse to the first ten without changing totals', async () => {
  const rows = Array.from({ length: 23 }, (_, i) => ({
    ...suit(), id: 'case-' + i, courtlistener_docket_id: String(100 + i),
    key_rulings: [entry(1, 'Order. This case is stayed.')]
  }));
  const { elements: ui } = await render(rows);
  for (const prefix of ['case', 'archive']) {
    if (prefix === 'archive') {
      ui['archive-title'].click();
      ui['filter-rulings'].click();
    }
    const list = ui[prefix + '-list'];
    const more = ui[prefix + '-more'];
    const less = ui[prefix + '-less'];
    const first = list.children.map(card => card.id);
    assert.equal(first.length, 10);
    assert.equal(less.hidden, true);
    more.click();
    assert.equal(list.childElementCount, 20);
    assert.equal(more.hidden, false);
    more.click();
    assert.equal(new Set(list.children.map(card => card.id)).size, 23);
    assert.equal(more.hidden, true);
    less.click();
    assert.deepEqual(list.children.map(card => card.id), first);
    assert.equal(ui['stat-active'].textContent, 23);
    assert.equal(ui['stat-rulings'].textContent, 23);
  }
});

test('the archive reads the published index, preserves open rulings and scopes subpoena closures', async () => {
  const before = JSON.stringify(cases);
  const { elements: ui, window } = await render(cases);
  assert.equal(ui['archive-panel'].hidden, true);
  ui['archive-title'].click();
  assert.equal(window.location.hash, '#archive');
  assert.equal(ui['case-panel'].hidden, true);
  assert.equal(ui['archive-title']['aria-selected'], 'true');
  for (let shown = 10; shown < ui['resolved-count'].textContent; shown += 10) ui['archive-more'].click();
  const resolved = ui['archive-list'].children;
  for (const id of ['72379655', '75052983', '73517096']) {
    assert.ok(resolved.some(row => row.card.includes(docket(id).courtlistener_url)));
  }
  for (const id of ['74958474', '74659885']) {
    assert.ok(!resolved.some(row => row.card.includes(docket(id).courtlistener_url)));
  }
  const dates = resolved.map(row => row.card.match(/datetime="([^"]+)"/)[1]);
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.equal(ui['resolved-count'].textContent, resolved.length);
  ui['filter-rulings'].click();
  const rulings = cases.flatMap(c => c.key_rulings);
  assert.equal(window.location.hash, '#archive/rulings');
  assert.equal(ui['stat-rulings'].textContent, rulings.length);
  assert.equal(ui['rulings-count'].textContent, rulings.length);
  assert.equal(ui['archive-list'].children.length, Math.min(rulings.length, 10));
  ui['case-index-title'].click();
  assert.equal(ui['case-panel'].hidden, false);
  assert.equal(window.location.hash, '');
  assert.equal(JSON.stringify(cases), before);
});

test('Settled appears with the first confirmed settlement and disappears if the evidence is removed', async () => {
  const open = suit(entry(1, 'COMPLAINT'));
  const agreed = suit(...open.docket_entries, entry(2, 'Notice of settlement of the entire case.'));
  const { elements: ui, refresh } = await render([open], '#archive');
  assert.equal(ui['filter-settled'].hidden, true);
  assert.equal(ui['filter-resolved'].hidden, false);
  assert.equal(ui['filter-rulings'].hidden, false);
  ui['filter-rulings'].click();
  await refresh([agreed]);
  assert.equal(ui['filter-settled'].hidden, false);
  assert.equal(ui['settled-count'].hidden, false);
  assert.equal(ui['settled-count'].textContent, 1);
  assert.equal(ui['filter-rulings']['aria-pressed'], 'true');
  await refresh([open]);
  assert.equal(ui['filter-settled'].hidden, true);
});

test('an open archive picks up new settlement evidence automatically and keeps its selected filter', async () => {
  const open = suit(entry(1, 'COMPLAINT'), entry(2, 'NOTICE OF SETTLEMENT CONFERENCE.'));
  const { elements: ui, refresh } = await render([open], '#archive/settled');
  assert.equal(ui['filter-settled'].hidden, false);
  assert.equal(ui['settled-count'].hidden, true);
  assert.equal(ui['settled-count'].textContent, 0);
  assert.match(ui['archive-list'].innerHTML, /No confirmed settlements/);
  const agreed = suit(...open.docket_entries, entry(3, 'Joint notice. The parties have settled all claims in this action.'));
  await refresh([agreed]);
  assert.equal(ui['filter-settled']['aria-pressed'], 'true');
  assert.equal(ui['settled-count'].hidden, false);
  assert.equal(ui['settled-count'].textContent, 1);
  assert.equal(ui['resolved-count'].textContent, 0);
  assert.equal(ui['stat-active'].textContent, 1);
  const [card] = ui['archive-list'].children;
  assert.match(card.card, /Settlement recorded/);
  card.source.click();
  assert.match(ui['source-records'].innerHTML, /^<h3[^>]+>Archive entry<\/h3><div[^>]+data-ref="3"/);
  assert.equal(ui['source-records'].innerHTML.match(/data-ref=/g).length, 3);
  await refresh([closed(agreed)]);
  assert.equal(ui['settled-count'].textContent, 1);
  assert.equal(ui['resolved-count'].textContent, 1);
  assert.equal(ui['stat-active'].textContent, 0);
  await refresh([open]);
  assert.equal(ui['resolved-count'].textContent, 0);
  assert.equal(ui['settled-count'].textContent, 0);
  assert.match(ui['archive-list'].innerHTML, /No confirmed settlements/);
  ui['filter-resolved'].click();
  assert.equal(ui['filter-settled'].hidden, true);
});

test('only explicit whole-case settlement evidence qualifies, never a summary or closure alone', () => {
  const ambiguous = [
    'Notice of voluntary dismissal.', 'NOTICE OF SETTLEMENT CONFERENCE AND SETTLEMENT CONFERENCE ORDER.',
    'Order referring this action to mediation.', 'Notice of partial settlement as to one defendant.',
    'Joint notice. The parties have settled all claims against one defendant.',
    'Notice. If the parties have settled this case, file a stipulation.',
    'Order directing the parties to report whether this case is settled.',
    'Notice. The parties have settled this case in principle.',
    'Proposed order. This case is settled.', 'Notice. The parties have not settled all claims.'
  ];
  for (const text of ambiguous) {
    const row = closed(suit({ ...entry(1, text), summary: 'The parties settled all claims.' }));
    row.procedural_posture = 'Settled';
    assert.equal(CaseArchive.build([row], new Set()).settled.length, 0, text);
  }
  const first = entry(1, 'Notice of settlement of the entire case.');
  const last = entry(2, 'Order. This case is dismissed with prejudice pursuant to settlement.', '2026-08-12');
  assert.equal(CaseArchive.build([suit(first)], new Set()).settled[0].entry, first);
  assert.equal(CaseArchive.build([suit(first, last)], new Set()).settled[0].entry, last);
});

test('only the current docket supplies closure and a later subpoena motion does not hide a lawsuit', async () => {
  const sending = closed(docket('74915508'));
  const receiving = { ...docket('75500386'), status: 'active' };
  const { elements: ui, refresh } = await render([sending, receiving], '#archive');
  assert.equal(ui['resolved-count'].textContent, 0);
  await refresh([sending, closed(receiving)]);
  assert.equal(ui['resolved-count'].textContent, 1);
  assert.ok(ui['archive-list'].children[0].card.includes(receiving.courtlistener_url));
  const civil = closed(suit(entry(1, 'Complaint'), entry(15, 'Motion to quash subpoena.')));
  const ancillary = closed(suit(entry(1, 'Motion to compel compliance with a subpoena.')));
  assert.deepEqual(CaseArchive.build([civil, ancillary], new Set()).resolved.map(e => e.record), [civil]);
});

test('a closed subpoena is still readable in the index and leaves its main suit out of Resolved', async () => {
  const main = { ...docket('74812464'), status: 'active' };
  const subpoena = docket('74958474');
  const { elements: ui, cards, count } = await render([main, subpoena], '#archive');
  assert.equal(count, 1);
  assert.equal(cards.length, 2);
  assert.ok(cards.some(row => row.card.includes(subpoena.courtlistener_url)));
  assert.equal(ui['resolved-count'].textContent, 0);
  assert.match(ui['archive-list'].innerHTML, /No closed lawsuits yet/);
});

test('each ruling has its own date, event text and source even on the same still-open docket', async () => {
  const record = suit(entry(4, 'Order. This case is stayed.'), entry(8, 'Order. Stay lifted.', '2026-08-10'));
  record.key_rulings = record.docket_entries.map(e => ({ ...e, description: 'Ruling' }));
  record.plain_language_summary = 'Unrelated later development.';
  const { elements: ui } = await render([record], '#archive/rulings');
  const [latest, earlier] = ui['archive-list'].children;
  assert.notEqual(latest.id, earlier.id);
  assert.match(latest.card, /August 10, 2026/);
  assert.match(earlier.card, /July 14, 2026/);
  assert.doesNotMatch(latest.card, /Unrelated later development/);
  earlier.source.click();
  assert.equal(ui['source-records'].innerHTML.match(/data-ref="(\d+)"/)[1], '4');
  assert.equal(ui['stat-active'].textContent, 1);
  assert.equal(ui['stat-rulings'].textContent, 2);
});
