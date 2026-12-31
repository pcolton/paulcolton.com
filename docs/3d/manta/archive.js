const $ = id => document.getElementById(id);
const entries = works.flatMap(work => [work, ...(work.clips || [])]);
const findWork = id => entries.find(work => work.id === id);
const pad = n => String(n).padStart(2, '0');
const icon = (id, style = '') => '<svg aria-hidden="true" class="' + style + '"><use href="#' + id + '"/></svg>';
const viewer = $('viewer');
const archiveTitle = viewer.dataset.title || document.title;
const workURL = item => item.href || '#' + item.id;
const project = document.querySelector('nav.bar').getAttribute('aria-label');
let slide = 0;
let filtered = works;
let active;

function feature(offset) {
  slide = (slide + offset + features.length) % features.length;
  const item = findWork(features[slide]);
  $('hero').src = item.hero || item.image;
  $('hero').parentNode.dataset.id = item.id;
  $('duration').textContent = item.duration;
  $('title').textContent = item.title;
  $('synopsis').textContent = item.summary;
  if ($('notes-label')) $('notes-label').textContent = item.clips ? 'Notes and clips' : 'Film notes';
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
$('story').querySelector('.exit').onclick = () => $('story').close();
feature(0);

function card(item, index) {
  const link = document.createElement('a');
  link.href = workURL(item);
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
const groups = $('filters').dataset.groups?.split(',') || ['Films', 'Scenes', 'Animation', 'Takes', 'Stills'];
for (const group of ['All work', ...groups]) {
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
function chapters(cues, seek) {
  const buttons = cues.map(([time, name]) => {
    const button = document.createElement('button');
    const stamp = document.createElement('span');
    stamp.textContent = pad(Math.floor(time / 60)) + ':' + pad(Math.floor(time % 60));
    if ($('cues').hasAttribute('data-tenths')) stamp.textContent += '.' + Math.floor(time * 10) % 10;
    button.append(stamp, name);
    button.onclick = () => {
      seek(time);
      if (matchMedia('(max-width:1050px)').matches) {
        viewer.scrollTop = 0;
        ($('screen').querySelector('video') || $('screen')).focus({preventScroll:true});
      }
    };
    return button;
  });
  $('cues').replaceChildren(...buttons);
  let current = -1;
  function highlight(seconds, playing) {
    const index = cues.findLastIndex(([time]) => seconds >= time - .001);
    if (current === index) return;
    buttons[current]?.removeAttribute('aria-current');
    buttons[index]?.setAttribute('aria-current', 'true');
    const list = $('cues');
    if (buttons[index] && playing && list.scrollHeight > list.clientHeight &&
        !list.matches(':hover, :focus-within')) {
      const bounds = list.getBoundingClientRect();
      const row = buttons[index].getBoundingClientRect();
      if (row.bottom > bounds.bottom || row.top < bounds.top)
        list.scrollTop += row.top - bounds.top;
    }
    current = index;
  }
  highlight(0, false);
  return highlight;
}
let api;
function youtubeAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!api) {
    api = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      window.onYouTubeIframeAPIReady = () => resolve(window.YT);
      script.onerror = reject;
      script.src = 'https://www.youtube.com/iframe_api';
      document.head.append(script);
    });
  }
  return api;
}

let disposePlayer;
function clearScreen() {
  disposePlayer?.();
  disposePlayer = null;
  $('screen').querySelector('video')?.pause();
  $('screen').replaceChildren();
  $('cues').replaceChildren();
  $('alternative').hidden = true;
  $('alternative').onclick = null;
}

