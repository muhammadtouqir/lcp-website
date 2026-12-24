// The phone menu. Without JavaScript the full menu stays visible.
const button = document.querySelector('.menu-button');
const nav = document.getElementById('site-nav');
button.hidden = false;
nav.classList.add('collapsible');
button.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  button.setAttribute('aria-expanded', String(open));
});
