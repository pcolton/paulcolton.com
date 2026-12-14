const passes = {
  final: "Pink blossoms frame a five-story pagoda at the end of a rain-wet Kyoto lane.",
  materials: "Material colors under WebGL studio lighting, from the painted lanterns to the tile roofs.",
  clay: "Untextured ivory model of the street, with the branch shapes and timber joinery exposed.",
  depth: "Camera depth, with near branches in deep blue and the distant pagoda in pale green."
};
const buttons = [...document.querySelectorAll('[data-pass]')];
const image = document.querySelector('#image');
const finalSrcset = image.srcset;

function show(name) {
  if (!Object.hasOwn(passes, name)) name = 'final';
  for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.pass === name));
  image.alt = passes[name];
  image.srcset = name === 'final' ? finalSrcset : '';
  image.src = 'previews/' + name + '.webp';
  for (const link of document.querySelectorAll('[data-viewer]')) {
    link.href = 'kyoto/?view=' + name;
  }
}
function select(button) {
  const name = button.dataset.pass;
  show(name);
  const url = new URL(location.href);
  if (name === 'final') url.searchParams.delete('view');
  else url.searchParams.set('view', name);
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
show(new URLSearchParams(location.search).get('view'));

for (const opener of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(opener.dataset.dialog);
  opener.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  });
}
