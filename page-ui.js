const sectionInView = () => {
  const sections = document.querySelectorAll('.content > section[id], .project-shell section[id]');
  const header = document.querySelector('.topbar, .project-header');
  const marker = Math.max(0, header?.getBoundingClientRect().bottom || 0) + 90;
  let current;
  for (const section of sections) {
    const box = section.getBoundingClientRect();
    if (box.top <= marker) current = section;
    if (box.bottom > marker) break;
  }
  const hash = location.hash.slice(1);
  const anchor = hash && document.getElementById(hash);
  if (anchor && (!current || current.contains(anchor))) return hash;
  return current?.id || '';
};

document.querySelectorAll('[data-language-switch]').forEach(link => {
  const destination = new URL(link.href);
  const updateDestination = () => {
    const url = new URL(destination);
    url.hash = sectionInView();
    if (document.getElementById('pub-type-filters')) {
      const type = document.querySelector('#pub-type-filters [aria-pressed="true"]')?.dataset.type;
      const year = document.getElementById('pub-year-filter')?.value;
      if (type) url.searchParams.set('pub', type);
      if (year && year !== 'all') url.searchParams.set('year', year);
    }
    link.href = url;
  };
  for (const event of ['focus', 'pointerdown', 'click', 'contextmenu']) {
    link.addEventListener(event, updateDestination);
  }
});

const copyCitation = document.getElementById('copy-citation');
if (copyCitation) {
  const citation = document.getElementById('citation-text');
  const status = document.getElementById('citation-status');
  copyCitation.hidden = false;
  copyCitation.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(citation.textContent);
      status.textContent = 'Citation copied.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(citation);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent = 'Citation selected. Use your browser’s copy command.';
    }
  });
}