function embedFilm(item, autoplay) {
  // Keep the poster local until Play or a chapter is selected.
  const poster = document.createElement('button');
  poster.className = 'film-poster';
  poster.setAttribute('aria-label', 'Play ' + item.title + ' on YouTube');
  poster.innerHTML = '<img alt="">' + icon('play');
  poster.firstChild.src = item.image;
  $('screen').append(poster);
  let player, poll, timeout, pending, stalledSince;
  let loading = false, ready = false, closed = false, position = 0;
  const highlight = chapters(item.cues, start);
  const fallback = $('alternative');
  fallback.hidden = false;
  fallback.onclick = useOriginal;
  poster.onclick = () => start(0);
  disposePlayer = () => {
    closed = true;
    clearTimeout(timeout);
    clearInterval(poll);
    player?.destroy();
  };

  function useOriginal() {
    if (closed) return;
    const muted = ready && player.isMuted();
    const volume = ready ? player.getVolume() : undefined;
    const speed = ready ? player.getPlaybackRate() : 1;
    const paused = ready && pending === undefined && player.getPlayerState() === 2;
    clearScreen();
    // A paused handoff needs the requested frame even if Play is never pressed.
    const video = nativeFilm(paused ? {...item, preload: 'auto'} : item, false, pending ?? position);
    video.muted = muted;
    if (Number.isFinite(volume)) video.volume = volume / 100;
    if (speed > 0) video.defaultPlaybackRate = video.playbackRate = speed;
    if (!paused) play(video);
  }
  function update() {
    if (closed || !ready) return;
    const state = player.getPlayerState();
    const seconds = player.getCurrentTime();
    if (state === -1 || !Number.isFinite(seconds)) return;
    // The iframe can report the requested time while still buffering an old frame.
    if (pending !== undefined) {
      if (state === 1 && seconds > pending + .02 && seconds < pending + 2) {
        clearTimeout(timeout);
        pending = undefined;
      } else {
        return;
      }
    }
    // Watch ordinary playback as well as chapter jumps. Never resume a user pause.
    if (state === 3 || (state === 1 && seconds === position)) {
      stalledSince ??= performance.now();
      if (performance.now() - stalledSince > 10000) useOriginal();
      return;
    }
    stalledSince = undefined;
    position = seconds;
    highlight(position, state === 1);
  }
  function requestPlayback(time) {
    clearTimeout(timeout);
    stalledSince = undefined;
    pending = time;
    timeout = setTimeout(() => {
      if (closed) return;
      // Respect pauses and browser autoplay restrictions.
      if ([-1, 1, 3].includes(player.getPlayerState())) useOriginal();
      else pending = undefined;
    }, 5000);
    if (time || player.getPlayerState() !== -1) player.seekTo(time, true);
    player.playVideo();
  }
  function start(time) {
    position = time;
    highlight(time, true);
    if (ready) {
      requestPlayback(time);
      return;
    }
    if (loading) return;
    loading = true;
    poster.setAttribute('aria-label', 'Loading ' + item.title);
    poster.classList.add('loading');
    timeout = setTimeout(useOriginal, 15000);
    youtubeAPI().then(YT => {
      if (closed) return;
      const mount = document.createElement('div');
      poster.replaceWith(mount);
      player = new YT.Player(mount, {
        host: 'https://www.youtube-nocookie.com',
        videoId: item.youtube,
        playerVars: {origin: location.origin, playsinline: 1, rel: 0},
        events: {
          onReady() {
            if (closed) return;
            ready = true;
            requestPlayback(position);
            poll = setInterval(update, 200);
          },
          onStateChange: update,
          onAutoplayBlocked() {
            clearTimeout(timeout);
            pending = undefined;
          },
          onError: useOriginal
        }
      });
      player.getIframe().title = item.title + ' on YouTube';
    }).catch(useOriginal);
  }
  if (autoplay) start(0);
}

function nativeFilm(item, autoplay, time = 0) {
  const video = document.createElement('video');
  video.controls = true;
  video.playsInline = true;
  video.preload = item.preload || 'none';
  video.loop = Boolean(item.loop);
  video.poster = item.image;
  video.setAttribute('aria-label', item.title);
  if (item.alt && !item.angle) video.setAttribute('aria-description', item.alt);
  if (window.attachNativeFilm) {
    disposePlayer = window.attachNativeFilm(video, item);
  } else {
    video.src = item.video;
  }
  $('screen').append(video);
  if (item.cues) {
    const highlight = chapters(item.cues, target => {
      video.currentTime = target;
      play(video);
    });
    video.ontimeupdate = () => highlight(video.currentTime, !video.paused);
  }
  if (time) {
    video.currentTime = time;
    video.ontimeupdate?.();
  }
  if (autoplay) play(video);
  return video;
}

