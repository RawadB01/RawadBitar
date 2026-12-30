const toggle = document.querySelector('#toggle');
const menu = document.querySelector('#primary');
function openMenu(open) {
  toggle.setAttribute('aria-expanded', open);
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => openMenu(!menu.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    openMenu(false);
    toggle.focus();
  }
});
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) openMenu(false);
});
const news = document.querySelector('.news');
if (news) {
  const posts = [...news.children].sort((a,b) =>
    b.querySelector('time').dateTime.localeCompare(a.querySelector('time').dateTime));
  news.replaceChildren(...posts);
  const more = document.querySelector('#more-news');
  const fold = open => {
    posts.forEach((post, index) => post.hidden = !open && index >= 3);
    more.textContent = open ? 'Show less' : 'Show all news';
    more.setAttribute('aria-expanded',open);
  };
  if (posts.length > 3) {
    more.hidden = false;
    fold(false);
    more.onclick = () => fold(posts[3].hidden);
  }
}

for (const group of document.querySelectorAll('#supervision-groups > details, .presentation-groups > details')) {
  const count = document.createElement('span');
  count.className = 'count';
  count.textContent = group.querySelectorAll('dt, .presentation').length;
  group.querySelector('.group-title').firstElementChild.append(count);
}

for (const button of document.querySelectorAll('.group-heading button[aria-controls]')) {
  const container = document.getElementById(button.getAttribute('aria-controls'));
  // Leave the nested semester lists under the reader's control.
  const groups = [...container.querySelectorAll(':scope > details')];
  const allOpen = () => groups.every(group => group.open);
  const updateLabel = () => {
    button.textContent = allOpen() ? 'Collapse all' : 'Expand all';
    button.setAttribute('aria-label', button.textContent + ' ' + button.dataset.label);
  };
  for (const group of groups) group.addEventListener('toggle', updateLabel);
  button.hidden = false;
  updateLabel();
  button.addEventListener('click', () => {
    const expand = !allOpen();
    for (const group of groups) group.open = expand;
    updateLabel();
  });
}

if (document.querySelector('.teaching-groups, .presentation-groups')) {
  const openLinkedGroup = hash => {
    const target = document.getElementById(hash.slice(1));
    const group = target?.closest('#course-groups > details, .presentation-groups > details');
    if (group) group.open = true;
  };
  openLinkedGroup(location.hash);
  window.addEventListener('hashchange', () => openLinkedGroup(location.hash));
  // Reopen a closed list even when the link matches the current URL.
  for (const link of document.querySelectorAll('.talks .jump a')) {
    link.addEventListener('click', () => openLinkedGroup(link.hash));
  }

  // Print every entry, then restore the reader's choices.
  let closedForScreen;
  window.addEventListener('beforeprint', () => {
    if (closedForScreen) return;
    closedForScreen = document.querySelectorAll('.teaching-groups details:not([open]), .presentation-groups details:not([open])');
    for (const group of closedForScreen) group.open = true;
  });
  window.addEventListener('afterprint', () => {
    if (!closedForScreen) return;
    for (const group of closedForScreen) group.open = false;
    closedForScreen = null;
  });
}
