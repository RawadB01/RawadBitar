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
