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

const supervision = document.querySelector('#supervision-groups');
if (supervision) {
  const groups = [...supervision.querySelectorAll('details')];
  const button = document.querySelector('#toggle-supervision');
  const allOpen = () => groups.every(group => group.open);
  const updateLabel = () => {
    button.textContent = allOpen() ? 'Collapse all' : 'Expand all';
  };
  for (const group of groups) {
    const count = document.createElement('span');
    count.className = 'count';
    count.textContent = group.querySelectorAll('dt').length;
    group.querySelector('summary h3').append(count);
    group.addEventListener('toggle', updateLabel);
  }
  button.hidden = false;
  updateLabel();
  button.addEventListener('click', () => {
    const expand = !allOpen();
    for (const group of groups) group.open = expand;
    updateLabel();
  });

  // Include all student records in print, then restore the reader's choices.
  let closedForScreen = [];
  window.addEventListener('beforeprint', () => {
    closedForScreen = groups.filter(group => !group.open);
    for (const group of closedForScreen) group.open = true;
  });
  window.addEventListener('afterprint', () => {
    for (const group of closedForScreen) group.open = false;
  });
}
