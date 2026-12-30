document.querySelectorAll('[data-year]').forEach(el => {
  el.textContent = new Date().getFullYear();
});

document.querySelectorAll('.mobile-menu').forEach(menu => {
  const summary = menu.querySelector('summary');
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => { menu.open = false; });
  });
  document.addEventListener('click', event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      summary.focus();
    }
  });
});

(() => {
  const input = document.querySelector('#faq-query');
  const status = document.querySelector('#faq-status');
  const clear = document.querySelector('#faq-clear');
  const items = Array.from(document.querySelectorAll('.faq details'));
  if (!input || !status || !clear || !items.length) return;
  const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
  const filter = () => {
    const query = normalize(input.value.trim());
    const terms = query.split(/\s+/).filter(Boolean);
    let count = 0;
    items.forEach(item => {
      const content = normalize(item.textContent);
      const match = terms.every(term => content.includes(term));
      item.hidden = !match;
      if (match) count++;
    });
    clear.hidden = !query && !input.value;
    status.textContent = query
      ? (count === 0 ? 'Nenhuma pergunta encontrada. Tente outro termo.' : count === 1 ? '1 resultado' : count + ' resultados')
      : count + ' perguntas disponíveis';
  };
  input.closest('.faq-search').hidden = false;
  input.addEventListener('input', filter);
  clear.addEventListener('click', () => {
    input.value = '';
    filter();
    input.focus();
  });
  filter();
})();
