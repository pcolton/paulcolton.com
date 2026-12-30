for (const opener of document.querySelectorAll('[data-dialog]')) {
  const dialog = document.getElementById(opener.dataset.dialog);
  opener.addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  });
}

const film = document.querySelector('#film');
if (film) {
  const control = document.querySelector('[data-play]');
  const update = () => {
    control.querySelector('span').textContent = film.ended ? 'Replay film' : film.paused ? 'Play film' : 'Pause film';
    control.classList.toggle('playing', !film.paused);
  };
  for (const event of ['play', 'pause', 'ended', 'emptied']) film.addEventListener(event, update);
  control.addEventListener('click', async () => {
    if (!film.paused) return film.pause();
    try {
      await film.play();
    } catch {
      // The native player handles source failures. Keep controls available for a retry.
    }
  });
  update();
  control.hidden = false;
}
