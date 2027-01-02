(() => {
  const film = document.getElementById('film');
  const {video, hdr, codec, base, cdn} = film.dataset;
  if (window.attachNativeFilm) {
    window.attachNativeFilm(film, {video, hdr, hdr_codec: codec, cdn, localBase: base});
  }

  // Leave the entire still visible until a gesture starts playback.
  const cover = document.querySelector('.cover');
  cover.hidden = false;
  film.controls = false;
  cover.addEventListener('click', () => document.querySelector('[data-play]').click());
  film.addEventListener('play', () => {
    film.controls = true;
    if (document.activeElement === cover) film.focus({preventScroll: true});
    cover.hidden = true;
  }, {once: true});

  const loop = document.querySelector('[data-loop]');
  loop.hidden = false;
  loop.addEventListener('click', () => {
    film.loop = !film.loop;
    loop.setAttribute('aria-pressed', film.loop);
  });
  // Enabling Loop at the end clears `ended` in Safari but leaves the
  // playhead at the duration. Rewind on replay, including native Play.
  film.addEventListener('play', () => {
    if (film.loop && film.currentTime >= film.duration) film.currentTime = 0;
  });

  const cues = document.querySelector('.cues');
  if (cues) {
    cues.hidden = false;
    for (const button of cues.querySelectorAll('[data-time]')) {
      button.addEventListener('click', () => {
        // Seek just inside the selected frame so time rounding keeps it visible.
        film.currentTime = Number(button.dataset.time) + 0.001;
        film.focus({preventScroll: true});
        film.scrollIntoView({block: 'center'});
        film.play().catch(() => { /* Keep the native Play control available. */ });
      });
    }
  }

  const split = document.querySelector('.wipe input');
  if (split) {
    const view = split.closest('.wipe');
    const update = () => {
      view.style.setProperty('--split', split.value + '%');
      split.setAttribute('aria-valuetext', split.value + '% first render');
    };
    split.addEventListener('input', update);
    split.hidden = false;
    view.querySelector('.handle').hidden = false;
    view.closest('figure').querySelector('figcaption').hidden = false;
    view.classList.add('interactive');
    update();
  }
})();
