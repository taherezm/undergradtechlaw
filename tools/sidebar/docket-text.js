// Display copy only. Keep the full CourtListener record intact for the source reader.
const DocketText = (() => {
  'use strict';

  const abbreviations = new Set((
    'AI LLC LLP LP PC PBC PLC PLLC US USA UK IP ADR MDL PACER ECF CM AO FRCP TRO ' +
    'DMCA DOJ SEC FTC PM AM PST PDT EST EDT PDF II III IV VI VII VIII IX NY CA DC IL ' +
    'BMW BMG UMG EMI HBO NBC CNN CBS OAI GP SEIU SAP FCA IOT BTF FALI EU UAB ABA ' +
    'NYP DE FCC SDNY USPTO NDA FOIA DVD MIT IPO IBM ACLU API ITC LBJ JPML CFAA CDAFA ABG EPE'
  ).split(' '));
  const names = {
    OPENAI: 'OpenAI', CHATGPT: 'ChatGPT', NVIDIA: 'Nvidia', WIKIHOW: 'wikiHow',
    XSELL: 'Xsell', SPACEX: 'SpaceX', MICROSOFT: 'Microsoft', ROBLOX: 'Roblox',
    META: 'Meta', ANTHROPIC: 'Anthropic', GOOGLE: 'Google', APPLE: 'Apple',
    SUNO: 'Suno', AMAZON: 'Amazon', PERPLEXITY: 'Perplexity', ZOOM: 'Zoom',
    INC: 'Inc', CORP: 'Corp', LTD: 'Ltd', JR: 'Jr', SR: 'Sr', CO: 'Co',
    PLATFORMS: 'Platforms', MONACO: 'Monaco', WARNER: 'Warner', EVOX: 'Evox'
  };
  const smallWords = /^(?:of|and|for|in|to|by|the|on|with|v|vs)$/i;

  const month = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  function readingDates(text) {
    return text.replace(/\b(0?[1-9]|1[012])\/(0?[1-9]|[12]\d|3[01])\/((?:19|20)\d\d)\b/g,
      (_, m, d, y) => month[Number(m) - 1] + ' ' + Number(d) + ', ' + y);
  }

  function tidy(value) {
    return String(value ?? '')
      .replace(/[\u0000-\u001f\u007f\u00a0\u200b-\u200f\u202a-\u202e\ufeff\ufffd]/g, ' ')
      .replace(/[*_#\x60~|►▶▲▼→←•]+|>{2,}|<{2,}|={2,}|-{3,}/g, ' ')
      .replace(/\s+/g, ' ').replace(/\s+([.,;:!?)])/g, '$1').replace(/\( /g, '(')
      .replace(/[.,]\s*--+/g, '. ').replace(/\s+--+\s+/g, ' ')
      .replace(/\.{2,}/g, '.').replace(/,{2,}/g, ',').replace(/,\./g, '.')
      .replace(/['’]S\b/g, '’s').replace(/([a-z]):(?=[a-z])/gi, '$1: ').trim();
  }

  function displayWord(word, proper) {
    if (abbreviations.has(word)) return word;
    if (Object.hasOwn(names, word)) return names[word];
    return proper && !smallWords.test(word) ? word[0] + word.slice(1).toLowerCase() : word.toLowerCase();
  }

  // Never lowercase the entire line. Preserve mixed-case names, citations and acronyms.
  function caption(value) {
    return tidy(value).replace(/\b[A-Z]{2,}\b/g, w => displayWord(w, true))
      .replace(/^All Defendants\b/i, 'all defendants')
      .replace(/\b(Inc|Corp|Jr|Sr|Ltd|Co)$/, '$1.')
      .replace(/\bX\. AI\b/g, 'X.AI');
  }

  function prose(value) {
    return tidy(value)
      .replace(/(\b[A-Z]\. )([A-Z]{3,})\b/g, (_, initial, w) => initial + displayWord(w, true))
      .replace(/\b[A-Z]{2,}\b/g, w => displayWord(w, false))
      .replace(/\b(?:OpenAi|Openai)\b/g, 'OpenAI')
      .replace(/\b(OpenAI|OAI) (opco|international|corporation|foundation|global|holdings|group)\b/gi,
        (_, org, name) => org + ' ' + (name.toLowerCase() === 'opco' ? 'OpCo' : name[0].toUpperCase() + name.slice(1)))
      .replace(/\b(Inc|Corp|Jr|Co|Ltd)\. (motion|responses?|opposition|oral arguments|replies|hearing|filed by|endorsement)\b/gi,
        (_, title, w) => title + '. ' + w[0].toUpperCase() + w.slice(1))
      .replace(/(^|(?<!\b[A-Za-z]|\b(?:Mr|Mrs|Dr|Ms|No|Hon|Inc|Corp|Jr|Ltd|vs|Dept|Co|St|Fed|Civ|Dist|Cal|Reg|App|Ct))[.!?] +| · )([a-z])/g,
        (s, sep, c) => sep + c.toUpperCase());
  }

  // Administrative data belongs in the original record, not the reading copy.
  function filingText(value) {
    return tidy(value)
      .replace(/^“(.*)”$/, '$1')
      .replace(/\bORDER(?=The\b)/g, 'Order. ')
      .replace(/ActionTo/g, 'action to')
      .replace(/\s*(?:\[err\d+\]|\[+\s*-+\s*\]+|\[(?:entry |dkt\.? )?\d+\s*\])/gi, ' ')
      .replace(/\s*\[(?:Entered:|Filed:|Transferred from ).*$/i, '')
      .replace(/\[([^\]]+)\]/g, '$1').replace(/\s+\/\/\s+/g, '. ')
      .replace(/\(?Attorney (?!Appearance\b)[A-Z][^()]{1,65} added to party [^()]*\(pty:\s*\w+\)\)?/g, '')
      .replace(/\s*(?:Filer argument time:|Counsel withdrawing on behalf of other attorney|Motion and supporting papers to be reviewed|Attorney (?!Appearance\b)[^.()]{2,80} added to party|\(Attorney .+added to party).*$/i, '')
      .replace(/\((?:Receipt\b|Pro Hac Vice Fee|Payment of \$)[^)]*\)/gi, ' ')
      .replace(/\([a-z]{2,6},\)/g, ' ')
      .replace(/\bdefendant\(s\) /gi, '')
      .replace(/,(?=[A-Z])/g, ', ')
      .replace(/\b(?:notice of entry of appearance|notice of attorney appearance)\b/gi, 'Notice of appearance')
      .replace(/\bpro hac vice Added /gi, 'pro hac vice. The court added ')
      .replace(/\b(pro hac vice) \d+ by attorney\b/gi, '$1 by attorney')
      .replace(/([a-z])\) by /g, (s, end, pos, input) => input.slice(0,pos).includes('(') ? s : end + ' by ')
      .replace(/\s+(?:Please visit|Audio and video recordings|All counsel must familiarize)\b[^.]*?(?:website at|available at)\s+https?:.*/i, '')
      .replace(/\b(?:website|available) at\s+https?:\S+/gi, 'online')
      .replace(/\b(?:Total Time in Court|Courtroom Deputy):.*/i, '')
      .replace(/\b(?:[Dd]ocument )?filed by (?=[A-Z])([A-Z]{2,}(?:[ ,]+[A-Z]{2,})+)(?=[. (]|$)/g,
        (_, who) => 'filed by ' + caption(who))
      .replace(/([A-Z]{3,} [A-Z]{3,})(?=,)/g,
        (_, pair, pos, whole) => /\bagainst [^.;]*$/i.test(whole.slice(0, pos)) ? caption(pair) : pair)
      .replace(/\bfiled by in re /gi, 'filed in In re ')
      .replace(/(?:\s*[-–]\s*|\s+)filed by\b/gi, ' filed by')
      .replace(/\s*(?:Associated Cases:|Case\(s\) associated:|Filed in .*?Associated Cases:|Call-in:|Access code:|Dial-in:|https?:\/\/|For Zoom access).*$/i, '')
      .replace(/\s*\bfiling fee previously paid on [\w /,]+?(?= filed by)/gi, ' ')
      .replace(/(?:\s*[\[(](?:Attachments?:|Filed on |Entered:|Transferred from |Modified on )).*$/i, '')
      .replace(/(?:\s+Filed In Associated Cases:|\s+Modified on \d|(?:,?\s+for)?\s+Court Reporter(?:\/Transcriber|:| )|\.?Webinar Access:|\s+For access to the webinar).*$/i, '')
      .replace(/\((?:This is a text.only entry[^)]*|No document[^)]*|Text Only[^)]*|Fee Paid|(?:Filing )?Fee[: $][^)]*|Receipt No[^)]*)\)\.?/gi, ' ')
      .replace(/\b(?:filing )?fee[: ]+\$\s*[\d,.]+[ ,]*/gi, ' ')
      .replace(/\breceipt (?:number|no\.?)[: ]+[\w-]+\.?/gi, ' ')
      .replace(/\b[A-Z]{3,}-\d{7,}\b/g, ' ')
      .replace(/(?:\s*\((?:[a-z0-9]{1,10}(?:,\s*(?:COURT STAFF|Deputy Clerk))?|[A-Za-z.'’ -]+,\s*[A-Za-z.'’ -]+)\)\.?)+\s*$/i, '')
      .replace(/\(\d+ in \d+:\d{2}-[^)]*\)/gi, ' ')
      .replace(/(?<=\d:\d\d-[a-z]{2}-\d{5})(?:-[A-Z]{2,5})+/g, '')
      .replace(/\s*\(clerk qc note:[^)]*\)/gi, ' ')
      .replace(/(\d)(granting|denying)\b/gi, '$1 $2')
      .replace(/\bfiled by(?=[A-Z])/g, 'filed by ')
      .replace(/([a-z]{3,}|\d|[A-Z]{3,})\.(?=[A-Z][a-z]{2,}\b)/g, '$1. ')
      .replace(/\bDocument filed by\s+/gi, 'Filed by ')
      .replace(/\b(?:ECF|Dkt\.?|Docket|Doc\.?|Document)\s*(?:No\.?\s*)?(\d+)\b/gi, 'entry $1')
      .replace(/\(\d{1,5}\) (?=(?:letter |administrative )?(?:motion|stipulation)\b)/gi, '')
      .replace(/\b(granting|denying|terminating|regarding|re:?|to|support of|opposition to) \d{1,3} (?=(?:letter |administrative |amended )?(?:motion|stipulation|complaint|order|letter|notice|declaration|application|brief|request|response)\b)/gi, '$1 ')
      .replace(/\b(?:re: )?stipulation,+ to /gi, 'stipulation to ')
      .replace(/\b(stipulation) \1,+/gi, '$1')
      .replace(/\s+([.,)])/g, '$1').replace(/\s+/g, ' ').replace(/\.\s*\./g, '.')
      .replace(/^[\s:.-]+|[\s:;,–-]+$/g, '').trim();
  }

  // Court titles often mix all caps and title case with already-correct proper names.
  const terms = new Set((
    'Action Administrative Admission Affidavit Against Amend Amended Amici Amicus An And Answer Appear ' +
    'Appearance Appellant Appellee Application Argument As Attorney Attorneys Before Brief Briefing By ' +
    'Case Cause Certificate Certification Certified Change Class Clerk Compel Complaint Complaints ' +
    'Compliance Conference Confidential Confidentiality Consent Consolidated Continue Copies Copyright ' +
    'Corporate Corrected Counsel Curiae Damages Date Deadline Deadlines Declaration Declination Default ' +
    'Defendant Defendants Demand Denying Designated Disclosure Discovery Dismiss Dismissal Dispute ' +
    'Documents Electronic Electronically Enforce Entry Establish Evidence Exceed Executed Execution ' +
    'Exhibit Exhibits Expert Extend Extension File Filed Filing First Following For Form From Further ' +
    'Granting Hac Hearing In Individuals Information Infringement Initial Injunction Intervene Joint ' +
    'Judgment Judicial Jury Leave Letter Limit Limited List Management Matter Memoranda Memorandum ' +
    'Modified Modify Motion Motions Notice Notices Objection Of On Oppose Opposition Or Oral Order Page ' +
    'Paper Papers Parent Partial Parties Patent Pending Petition Plaintiff Plaintiffs Pleading Pleadings ' +
    'Prejudice Preliminary Pretrial Pro Proceed Proceedings Production Proposed Protective Pursuant ' +
    'Questions Reassign Reassignment Record Referral Refile Regarding Rehearing Relate Related ' +
    'Relatedness Relating Relief Reply Report Representation Request Required Reset Resetting Resolution ' +
    'Respond Response Returned Review Schedule Scheduling Seal Sealed Sealing Second Service Set Setting ' +
    'Settlement Statement Status Stay Stipulated Stipulation Stored Submission Subpoena Summary Summons ' +
    'Supplement Supplemental Support Supporting Sur That The Third This Time To Transcript Transfer Trial ' +
    'Cases Hearings Temporary Complete Alternative Consider Interested Parents Affiliates Whether ' +
    'Omitted Requested Issued Trademark Forms Deficiency Law Orders Entered Injunctive Trade Secret ' +
    'Authority Interrogatories Responses Update Noncompliance Deficiencies Resident Miscellaneous ' +
    'Misappropriation Breach Contract ' +
    'Purpose Points Authorities Interim Should Responding Appointment Party Quash Stipulations Vacating ' +
    'Under Vice Voluntary Waiver With Withdraw Withdrawal Written'
  ).trim().split(' '));

  function filingCase(value) {
    return prose(value
      .replace(/\b[A-Z][a-z]+\b/g, w => terms.has(w) ? w.toLowerCase() : w)
      .replace(/\bCLERKS?\s+NOTICE\b/gi, 'Clerk’s notice')
      .replace(/\bAll defendants\b/g, 'all defendants')
      .replace(/\bINC\.S\b/g, 'Inc.’s')
      .replace(/\b(?:on )?(?:RE|Re|re):?\s+/g, 'regarding ')
      .replace(/\bregarding regarding\b/gi, 'regarding')
      .replace(/\bin part \d{1,3} motion/gi, 'in part motion')
      .replace(/\bSoftware & information Industry Association\b/gi, 'Software & Information Industry Association')
      .replace(/\bdeficiency regarding complaint\. action required copyright\/patent\/trademark forms omitted\b/i, 'deficiency. Required copyright, patent or trademark forms were omitted')
      .replace(/\bregarding [\d; ]+application for leave/i, 'regarding an application for leave')
      .replace(/\b(?:\d{1,3} )?application for leave to appear pro hac vice, \d+ application for leave to appear pro hac vice\b/i, 'applications for leave to appear pro hac vice')
      .replace(/\b(opposition\/response|reply) \(regarding ([^()]+)\)/gi, '$1 to the $2')
      .replace(/\bopposition\/response\b/gi, 'response')
      .replace(/\bthe motion to dismiss (amended )?complaint/gi, 'the motion to dismiss the $1complaint')
      .replace(/in-chambers text only order:\s*/gi, 'In-chambers order. ')
      .replace(/\. regarding\s*$/i, '.')
      .replace(/\bregarding that this action be filed as related to/i, 'concerning')
      .replace(/\bregarding stipulation,? to /i, 'to ')
      .replace(/\bset\/reset hearings?:/gi, 'hearing schedule.')
      .replace(/\b(defendants|plaintiffs) time to\b/gi, '$1’ time to')
      .replace(/\brespond to first amended complaint and subsequent briefing schedule\b/i, 'respond to the first amended complaint and the briefing schedule')
      .replace(/\bin regarding\b/gi, 'in re')
      .replace(/\bBMG Rights management\b/g, 'BMG Rights Management')
      .replace(/\bAssociation of corporate counsel\b/g, 'Association of Corporate Counsel')
      .replace(/\bagainst the Suite, Inc/g, 'against The Suite, Inc')
      .replace(/\bagainst the New York Times\b/g, 'against The New York Times')
      .replace(/\bNumber\(s\)/g, 'numbers')
      .replace(/\bextend time respond to\b/i, 'extend the time to respond to')
      .replace(/\bListed filed by\b/gi, 'listed. Filed by'));
  }

  function finish(text) {
    const value = tidy(text).replace(/[,:;.\s-]+$/, '');
    return value ? value + (/[!?]$/.test(value) ? '' : '.') : '';
  }

  // Remove long service lists without cutting the text at a character limit.
  function shortText(text) {
    if (text.length <= 260) return text;
    if (/^notice by .+ of filing opposition to .+whether cases should be related/i.test(text)) return 'A notice records opposition to a motion about whether the cases should be related.';
    if (/^notice by .+certified administrative record\.?$/i.test(text)) return 'A notice concerns the certified administrative record.';
    if (/^sur-reply by plaintiffs .+sur-reply in opposition to motion to dismiss/i.test(text)) return 'The plaintiffs filed a sur-reply opposing the motion to dismiss.';
    if (/^answer to complaint by .+/i.test(text)) return 'An answer to the complaint was filed.';
    if (/^joint stipulation and order staying .+ action:.*all proceedings and deadlines .+ are hereby stayed pending resolution of summary judgment motions/i.test(text)) {
      return 'A joint stipulation and order stays proceedings and deadlines pending decisions on summary judgment motions in related cases.';
    }
    if (/^sealing order granting motion to seal; granting motion to seal/i.test(text)) return 'The court granted multiple motions to seal. The original entry lists the individual motions.';
    if (/^order: in case .+denying.+motion to compel.+granting.+motion to compel/i.test(text)) return 'The order addresses several motions to compel across related cases. The court granted some requests and denied others.';
    if (/^default judgment:.*motion for default judgment is granted\b/i.test(text)) return 'The court granted the motion for default judgment.';
    if (/^notice by .+notice of administrative motion to consider whether cases should be related/i.test(text)) return 'A notice concerns a motion to consider whether the cases should be related.';
    if (/^filing error .+request for issuance of (?:amended )?summons/i.test(text)) return 'The docket flags a filing error in the request for a summons.';
    if (/^clerk.?s notice notifying parties of change in courtroom location/i.test(text)) return 'The clerk notified the parties of a change in courtroom location.';
    if (/^clerk.?s notice re: zoom access/i.test(text)) return 'The clerk provided Zoom access information for a motion hearing.';
    if (/^opinion and order re: (.{3,60}):/i.test(text)) return text.split(':').slice(0,2).join(':');
    const parties = text.match(/^(.{3,210}?)\s+(?:filed by|by|against)\s+(.{140,})/i);
    if (parties && (parties[2].match(/,/g) || []).length >= 6 &&
        !/^(?:order|judgment|opinion|joint stipulation and order)|\b(?:denied|granted|dismissed|modified|moot)\b/i.test(text)) {
      if (/^complaint$/i.test(parties[1])) return 'A complaint was filed.';
      return parties[1].replace(/[,. -]+$/, '');
    }
    const pieces = text.split(/(?<!\b[A-Za-z]|\b(?:Mr|Mrs|Dr|Ms|No|Hon|Inc|Corp|Jr|Ltd|vs|Dept|Co|St|Fed|Civ|Dist|Cal|Reg|App|Ct))\.\s+(?=[A-Z0-9])/);
    let copy = pieces.shift();
    while (pieces.length && copy.length + pieces[0].length < 270) copy += '. ' + pieces.shift();
    // Do not split a citation, quotation or parenthetical in the middle.
    if (/\([^()]*$/.test(copy) || /“[^”]*$/.test(copy) || (copy.match(/"/g) || []).length % 2) return text;
    if (copy.length > 350 && /[;:]/.test(copy)) {
      const clauses = copy.split(/;\s+/);
      if (clauses.length >= 4) return clauses[0] + '. The original entry lists additional details';
    }
    return copy;
  }

  // Recognize common docket forms by their opening words. Do not infer the
  // outcome of a motion from the motion title, a proposed order or a notice.
  function routine(text) {
    let match;
    if (/^(?:disregard\b|erroneously e-filed|filed in error)/i.test(text)) {
      return 'The docket flags this entry as an error.';
    }
    if (/^(?:case opening initial assignment notice|case assigned to|order reassigning case)/i.test(text)) {
      if (/\bJudge Unassigned\b/i.test(text)) return 'The case opened without a judge listed.';
      match = text.match(/(?:assigned to:?|to)\s+((?:Magistrate |District |Chief )*Judge [^:]+?)(?:(?<!\b[A-Z])\.(?: |$)|$)/i);
      if (match && match[1].length < 75) {
        return 'The case was ' + (/reassign/i.test(text) ? 'reassigned' : 'assigned') + ' to ' + match[1] + '.';
      }
    }
    if (/^clerk.?s notice of impending reassignment/i.test(text)) return 'The clerk gave notice that the case would be reassigned to a district judge.';
    if (/^report on the filing or determination .+regarding \(cc:/i.test(text)) return 'A report on the filing or disposition of the case was recorded.';
    if (/^notice of appearance or withdrawal of counsel:/i.test(text)) {
      match = text.match(/adding (.{2,80}?) as counsel of record for (.{2,90}?) for the reason/i);
      if (match) return caption(match[1]) + ' was added as counsel of record for ' + caption(match[2]);
    }
    if (/^notice of deficiency in electronically filed pro hac vice application/i.test(text)) return 'The court flagged a problem with an application to appear as counsel.';
    if (/^note to out of state attorneys/i.test(text)) return 'The court provided instructions for attorneys from outside the state.';
    if (/^report to the register of copyrights for copyright number/i.test(text)) return 'A copyright report was recorded for the Register of Copyrights.';
    if (/^notice to counsel\/self-represented parties:.*responsible for serving/i.test(text)) return 'The court provided instructions for serving the opening documents on all parties.';
    match = text.match(/^stipulation to extend (?:defendant )?.+? (?:time|deadline) to (.+?) filed by (.{1,65})$/i);
    if (match && !/other|proposed|oppos|disput/i.test(text)) {
      const party = match[2].replace(/,?\s+Inc\.?$/i, '');
      const stem = text.split(/ (?:time|deadline) to /i)[0].replace(/^stipulation to extend (?:defendant )?/i, '').replace(/['’]s$/i, '');
      if (party && stem.replace(/,?\s+Inc\.?$/i, '').toLowerCase() === party.toLowerCase()) {
        const purpose = filingCase(match[1]).replace(/^[A-Z]/, c => c.toLowerCase())
          .replace(/^respond to amended complaint/i, 'respond to the amended complaint');
        return caption(party) + ' filed a stipulation seeking more time to ' + purpose;
      }
    }
    if (/^case designated ECF/i.test(text)) return 'The court designated the case for electronic filing.';
    if (/^civil case terminated\b/i.test(text)) return 'The court marked the civil case closed.';
    if (/^proposed summons\.?$/i.test(text)) return 'A proposed summons was filed.';
    if (/^order granting letter motion to file amicus brief; granting letter motion to file amicus brief/i.test(text)) {
      return 'The court granted multiple requests to file amicus briefs. The original entry lists the individual motions.';
    }
    if (/^notice of filing of official transcript\b/i.test(text)) return 'The court gave notice that an official transcript was filed.';
    if (/^transcript order for proceedings held on\b/i.test(text)) return text.replace(/^transcript order for/i, 'A transcript was requested for');
    if (/^pro hac vice fee - credit card payment received/i.test(text)) return 'The court recorded payment of the attorney admission fee.';
    if (/^civil cover sheet\b/i.test(text)) return 'A civil cover sheet was filed.';
    if (/^ADR certification .*discussion of ADR/i.test(text)) return 'A certification was filed about discussion of alternative dispute resolution options.';
    if (/^consent\/declination to proceed before/i.test(text)) return 'A form was filed indicating whether a party consented to proceedings before a magistrate judge.';
    if (/^notice, consent and referral forms/i.test(text)) return 'The docket lists forms for consent and referral to a magistrate judge.';
    if (/^AO 121 form copyright.*submitted/i.test(text)) return 'A copyright case report was submitted on Form AO 121.';
    if (/^report on the filing or determination.*copyright/i.test(text)) return 'The docket lists a report about the copyright case.';
    if (/^notice regarding pro hac vice motion/i.test(text)) return 'The clerk issued a notice about a request for an attorney to appear in this case.';
    if (/^notice to attorney regarding (deficient|party modification|civil\. case opening)/i.test(text)) {
      const subject = text.split(/\.\s+Notice to/i)[0].replace(/^notice to attorney regarding /i, '');
      if (/^party modification/i.test(subject)) return 'The clerk notified counsel of a change to the party information.';
      if (/^civil\. case opening/i.test(subject)) return 'The clerk notified counsel of a correction to the case opening information.';
      if (subject.length < 90) return 'The clerk flagged a problem with the ' + subject.replace(/^deficient /i, '').toLowerCase() + '.';
    }
    match = text.match(/^notice of appearance (?:filed )?by (.{2,90}?) on behalf of (.+)/i);
    if (match && !/err(?:or|oneous)|deficien/i.test(text)) {
      return caption(match[1]) + ' filed a notice of appearance' +
        (match[2].length <= 105 ? ' on behalf of ' + caption(match[2]) : '');
    }
    match = text.match(/^(?:electronic )?summons issued as to (.+)$/i);
    if (match) return 'The court issued a summons' + (match[1].length < 125 ? ' for ' + caption(match[1]) : '');
    match = text.match(/^summons returned executed by .+?\. (.+?) served on (.+)$/i);
    if (match && match[1].length < 110) return 'The return of service lists ' + caption(match[1]) + ' as served on ' + match[2];
    match = text.match(/^(certificate of interested entities|corporate disclosure statement) (?:filed )?by (.+)/i);
    if (match) {
      const subject = match[1].toLowerCase();
      return match[2].length < 100 ? caption(match[2]) + ' filed a ' + subject : 'A ' + subject + ' was filed.';
    }
    match = text.match(/^motion for (?!leave\b)(.{2,60}) to appear pro hac vice\b/i);
    if (match && !/deficien|error/i.test(text)) return 'A motion sought permission for ' + caption(match[1]) + ' to appear as counsel in this case.';
    match = text.match(/^(amended )?motion for leave to appear (?:in )?pro hac vice\b/i);
    if (match && !/deficien|error/i.test(text)) {
      const name = text.match(/pro hac vice for (.+?) filed by/i);
      return (match[1] ? 'An amended motion' : 'A motion') + ' sought permission for ' +
        (name ? caption(name[1]) : 'an attorney') + ' to appear as counsel in this case.';
    }
    match = text.match(/^(?:initial case management scheduling order|clerk.?s notice).*?case management statement due (?:by )?([\d/]+)\. initial case management conference set for ([\d/]+)/i);
    if (match) return 'The case management statement was due by ' + match[1] + '. The initial conference was set for ' + match[2] + '.';
    match = text.match(/^clerk.?s notice setting zoom hearing.*?hearing regarding (entry \d+) is set for ([\d/]+)/i);
    if (match) return 'The clerk scheduled a Zoom hearing for ' + match[2] + ' concerning ' + match[1] + '.';
    match = text.match(/^(?:amended )?transcript of proceedings held on (.*)/i);
    if (match) return 'The docket lists ' + (/^amended/i.test(text) ? 'an amended' : 'a') + ' transcript of the proceedings held on ' + match[1];
    return orderOrComplaint(text);
  }

  // Restrict outcome wording to explicit, unqualified decisions.
  function orderOrComplaint(text) {
    let match;
    match = text.match(/^order(?: by ([^:]+?))? (granting|denying) (motion to dismiss|stipulation)\.?(?: signed by (.+?) on [a-z\d ,/]+\.?)?$/i);
    if (match && !/in part|without prejudice|as moot|proposed|vacat|partial|except|modif/i.test(text)) {
      const judge = match[1] || match[4] || 'The court';
      return caption(judge) + (/grant/i.test(match[2]) ? ' granted' : ' denied') + ' the ' + match[3].toLowerCase();
    }
    match = text.match(/^stipulation and order regarding (.+?) by (Judge [^:]+): granting stipulation\. (.+)/i);
    if (match) return match[2] + ' approved the stipulation regarding ' + filingCase(match[1]).replace(/^Defendant /, '') + '. ' + filingCase(match[3]);
    match = text.match(/^order(?:\. signed [\d/]+)?(?: signed)? by (.+?)(?: on [\d/]+)? granting motion for pro hac vice (?:for |as to )(?:attorney )?([a-z. ’'-]+)$/i);
    if (match && match[1].length < 65) return caption(match[1]) + ' granted ' + caption(match[2].replace(/\.$/, '')) + ' permission to appear as counsel in this case.';
    match = text.match(/^order granting motion for pro hac vice (?:as to |for )(?:attorney )?(.+?)\. signed by (Judge .+?)(?: on [\d/]+)?\.?$/i);
    if (match && match[1].length < 60) return match[2] + ' granted ' + caption(match[1]) + ' permission to appear as counsel in this case.';
    match = text.match(/^complaint against (.{1,80}?)\.? filed by (.{1,110}?)\.?$/i);
    if (match) return caption(match[2]) + ' filed a complaint against ' + caption(match[1]);
    return '';
  }

  function entry(item) {
    if (item.summary && item.summary_method !== 'excerpt' && !/^“/.test(item.summary)) return readingDates(prose(item.summary));
    const text = filingText(item.raw_text || item.summary || '');
    const note = routine(text);
    const copy = note ? prose(note) : filingCase(shortText(text));
    return readingDates(finish(copy)) || 'The original docket entry is available for review.';
  }

  function card(item) {
    const brief = item.brief || {};
    const focus = (item.docket_entries || []).find(e => String(e.entry_number) === String(brief.focus));
    const summary = item.plain_language_summary || '';
    if (brief.method === 'excerpt' && focus) {
      const lead = summary.match(/^[A-Z][a-z]+ \d{1,2}, \d{4} · /);
      return (lead ? lead[0] : '') + entry(focus);
    }
    if (brief.method === 'metadata') {
      const filed = summary.split(' · ').pop();
      return filed !== summary ? 'Filed on ' + filed : prose(summary);
    }
    return prose(summary);
  }

  return { caption, prose, entry, card };
})();
if (typeof module !== 'undefined') module.exports = DocketText;
