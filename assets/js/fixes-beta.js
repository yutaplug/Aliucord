/*
 * Shows when the Fixes beta zip was last replaced and what's new in it, from its GitHub pre-release. Its notes list
 * the unreleased changes: a "## <version>" line, then one "* " line per change (written by publish-beta.ps1 in
 * yutaplugins). The download works without any of this.
 */
(() => {
  const label = document.getElementById('fixes-beta-updated');
  const changes = document.getElementById('fixes-beta-changes');
  if (!label || !changes) return;

  function changeItem(text) {
    const item = document.createElement('li');
    // What the change is about, before the first colon, stands out.
    const topic = text.match(/^.{1,70}?:(?= )/)?.[0];
    if (topic) {
      const strong = document.createElement('strong');
      strong.textContent = topic;
      item.append(strong);
    }
    item.append(text.slice(topic?.length || 0));
    return item;
  }

  function showChanges(notes) {
    const versions = [];
    const lists = [];
    for (const line of notes.replaceAll('\u2060', '').split(/\r?\n/)) {
      if (line.startsWith('## ')) {
        versions.push(line.slice(3).trim());
        lists.push(document.createElement('ul'));
      } else if (lists.length && line.startsWith('* ')) {
        lists[lists.length - 1].append(changeItem(line.slice(2)));
      }
    }
    if (!lists.some(list => list.children.length)) return;
    changes.querySelector('summary').textContent = `What's new in the beta (coming in ${versions.join(' and ')})`;
    changes.querySelector('div').replaceChildren(...lists);
    changes.hidden = false;
  }

  fetch('https://api.github.com/repos/yutaplug/yutaplugins/releases/tags/fixes-beta')
    .then(response => (response.ok ? response.json() : null))
    .then(release => {
      const zip = release?.assets?.find(asset => asset.name === 'Fixes.zip');
      if (!zip) return;
      const date = new Date(zip.updated_at).toLocaleString('en', { dateStyle: 'long', timeStyle: 'short' });
      label.textContent = `Updated ${date}`;
      showChanges(release.body || '');
    })
    .catch(() => {});
})();
