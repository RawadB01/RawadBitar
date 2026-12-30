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

for (const group of document.querySelectorAll('#supervision-groups > details')) {
  const count = document.createElement('span');
  count.className = 'count';
  count.textContent = group.querySelectorAll('dt').length;
  group.querySelector('summary h3').append(count);
}

for (const button of document.querySelectorAll('.teaching .group-heading button')) {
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

if (document.querySelector('.teaching-groups')) {
  const openLinkedCourse = () => {
    const course = document.querySelector('#course-groups > details:target');
    if (course) course.open = true;
  };
  openLinkedCourse();
  window.addEventListener('hashchange', openLinkedCourse);

  // Print all supervision records, courses and semesters, then restore the screen.
  let closedForScreen;
  window.addEventListener('beforeprint', () => {
    if (closedForScreen) return;
    closedForScreen = document.querySelectorAll('.teaching-groups details:not([open])');
    for (const group of closedForScreen) group.open = true;
  });
  window.addEventListener('afterprint', () => {
    if (!closedForScreen) return;
    for (const group of closedForScreen) group.open = false;
    closedForScreen = null;
  });
}