// Clips have their own timelines. Keep the archive arrows on the parent study.
function showCuts(study, item) {
  const cuts = $('cuts');
  if (!cuts) return;
  cuts.hidden = !study.clips;
  const list = cuts.querySelector('div');
  list.replaceChildren();
  if (cuts.hidden) return;
  for (const cut of [study, ...study.clips]) {
    const link = document.createElement('a');
    link.href = workURL(cut);
    link.innerHTML = '<img alt=""><span></span><small></small>';
    link.querySelector('img').src = cut.cover;
    link.querySelector('span').textContent = cut === study ? 'Full film' : cut.short || cut.title;
    link.querySelector('small').textContent = cut.duration;
    if (item === cut) link.setAttribute('aria-current', 'true');
    link.onclick = event => {
      if (event.metaKey || event.shiftKey || event.altKey || event.ctrlKey) return;
      event.preventDefault();
      if (item === cut) return;
      history.replaceState(history.state, '', workURL(cut));
      renderItem(cut);
      list.querySelector('[aria-current]').focus({preventScroll:true});
    };
    list.append(link);
  }
}

function renderItem(item, autoplay = false) {
  active = works.find(work => work.clips?.includes(item)) || item;
  showCuts(active, item);
  $('name').textContent = item.title;
  document.title = project + ', ' + item.title + ' — Paul Colton';
  $('summary').textContent = item.summary;
  $('note').textContent = item.note || '';
  if (item.field_note) {
    const link = document.createElement('a');
    link.href = '#' + item.field_note.anchor;
    link.textContent = item.field_note.label;
    $('note').append(link);
  }
  $('format').textContent = [item.type,item.duration].filter(Boolean).join('  ·  ');
  $('full').href = item.image;
  $('full').firstChild.textContent = item.video ? 'View still ' : 'Full size ';
  $('chapters').hidden = !item.cues;
  viewer.classList.toggle('film', Boolean(item.cues));
  viewer.classList.toggle('photo', !item.video);
  clearScreen();
  if (item.youtube) {
    embedFilm(item, autoplay);
  } else if (item.video) {
    nativeFilm(item, autoplay);
  } else {
    const img = new Image();
    img.alt = item.alt;
    img.src = item.image;
    $('screen').append(img);
  }
  if (!viewer.open) viewer.showModal();
  viewer.scrollTop = $('cues').scrollTop = 0;
  window.studyPages?.show(active, item);
}

function openItem(item, autoplay = false) {
  history.pushState({fromArchive:true}, '', workURL(item));
  renderItem(item, autoplay);
}
function advance(offset) {
  const set = filtered.includes(active) ? filtered : works;
  const item = set[(set.indexOf(active) + offset + set.length) % set.length];
  history.replaceState(history.state, '', workURL(item));
  renderItem(item);
}
function dismiss() {
  if (history.state?.fromArchive) return history.back();
  history.replaceState(null, '', viewer.dataset.archive || location.pathname);
  viewer.close();
}
function route() {
  // Preserve links from the original two-film player.
  const key = location.hash.slice(1) || new URLSearchParams(location.search).get('film')?.toLowerCase();
  const item = findWork(key) || works.find(work => work.angle && work.angle.id === key) ||
    window.studyPages?.resolve(key);
  if (item) renderItem(item);
  else if (viewer.open) viewer.close();
}
$('earlier').onclick = () => advance(-1);
$('later').onclick = () => advance(1);
viewer.querySelector('.brand').onclick = viewer.querySelector('.exit').onclick = dismiss;
viewer.oncancel = event => { event.preventDefault(); dismiss(); };
viewer.onclose = () => {
  if (viewer.open) return; // A new deep link may have reopened the viewer before close fired.
  clearScreen();
  document.title = archiveTitle;
};
viewer.onkeydown = event => {
  if (event.target.closest('video, [data-range], input, select, textarea') || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    advance(event.key === 'ArrowLeft' ? -1 : 1);
  }
};
viewer.onclick = event => {
  if (event.target !== viewer) return;
  const r = viewer.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)
    dismiss();
};
window.addEventListener('popstate', route);
route();
