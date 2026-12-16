const test = require('node:test');
const assert = require('node:assert/strict');
const text = require('../tools/litigation-tracker/docket-text.js');
const cases = require('../tools/litigation-tracker/cases.json');
const read = raw_text => text.entry({ raw_text, summary_method: 'excerpt' });

test('Clerk markup, staff initials and system timestamps stay out of the reading copy', () => {
  const raw = '>>>***ORDER DENYING 35 MOTION TO DISMISS.*** (js, COURT STAFF) (Entered: 10/09/2026)';
  const item = Object.freeze({ raw_text: raw, summary_method: 'excerpt', summary: '“>>>***ORDER…”' });
  assert.equal(text.entry(item), 'The court denied the motion to dismiss.');
  assert.equal(item.raw_text, raw);
  assert.equal(text.card({ brief: { method: 'excerpt', focus: 35 }, plain_language_summary: 'Oct 9, 2026 · “ORDER…”',
    docket_entries: [{ ...item, entry_number: '35' }] }), 'Oct 9, 2026 · The court denied the motion to dismiss.');
});

test('Captions and acronyms keep normal capitalization', () => {
  assert.equal(text.caption('ABG EPE IP LLC v. Anthropic PBC'), 'ABG EPE IP LLC v. Anthropic PBC');
  assert.equal(text.caption('WYOMING TECHNOLOGY LICENSING, LLC v. BMW OF NORTH AMERICA, LLC'),
    'Wyoming Technology Licensing, LLC v. BMW of North America, LLC');
  assert.equal(text.caption('wikiHow, Inc. v. OpenAI , Inc.'), 'wikiHow, Inc. v. OpenAI, Inc.');
  assert.equal(read('NOTICE OF APPEARANCE BY LEE SMITH ON BEHALF OF OPENAI, INC.'),
    'Lee Smith filed a notice of appearance on behalf of OpenAI, Inc.');
  assert.equal(read('NOTICE of Attorney Appearance by Jun Zheng on behalf of Tesla Inc.. Attorney Jun Zheng added to party Tesla Inc.(pty:res) (Zheng, Jun)'),
    'Jun Zheng filed a notice of appearance on behalf of Tesla Inc.');
});

test('Dates, judge names and legal references survive cleanup', () => {
  assert.equal(read('CASE ASSIGNED TO Judge Ann M. Smith. Instructions to follow.'), 'The case was assigned to Judge Ann M. Smith.');
  assert.match(read('ORDER VACATING March 9, 2026 order without prejudice.'), /March 9, 2026 order without prejudice/);
  assert.match(read('NOTICE re: 17 U.S.C. § 508 on 6/9/2026.'), /17 U\.S\.C\. § 508 on June 9, 2026/);
  assert.match(read('ORDER regarding Rule 12 Motion to Dismiss.'), /Rule 12 motion/);
});

test('Do not promote a proposed order, request or qualified decision to an outright ruling', () => {
  assert.match(read('***[PROPOSED] ORDER GRANTING 12 MOTION TO DISMISS'), /^Proposed order/);
  assert.match(read('MOTION TO DISMISS FILED BY OPENAI, INC.'), /^Motion to dismiss/);
  assert.match(read('ORDER GRANTING IN PART AND DENYING IN PART 42 MOTION TO DISMISS WITHOUT PREJUDICE.'),
    /granting in part and denying in part .*without prejudice/);
  assert.match(read('ORDER denying 24 motion to dismiss as moot.'), /denying motion to dismiss as moot/);
  assert.match(read('***FILED IN ERROR*** ORDER GRANTING MOTION TO DISMISS'), /error/);
});

test('Use approved prose where available', () => {
  const sentence = 'The court denied the request. The motion remains pending.';
  assert.equal(text.entry({summary:sentence, summary_method:'claude', raw_text:'ORDER FILED'}), sentence);
});

test('Every published case and filing has a readable display without mutating the source', () => {
  const snapshot = JSON.stringify(cases);
  for (const c of cases) {
    assert.ok(text.card(c));
    assert.ok(text.caption(c.name));
    for (const e of c.docket_entries) {
      const copy = text.entry(e);
      assert.ok(copy.trim(), c.id);
      assert.doesNotMatch(copy, /[*_#►▶]|>>|(?:COURT STAFF|CourtListener ID|RECEIPT NUMBER)|\b(?:ORDER|NOTICE|MOTION|COMPLAINT)\b/);
      assert.doesNotMatch(copy, /^(?:Notice of|Order by|Motion to)\.$/i);
    }
  }
  assert.equal(JSON.stringify(cases), snapshot);
});
