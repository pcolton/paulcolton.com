const $ = id => document.getElementById(id);
const findWork = id => works.find(work => work.id === id);
const pad = n => String(n).padStart(2, '0');
const icon = (id, style = '') => '<svg aria-hidden="true" class="' + style + '"><use href="#' + id + '"/></svg>';
const viewer = $('viewer');
let slide = 0;
let filtered = works;
let active;

function feature(offset) {
  slide = (slide + offset + features.length) % features.length;
  const item = findWork(features[slide]);
  $('hero').src = item.hero || item.image;
  $('hero').parentNode.dataset.id = item.id;
  $('kind').textContent = item.type === 'Motion draft' ? 'Motion draft' : 'Featured film';
  $('duration').textContent = item.duration;
  $('title').textContent = item.title;
  $('synopsis').textContent = item.summary;
  $('watch').querySelector('span').textContent = item.type === 'Motion draft' ? 'Play draft' : 'Play film';
  $('current').textContent = pad(slide + 1);
  $('total').textContent = pad(features.length);
  $('ticks').replaceChildren(...features.map((_, i) => {
    const tick = document.createElement('i');
    if (i === slide) tick.className = 'on';
    return tick;
  }));
}
$('prev').onclick = () => feature(-1);
$('forward').onclick = () => feature(1);
$('watch').onclick = () => openItem(findWork(features[slide]), true);
$('read').onclick = () => openItem(findWork(features[slide]));
$('about').onclick = () => $('story').showModal();
$('story').querySelector('.exit').onclick = () => $('story').close();
feature(0);

function card(item, index) {
  const link = document.createElement('a');
  link.href = '#' + item.id;
  link.className = 'card';
  link.innerHTML = '<div class="frame"><img alt=""></div><div class="label"><h3></h3><span></span></div>' + icon('arrow','diagonal');
  const img = link.querySelector('img');
  if (index >= 3) img.loading = 'lazy';
  img.src = item.cover || item.image;
  img.alt = item.alt;
  if (item.duration) {
    const time = document.createElement('span');
    time.className = 'time';
    time.innerHTML = icon('play');
    time.append(item.duration);
    img.after(time);
  }
  link.querySelector('h3').textContent = item.title;
  link.querySelector('.label span').textContent = item.type;
  link.onclick = event => {
    if (event.metaKey || event.shiftKey || event.altKey || event.ctrlKey) return;
    event.preventDefault();
    openItem(item);
  };
  return link;
}

function filter(group) {
  for (const button of $('filters').children) button.setAttribute('aria-pressed', button.textContent === group);
  filtered = group === 'All work' ? works : works.filter(item => item.group === group);
  $('works').replaceChildren(...filtered.map(card));
  $('status').textContent = group + ', ' + filtered.length + ' works';
}
for (const group of ['All work', 'Films', 'Scenes', 'Animation', 'Takes', 'Stills']) {
  const button = document.createElement('button');
  button.textContent = group;
  button.onclick = () => filter(group);
  $('filters').append(button);
}
filter('All work');
const views = document.querySelectorAll('[data-view]');
for (const button of views) button.onclick = () => {
  $('works').className = button.dataset.view;
  for (const choice of views) choice.setAttribute('aria-pressed', choice === button);
};

function play(video) {
  video.play().catch(() => { /* Native controls remain available if playback requires a tap. */ });
}
function chapters(video, cues) {
  const buttons = cues.map(([time, name]) => {
    const button = document.createElement('button');
    const stamp = document.createElement('span');
    stamp.textContent = pad(Math.floor(time / 60)) + ':' + pad(Math.floor(time % 60));
    button.append(stamp, name);
    button.onclick = () => {
      video.currentTime = time;
      play(video);
      if (matchMedia('(max-width:1050px)').matches) {
        viewer.scrollTop = 0;
        video.focus({preventScroll:true});
      }
    };
    return button;
  });
  $('cues').replaceChildren(...buttons);
  let current = -1;
  function highlight() {
    const index = cues.findLastIndex(([time]) => video.currentTime >= time - .001);
    if (current === index) return;
    buttons[current]?.removeAttribute('aria-current');
    buttons[index]?.setAttribute('aria-current', 'true');
    const list = $('cues');
    if (buttons[index] && !video.paused && list.scrollHeight > list.clientHeight &&
        !list.matches(':hover, :focus-within')) {
      const bounds = list.getBoundingClientRect();
      const row = buttons[index].getBoundingClientRect();
      if (row.bottom > bounds.bottom || row.top < bounds.top)
        list.scrollTop += row.top - bounds.top;
    }
    current = index;
  }
  video.ontimeupdate = highlight;
  highlight();
}
function renderItem(item, autoplay = false) {
  active = item;
  $('name').textContent = item.title;
  document.title = 'Manta, ' + item.title + ' — Paul Colton';
  $('summary').textContent = item.summary;
  $('note').textContent = item.note || '';
  $('format').textContent = [item.type,item.duration].filter(Boolean).join('  ·  ');
  $('full').href = item.image;
  $('full').firstChild.textContent = item.video ? 'View still ' : 'Full size ';
  $('chapters').hidden = !item.cues;
  viewer.classList.toggle('film', Boolean(item.cues));
  viewer.classList.toggle('photo', !item.video);
  $('screen').querySelector('video')?.pause();
  $('screen').replaceChildren();
  $('cues').replaceChildren();
  if (item.video) {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.poster = item.image;
    video.src = item.video;
    video.setAttribute('aria-label', item.title);
    $('screen').append(video);
    if (item.cues) chapters(video, item.cues);
    if (autoplay) play(video);
  } else {
    const img = new Image();
    img.alt = item.alt;
    img.src = item.image;
    $('screen').append(img);
  }
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = $('cues').scrollTop = 0;
}

function openItem(item, autoplay = false) {
  history.pushState({fromArchive:true}, '', '#' + item.id);
  renderItem(item, autoplay);
}
function advance(offset) {
  const set = filtered.includes(active) ? filtered : works;
  const item = set[(set.indexOf(active) + offset + set.length) % set.length];
  history.replaceState(history.state, '', '#' + item.id);
  renderItem(item);
}
function dismiss() {
  if (history.state?.fromArchive) return history.back();
  history.replaceState(null, '', location.pathname);
  viewer.close();
}
function route() {
  // Preserve links from the original two-film player.
  const key = location.hash.slice(1) || new URLSearchParams(location.search).get('film')?.toLowerCase();
  const item = findWork(key);
  if (item) renderItem(item);
  else if (viewer.open) viewer.close();
}
$('earlier').onclick = () => advance(-1);
$('later').onclick = () => advance(1);
viewer.querySelector('.brand').onclick = viewer.querySelector('.exit').onclick = dismiss;
viewer.oncancel = event => { event.preventDefault(); dismiss(); };
viewer.onclose = () => {
  if (viewer.open) return; // A new deep link may have reopened the viewer before close fired.
  $('screen').querySelector('video')?.pause();
  $('screen').replaceChildren();
  document.title = 'Manta — Paul Colton';
};
viewer.onkeydown = event => {
  if (event.target.tagName === 'VIDEO' || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    advance(event.key === 'ArrowLeft' ? -1 : 1);
  }
};
for (const dialog of [viewer, $('story')]) dialog.onclick = event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
    dialog === viewer ? dismiss() : dialog.close();
};
window.addEventListener('popstate', route);
route();
