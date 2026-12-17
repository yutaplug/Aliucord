/* Shows when the Fixes beta zip was last replaced, from its GitHub pre-release. The download works without it. */
(() => {
  const label = document.getElementById('fixes-beta-updated');
  if (!label) return;
  fetch('https://api.github.com/repos/yutaplug/yutaplugins/releases/tags/fixes-beta')
    .then(response => (response.ok ? response.json() : null))
    .then(release => {
      const zip = release?.assets?.find(asset => asset.name === 'Fixes.zip');
      if (!zip) return;
      const date = new Date(zip.updated_at).toLocaleString('en', { dateStyle: 'long', timeStyle: 'short' });
      label.textContent = `Updated ${date}`;
    })
    .catch(() => {});
})();
