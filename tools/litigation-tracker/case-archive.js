// Build the archive from the same published snapshot as the Case Index.
// Events belong to their source dockets. Never join records by caption.
const CaseArchive = (function () {
  'use strict';

  function ancillary(record) {
    if (/-mc-/i.test(record.docket_number)) return true;
    // Some standalone subpoena proceedings receive ordinary civil numbers.
    // A later subpoena motion in a civil lawsuit does not change its scope.
    return (record.docket_entries || []).some(entry =>
      String(entry.entry_number) === '1' &&
      /^(?:(?:emergency|expedited|miscellaneous|non-party|joint) )*(?:motion|petition|application)\b.{0,130}\bsubpoenas?\b/i
        .test(String(entry.raw_text || '').replace(/\s+/g, ' ').trim()));
  }

  // Match an affirmative statement about the whole suit. Stop at a boundary
  // so "settled all claims against one defendant" cannot match "all claims".
  const confirmations = [
    /\b(?:this|the) (?:entire )?(?:case|action|matter) (?:has (?:been )?|is )settled(?: in (?:full|its entirety))?(?=[.,;()]|$)/i,
    /\b(?:the|all) parties (?:have )?settled (?:all claims(?: in this (?:case|action))?|(?:this|the) (?:entire )?(?:case|action|matter))(?=[.,;()]|$)/i,
    /\b(?:the|all) parties (?:have )?reached a (?:full )?settlement (?:of|resolving) (?:all claims|(?:this|the) (?:entire )?(?:case|action))(?=[.,;()]|$)/i,
    /^(?:joint )?notice of (?:full )?settlement of (?:the )?(?:entire (?:case|action)|all claims)(?=[.,;()]| filed by |$)/i,
    /\b(?:this|the) (?:case|action) is (?:hereby )?dismissed(?: with prejudice)? (?:pursuant to|following) (?:the parties['’] |a )?settlement(?: agreement)?(?=[.,;()]|$)/i
  ];

  function fullSettlement(entry) {
    // Never use generated summaries, a conference or a dismissal alone.
    const raw = String(entry.raw_text || '').replace(/\s+/g, ' ').trim();
    if (!/\bsettl/i.test(raw)) return false;
    if (!/^(?:(?:joint|text|minute|electronic|final|stipulated) )*(?:order|notice|judgment|entry|civil minutes|stipulation|status report)\b/i.test(raw)) return false;
    if (/\b(?:proposed|preliminary|conditional|tentative|potential|conference|in principle|subject to|pending approval|whether|if|unless|should|would)\b/i.test(raw)) return false;
    if (/\b(?:partial(?:ly)?|as to|in part|only|except|related case|other action|remaining claims|limited to)\b/i.test(raw)) return false;
    if (/\b(?:not|no|withdrawn|vacated|in error|failed|denying|denied|alleged|disputed|rescinded)\b/i.test(raw)) return false;
    return confirmations.some(pattern => pattern.test(raw));
  }

  function newest(a, b) {
    return String(b.date || '').localeCompare(String(a.date || ''));
  }

  function build(records, superseded) {
    const groups = { resolved: [], settled: [], rulings: [] };
    for (const record of records) {
      const entries = record.docket_entries || [];
      // Rulings are events, including decisions before a transfer or closure.
      for (const ruling of record.key_rulings || []) {
        const entry = entries.find(e => String(e.entry_number) === String(ruling.entry_number)) || ruling;
        groups.rulings.push({ record, entry, date: ruling.date, label: ruling.description || 'Significant ruling' });
      }
      if (superseded.has(record) || ancillary(record)) continue;

      const brief = record.brief || {};
      const closure = entries.find(e => e.significance === 'case_resolved' &&
        String(e.entry_number) === String(brief.status_ref));
      if (record.status === 'resolved' && closure) {
        // A later filing may have changed the current brief. Only reuse it
        // when it describes this closure, not a different docket event.
        const describesClosure = ['resolved', 'judgment'].includes(brief.stage) &&
          (brief.refs || []).some(ref => String(ref) === String(closure.entry_number));
        groups.resolved.push({
          record, entry: closure, date: closure.date,
          label: (describesClosure && brief.label) || 'Docket closed',
          summary: describesClosure && brief.method !== 'excerpt' && brief.development
        });
      }

      // A confirmed agreement can precede the clerk closing the docket.
      // Do not change the polling status or the Open Cases calculation.
      const settlement = entries.filter(fullSettlement).sort(newest)[0];
      if (settlement) {
        groups.settled.push({ record, entry: settlement, date: settlement.date, label: 'Settlement recorded' });
      }
    }
    Object.values(groups).forEach(events => events.sort(newest));
    return groups;
  }

  return { build };
})();
if (typeof module !== 'undefined') module.exports = CaseArchive;
