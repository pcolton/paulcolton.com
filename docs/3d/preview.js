const buttons = [...document.querySelectorAll('[data-pass]')];
const image = document.querySelector('#image');
const viewer = document.querySelector('.strip').dataset.viewer;

function show(button) {
  const {pass, alt, image: src, full} = button.dataset;
  for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
  image.alt = alt;
  image.srcset = full ? full + ' 2x' : '';
  image.src = src;
  const target = new URL(viewer || full || src, location.href);
  if (viewer) target.searchParams.set('view', pass);
  for (const link of document.querySelectorAll('[data-open]')) link.href = target.href;
}

function select(button) {
  show(button);
  const url = new URL(location.href);
  if (button === buttons[0]) url.searchParams.delete('view');
  else url.searchParams.set('view', button.dataset.pass);
  history.replaceState(null, '', url);
}

buttons.forEach((button, index) => {
  button.addEventListener('click', () => select(button));
  button.addEventListener('keydown', event => {
    const delta = {ArrowRight: 1, ArrowLeft: -1}[event.key];
    if (!delta) return;
    event.preventDefault();
    const next = buttons[(index + delta + buttons.length) % buttons.length];
    next.focus();
    select(next);
  });
});

const initial = new URLSearchParams(location.search).get('view');
show(buttons.find(button => button.dataset.pass === initial) || buttons[0]);
