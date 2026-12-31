/* The search bar above the section buttons. It finds text in every section made by sections.js. */
(() => {
  const navigation = document.querySelector('.section-selector');
  const panels = [...document.querySelectorAll('.documentation-section')];
  if (!navigation || !panels.length) return;

  const MAX_RESULTS = 30;
  const MAX_TEXT = 160;

  const box = document.createElement('div');
  box.className = 'site-search';
  box.innerHTML = `
    <input type="search" id="site-search" placeholder="Search everything" aria-label="Search the documentation"
      autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search">
    <div class="site-search-results" hidden>
      <p class="site-search-status" role="status"></p>
      <ul></ul>
    </div>`;
  navigation.prepend(box);
  const input = box.querySelector('input');
  const results = box.querySelector('.site-search-results');
  const status = box.querySelector('.site-search-status');
  const list = box.querySelector('ul');

  const tidy = text => text.replace(/\s+/g, ' ').trim();
  const plain = text => text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"');

  // One entry per heading, paragraph, list item, table row and code block. Made at the first search.
  let entries;
  function readPage() {
    const found = [];
    const add = (element, text, section, topic, anchor, isHeading) => {
      text = tidy(text);
      if (!text) return;
      found.push({ element, text, section, topic, anchor, isHeading, own: plain(text), all: plain(`${section} ${topic} ${text}`) });
    };
    navigation.querySelectorAll('.section-links a:not([href^="#"])').forEach(link => {
      add(link, link.firstChild.textContent, 'Page', '', link.href, true);
    });
    panels.forEach(panel => {
      const title = panel.querySelector('h1');
      const section = tidy(title.textContent);
      let topic = '';
      let anchor = title.id;
      panel.querySelectorAll('h1, h2, h3, h4, summary, p, li, tbody tr, pre').forEach(element => {
        // Suggestions load later and have a search of their own. The topic buttons only repeat the headings.
        if (element.closest('form, .suggestion-browser, .suggestion-announcement, .theme-topics, [hidden]:not(.documentation-section)')) return;
        if (/^H[1-4]$/.test(element.tagName)) {
          if (element !== title) topic = tidy(element.textContent);
          if (element.id) anchor = element.id;
          add(element, element.textContent, section, '', anchor, true);
          return;
        }
        // Text inside a list item or row belongs to that entry.
        if (element.tagName === 'P' && element.parentElement.closest('li, tr')) return;
        let text;
        if (element.tagName === 'TR') {
          text = [...element.cells].map(cell => tidy(cell.textContent)).filter(Boolean).join(' – ');
        } else if (element.tagName === 'LI') {
          const copy = element.cloneNode(true);
          copy.querySelectorAll('ul, ol, details, pre').forEach(inner => inner.remove());
          text = copy.textContent;
        } else {
          text = element.textContent;
        }
        add(element, text, section, topic, anchor, false);
      });
    });
    return found;
  }

  function find(query) {
    const words = query.split(' ');
    return entries
      .filter(entry => words.every(word => entry.all.includes(word)) && words.some(word => entry.own.includes(word)))
      .map((entry, order) => {
        let score = words.filter(word => entry.own.includes(word)).length;
        if (entry.own.includes(query)) score += 4;
        if (entry.own.startsWith(query)) score += 3;
        if (entry.isHeading) score += 3;
        return { entry, order, score };
      })
      .sort((a, b) => b.score - a.score || a.order - b.order)
      .map(match => match.entry);
  }

  /* The part of a text around its first match, with the matches marked. */
  function excerpt(entry, words) {
    let { text, own } = entry;
    const first = Math.min(...words.map(word => own.indexOf(word)).filter(index => index >= 0));
    if (text.length > MAX_TEXT) {
      let start = Math.max(0, first - 50);
      if (start) start = text.lastIndexOf(' ', start) + 1;
      const end = Math.min(text.length, start + MAX_TEXT);
      text = (start ? '…' : '') + text.slice(start, end) + (end < text.length ? '…' : '');
      own = plain(text);
    }
    const line = document.createElement('span');
    line.className = 'site-search-text';
    // Longest first, so a word inside another one doesn't cut its mark short.
    const sorted = [...words].sort((a, b) => b.length - a.length);
    let position = 0;
    let from = 0;
    while (position < text.length) {
      const word = sorted.find(candidate => own.startsWith(candidate, position));
      if (!word) { position++; continue; }
      const mark = document.createElement('mark');
      mark.textContent = text.slice(position, position + word.length);
      line.append(text.slice(from, position), mark);
      position += word.length;
      from = position;
    }
    line.append(text.slice(from));
    return line;
  }

  function show() {
    const query = plain(tidy(input.value));
    list.replaceChildren();
    if (query.length < 2) { results.hidden = true; return; }
    entries ||= readPage();
    const words = [...new Set(query.split(' '))];
    const matches = find(query);
    matches.slice(0, MAX_RESULTS).forEach(entry => {
      const link = document.createElement('a');
      link.href = entry.section === 'Page' ? entry.anchor : `#${entry.anchor}`;
      const place = document.createElement('span');
      place.className = 'site-search-place';
      place.textContent = entry.topic ? `${entry.section} › ${entry.topic}` : entry.section;
      link.append(place, excerpt(entry, words));
      link.addEventListener('click', event => {
        if (entry.section === 'Page' || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        open(entry);
      });
      const item = document.createElement('li');
      item.append(link);
      list.append(item);
    });
    if (!matches.length) status.textContent = 'Nothing found. Try fewer or other words.';
    else if (matches.length > MAX_RESULTS) status.textContent = `The first ${MAX_RESULTS} of ${matches.length} results. Add a word to narrow them down.`;
    else status.textContent = matches.length === 1 ? '1 result' : `${matches.length} results`;
    results.hidden = false;
    results.scrollTop = 0;
  }

  function open(entry) {
    results.hidden = true;
    input.blur();
    document.dispatchEvent(new Event('site-search-open')); // theme-search.js shows what it hid.
    const reveal = () => {
      const { element } = entry;
      for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        if (parent.tagName === 'DETAILS') parent.open = true;
      }
      element.scrollIntoView({ block: entry.isHeading ? 'start' : 'center' });
      element.classList.remove('site-search-found');
      void element.offsetWidth; // Starts the highlight again for the same result.
      element.classList.add('site-search-found');
      setTimeout(() => element.classList.remove('site-search-found'), 2500);
    };
    // sections.js opens the section on this event, and listens to it first.
    const before = location.href;
    location.hash = entry.anchor;
    if (location.href === before) reveal();
    else window.addEventListener('hashchange', reveal, { once: true });
  }

  let timer;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(show, 80);
  });
  input.addEventListener('focus', () => { if (input.value && results.hidden) show(); });
  box.addEventListener('keydown', event => {
    const links = [...list.querySelectorAll('a')];
    const current = links.indexOf(document.activeElement);
    if (event.key === 'Escape') {
      results.hidden = true;
      if (current >= 0) { input.focus(); results.hidden = true; }
    } else if (event.key === 'Enter' && event.target === input) {
      event.preventDefault();
      clearTimeout(timer);
      show();
      list.querySelector('a')?.click();
    } else if (event.key === 'ArrowDown' && !results.hidden && links.length) {
      event.preventDefault();
      links[Math.min(current + 1, links.length - 1)].focus();
    } else if (event.key === 'ArrowUp' && current >= 0) {
      event.preventDefault();
      if (current) links[current - 1].focus();
      else input.focus();
    }
  });
  document.addEventListener('pointerdown', event => { if (!box.contains(event.target)) results.hidden = true; });
})();
