const player = document.querySelector('#film');
const films = [...document.querySelectorAll('[data-film]')];
const subtitle = document.querySelector('#title em');

let dispose;
function loadFilm(video) {
  dispose?.();
  if (window.attachNativeFilm) dispose = window.attachNativeFilm(player, {video});
  else player.src = video;
}

function showFilm(choice) {
  const {name, description, poster, still, width, height} = choice.dataset;
  const previous = films.find(film => film.hasAttribute('aria-current'));
  if (choice !== previous) {
    previous.removeAttribute('aria-current');
    choice.setAttribute('aria-current', 'true');
    player.pause();
    player.poster = poster;
    player.width = width;
    player.height = height;
    loadFilm(choice.getAttribute('href'));
  }
  if (subtitle) {
    document.title = document.title.replace(', ' + subtitle.textContent + ' — ', () => ', ' + name + ' — ');
    subtitle.textContent = name;
  }
  document.querySelector('.description').textContent = description;
  for (const link of document.querySelectorAll('[data-view-still]')) link.href = still;
  for (const fact of document.querySelectorAll('[data-fact]')) {
    const value = choice.dataset[fact.dataset.fact];
    fact.textContent = value;
    fact.parentElement.hidden = !value;
  }
}

for (const choice of films) {
  choice.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showFilm(choice);
    const url = new URL(location.href);
    if (choice === films[0]) url.searchParams.delete('film');
    else url.searchParams.set('film', choice.dataset.film);
    history.replaceState(null, '', url);
  });
}

const requested = new URLSearchParams(location.search).get('film');
const initial = films.find(film => film.dataset.film === requested);
if (initial && initial !== films[0]) showFilm(initial);
else loadFilm(player.getAttribute('src'));
