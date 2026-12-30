const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const pages = ['', 'ajuda/', 'privacidade/', 'termos/', 'suporte/'];
const base = 'https://alexandradionizio.github.io/prioriza-site/';
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const html = Object.fromEntries(pages.map(route => [route, read(route + 'index.html')]));

test('every page has a title, description, correct canonical and accessible navigation', () => {
  for (const route of pages) {
    const source = html[route];
    assert.equal((source.match(/<h1(?:\s[^>]*)?>/g) || []).length, 1, route);
    assert.ok(source.includes('lang="pt-BR"'), route);
    assert.ok(source.includes('name="viewport"'), route);
    assert.ok(source.includes('rel="canonical" href="' + base + route + '"'), route);
    assert.ok(source.includes('property="og:url" content="' + base + route + '"'), route);
    assert.ok(source.includes('name="description" content="'), route);
    assert.ok(source.includes('aria-label="Navegação móvel"'), route);
    assert.ok(source.includes('aria-label="Navegação do rodapé"'), route);
    assert.ok(source.includes('href="#main-content"'), route);
    const footer = source.match(/<footer[\s\S]*?<\/footer>/)[0];
    assert.equal((footer.match(/<a\s/g) || []).length, 5, route);
    assert.ok(source.includes('script.js" defer'), route);
  }
  assert.ok(html['suporte/'].includes('name="description" content="Suporte oficial'));
});

test('all internal URLs, assets and anchor targets exist under the Pages subdirectory', () => {
  for (const route of pages) {
    for (const m of html[route].matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      const href = m[1];
      if (/^(mailto:|https?:)/.test(href)) continue;
      const target = new URL(href, base + route);
      assert.ok(target.href.startsWith(base), href);
      let relative = decodeURIComponent(target.pathname.slice(new URL(base).pathname.length));
      if (!relative || relative.endsWith('/')) relative += 'index.html';
      const filename = path.join(root, relative);
      assert.ok(fs.existsSync(filename), route + ' -> ' + href);
      if (target.hash) assert.ok(fs.readFileSync(filename,'utf8').includes('id="' + target.hash.slice(1) + '"'), route + ' -> ' + href);
    }
  }
  const sitemap = read('sitemap.xml');
  for (const route of pages) assert.ok(sitemap.includes('<loc>' + base + route + '</loc>'));
  assert.ok(read('robots.txt').includes('Sitemap: ' + base + 'sitemap.xml'));
});

function element(textContent = '') {
  return { textContent, hidden: false, value: '', open: false, listeners: {},
    addEventListener(name, fn) { this.listeners[name] = fn; },
    focus() { this.focused = true; },
    contains(target) { return target === this; },
  };
}
function runtime() {
  const search = element(); const container = element(); container.hidden = true;
  search.closest = () => container;
  const status = element(); const clear = element();
  const items = [...html['ajuda/'].matchAll(/<details><summary>([\s\S]*?)<\/details>/g)]
    .map(m => element(m[1].replace(/<[^>]*>/g, ' ')));
  const menu = element(); const summary = element(); const link = element();
  menu.querySelector = () => summary; menu.querySelectorAll = () => [link];
  const year = element();
  const doc = element();
  doc.querySelector = selector => ({'#faq-query':search,'#faq-status':status,'#faq-clear':clear}[selector]);
  doc.querySelectorAll = selector => ({'[data-year]':[year],'.mobile-menu':[menu],'.faq details':items}[selector] || []);
  vm.runInNewContext(read('script.js'), {document:doc, Date});
  return {search, status, clear, items, container, menu, summary, link, doc, year};
}
test('FAQ search supports accents, multiple words, no matches, and clear', () => {
  const r = runtime();
  assert.ok(r.items.length >= 40);
  assert.equal(r.container.hidden, false);
  assert.equal(r.items.filter(x=>!x.hidden).length,r.items.length);
  assert.equal(r.clear.hidden,true);
  r.search.value = 'horario'; r.search.listeners.input();
  assert.ok(r.items.some(x=>!x.hidden));
  r.search.value = 'backup google'; r.search.listeners.input();
  assert.ok(r.items.some(x=>!x.hidden));
  assert.ok(r.items.some(x=>x.hidden));
  r.search.value = 'zzzzzzzzzz'; r.search.listeners.input();
  assert.equal(r.items.filter(x=>!x.hidden).length,0);
  assert.match(r.status.textContent,/Nenhuma pergunta/);
  r.clear.listeners.click();
  assert.equal(r.search.value,'');
  assert.equal(r.items.filter(x=>!x.hidden).length,r.items.length);
  assert.ok(r.search.focused);
});
test('mobile menu closes on navigation, Escape, and outside clicks', () => {
  const r=runtime();
  r.menu.open=true; r.link.listeners.click(); assert.equal(r.menu.open,false);
  r.menu.open=true; r.doc.listeners.keydown({key:'Escape'});
  assert.equal(r.menu.open,false); assert.ok(r.summary.focused);
  r.menu.open=true; r.doc.listeners.click({target:{}}); assert.equal(r.menu.open,false);
  assert.equal(r.year.textContent,new Date().getFullYear());
});
test('launch placeholder is not a clickable link and support address is consistent', () => {
  assert.ok(html[''].includes('Em breve no Google Play'));
  assert.ok(!/href="#google-play"/.test(html['']));
  assert.ok(html['suporte/'].includes('mailto:produtos.aps.suporte@gmail.com?subject=Suporte%20PRIORIZA'));
  assert.ok(html['ajuda/'].includes('Ajustes → Revisar configuração inicial'));
});
