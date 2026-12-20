const assert = require('node:assert/strict');
const CaseArchive = require('../tools/litigation-tracker/case-archive.js');
const fs = require('node:fs');
const vm = require('node:vm');
const DocketText = require('../tools/litigation-tracker/docket-text.js');
const html = fs.readFileSync(require.resolve('../tools/litigation-tracker/index.html'), 'utf8');
const script = html.match(/<script>\s*(document\.addEventListener\('DOMContentLoaded'[\s\S]*?)<\/script>/)[1];
// Run the page's real refresh, statistics, card and source-reader code. Capture
// the rendered HTML and the click handlers without a browser dependency.
async function render(rows, hash = '') {
  const elements = {};
  const location = new URL('https://example.com/tools/litigation-tracker/' + hash);
  let ready, timer, now = Date.now();
  const window = {
    location, history: { pushState(a, b, url) { location.href = new URL(url, location).href; } },
    addEventListener(name, fn) { this[name] = fn; },
    setInterval(fn, ms) { timer = () => { now += ms; return fn(); }; }
  };
  const document = {
    addEventListener(name, fn) { if (name === 'DOMContentLoaded') ready = fn; },
    getElementById(id) {
      return elements[id] ??= {
        children: [],
        get childElementCount() { return this.children.length; },
        get lastElementChild() { return this.children.at(-1); },
        focus() {}, scrollIntoView() {},
        addEventListener(name, fn) { this[name] = fn; },
        setAttribute(name, value) { this[name] = value; },
        replaceChildren() { this.children = []; this.innerHTML = ''; },
        appendChild(batch) {
          for (const child of batch.querySelectorAll()) {
            child.remove = () => this.children.splice(this.children.indexOf(child), 1);
            this.children.push(child);
          }
        },
        querySelector() { return null; }, showModal() {}
      };
    },
    createElement(tag) {
      assert.equal(tag, 'template');
      const cards = [];
      return {
        content: { querySelectorAll() { return cards; } },
        set innerHTML(markup) {
          for (const [card, id] of markup.matchAll(/<article [^>]*data-case-id="([^"]+)"[\s\S]*?<\/article>/g)) {
            const source = { addEventListener(name, fn) { this[name] = fn; } };
            cards.push({
              id, card, source, addEventListener() {}, scrollIntoView() {}, getAttribute() { return id; },
              querySelector(selector) {
                if (selector === '.case-title') return { focus() {} };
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
    document, DocketText, CaseArchive, URL, window,
    Date: class extends Date { static now() { return now; } },
    fetch: async () => ({ ok: true, json: async () => rows.slice() }),
    console: { warn(message, error) { throw error; } }
  });
  await ready();
  return {
    count: Number(elements['stat-active'].textContent),
    cards: elements['case-list'].children, elements, window,
    refresh(next) { rows = next; return timer(); }
  };
}

module.exports = { render };
