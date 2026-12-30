/* The search bar in Making themes. It hides what doesn't match, a table row at a time. */
(() => {
  const title = document.getElementById('making-themes');
  const panel = title?.closest('.documentation-section');
  if (!panel) return;

  const HIDDEN = 'theme-search-hidden';
  const plain = text => text.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();

  const picker = panel.querySelector('.theme-topics'); // Hidden while searching, its links can lead to hidden topics.
  const blocks = [...panel.children].filter(element => element !== title && element !== picker);
  const topics = [{ heading: null, name: '', blocks: [] }]; // The first is the text above the topics.
  blocks.forEach(element => {
    if (element.matches('.doc-card')) {
      topics.push({ heading: null, name: plain(element.querySelector('h3')?.textContent || ''), blocks: [element] });
    } else if (element.tagName === 'H3') {
      topics.push({ heading: element, name: plain(element.textContent), blocks: [] });
    } else {
      topics[topics.length - 1].blocks.push(element);
    }
  });

  const box = document.createElement('div');
  box.className = 'theme-search';
  box.innerHTML = `
    <input type="search" id="theme-search" placeholder="Search in Making themes, like spoiler or primary_700"
      aria-label="Search in Making themes" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search">
    <div class="theme-search-status" role="status"></div>`;
  title.after(box);
  const input = box.querySelector('input');
  const status = box.querySelector('.theme-search-status');

  const show = (element, shown) => element.classList.toggle(HIDDEN, !shown);

  // Marks the words without changing the page. Older browsers just don't show it.
  const canMark = Boolean(window.CSS?.highlights && window.Highlight);
  function mark(elements, words) {
    if (!canMark) return;
    const ranges = [];
    elements.forEach(element => {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const text = node.data.toLowerCase();
        words.forEach(word => {
          for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + word.length)) {
            const range = new Range();
            range.setStart(node, at);
            range.setEnd(node, at + word.length);
            ranges.push(range);
          }
        });
      }
    });
    CSS.highlights.set('theme-search', new Highlight(...ranges));
  }

  function filter() {
    const query = plain(input.value);
    const words = query ? [...new Set(query.split(' '))] : [];
    if (!words.length) {
      panel.querySelectorAll(`.${HIDDEN}`).forEach(element => element.classList.remove(HIDDEN));
      status.textContent = '';
      if (canMark) CSS.highlights.delete('theme-search');
      return;
    }
    if (picker) show(picker, false);
    const matched = [];
    let count = 0;
    topics.forEach(topic => {
      const whole = words.every(word => topic.name.includes(word));
      // The topic's name counts too, so "light muted" finds the muted channels of the Light theme.
      const matches = element => {
        const text = plain(element.textContent);
        return words.some(word => text.includes(word)) && words.every(word => text.includes(word) || topic.name.includes(word));
      };
      let any = whole;
      topic.blocks.forEach(block => {
        let shown = whole;
        if (block.tagName === 'TABLE') {
          block.querySelectorAll('tbody tr').forEach(row => {
            const rowShown = whole || matches(row);
            show(row, rowShown);
            shown ||= rowShown;
          });
        } else {
          shown ||= matches(block);
        }
        show(block, shown);
        if (shown) matched.push(block);
        any ||= shown;
      });
      if (topic.heading) {
        show(topic.heading, any);
        if (any) matched.push(topic.heading);
      }
      if (any) count++;
    });
    if (!count) status.textContent = 'Nothing found. Try fewer or other words.';
    else status.textContent = count === 1 ? 'Found in 1 topic' : `Found in ${count} topics`;
    mark(matched, words);
  }

  function clear() {
    if (!input.value) return false;
    input.value = '';
    filter();
    return true;
  }

  input.addEventListener('input', filter);
  input.addEventListener('keydown', event => { if (event.key === 'Escape') clear(); });
  // A link or a result of the search bar at the top can lead to something that's hidden here.
  document.addEventListener('site-search-open', clear);
  window.addEventListener('hashchange', () => {
    if (clear()) document.getElementById(location.hash.slice(1))?.scrollIntoView({ block: 'start' });
  });
})();
