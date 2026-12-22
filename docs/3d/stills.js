const still = document.querySelector('#still');
const frames = [...document.querySelectorAll('.stills a')];
const photo = still.querySelector('img');
let current = 0;

function showStill(index) {
  current = (index + frames.length) % frames.length;
  const frame = frames[current];
  photo.alt = frame.querySelector('img').alt;
  photo.src = frame.href;
  still.querySelector('a').href = frame.href;
  still.querySelector('strong').textContent = frame.textContent.trim();
  still.querySelector('small').textContent = (current + 1) + ' / ' + frames.length;
}

for (const [index, frame] of frames.entries()) {
  frame.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    document.querySelector('#film').pause();
    showStill(index);
    still.showModal();
  });
}

for (const direction of still.querySelectorAll('[data-step]')) {
  direction.addEventListener('click', () => showStill(current + Number(direction.dataset.step)));
}
still.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showStill(current + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});
still.addEventListener('click', event => {
  if (event.target === still) still.close();
});
