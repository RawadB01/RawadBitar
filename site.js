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
  const recentCount = 4;
  const posts = [...news.children].sort((a,b) =>
    b.querySelector('time').dateTime.localeCompare(a.querySelector('time').dateTime));
  news.replaceChildren(...posts);
  const more = document.querySelector('#more-news');
  const fold = open => {
    posts.forEach((post, index) => post.hidden = !open && index >= recentCount);
    more.textContent = open ? 'Show less' : 'Show all news';
    more.setAttribute('aria-expanded',open);
  };
  if (posts.length > recentCount) {
    more.hidden = false;
    fold(false);
    more.onclick = () => fold(posts[recentCount].hidden);
  }
}

function updateGroupCount(group) {
  const heading = group.querySelector('h2, h3');
  let count = heading.querySelector('.count');
  if (!count) {
    count = document.createElement('span');
    count.className = 'count';
    heading.append(count);
  }
  count.textContent = group.querySelectorAll('dt, article').length;
}
document.querySelectorAll('#supervision-groups > details, .section-groups > details, #members').forEach(updateGroupCount);

for (const button of document.querySelectorAll('.group-heading button[aria-controls]')) {
  const container = document.getElementById(button.getAttribute('aria-controls'));
  // Include workshop subgroups, but leave individual course semesters alone.
  const groups = [...container.querySelectorAll(':scope > details, .section-groups > details')];
  const allOpen = () => groups.every(group => group.hidden || group.open);
  const updateLabel = () => {
    button.hidden = groups.every(group => group.hidden);
    button.textContent = allOpen() ? 'Collapse all' : 'Expand all';
    button.setAttribute('aria-label', button.textContent + ' ' + button.dataset.label);
  };
  for (const group of groups) group.addEventListener('toggle', updateLabel);
  container.addEventListener('groupschange', () => {
    groups.filter(group => !group.hidden).forEach(updateGroupCount);
    updateLabel();
  });
  updateLabel();
  button.addEventListener('click', () => {
    const expand = !allOpen();
    for (const group of groups) {
      if (!group.hidden) group.open = expand;
    }
    updateLabel();
  });
}

if (document.querySelector('.teaching-groups, .section-groups')) {
  const linkedGroups = '#course-groups > details, .section-groups > details';
  const openLinkedGroup = hash => {
    const target = document.getElementById(hash.slice(1));
    for (let group = target?.closest(linkedGroups); group; group = group.parentElement.closest(linkedGroups)) {
      group.open = true;
    }
  };
  openLinkedGroup(location.hash);
  window.addEventListener('hashchange', () => openLinkedGroup(location.hash));
  // Reopen a closed list even when the link matches the current URL.
  for (const link of document.querySelectorAll('.list-page a[href^="#"]')) {
    link.addEventListener('click', () => openLinkedGroup(link.hash));
  }

  // Print every entry, then restore the reader's choices.
  let closedForScreen;
  window.addEventListener('beforeprint', () => {
    if (closedForScreen) return;
    closedForScreen = document.querySelectorAll('.teaching-groups details:not([open]), .section-groups details:not([open])');
    for (const group of closedForScreen) group.open = true;
  });
  window.addEventListener('afterprint', () => {
    if (!closedForScreen) return;
    for (const group of closedForScreen) group.open = false;
    closedForScreen = null;
  });
}
