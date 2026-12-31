// One permanent URL per study. Keep the existing in-page player so clicking
// Play still counts as a gesture and an open film retains its controls.
window.studyPages = (() => {
  const notes = document.getElementById('notes');
  const articles = document.getElementById('articles');
  const journals = new Map();
  const anchors = new Map();
  let current;
  for (const template of document.querySelectorAll('template[data-journal]')) {
    const key = template.dataset.journal;
    journals.set(key, template.content);
    for (const article of template.content.querySelectorAll('article[id]')) anchors.set(article.id, key);
  }

  function resolve(key) {
    const page = works.find(work => work.href === location.pathname);
    if (key === 'notes') return page || works.find(work => work.journal);
    const journal = anchors.get(key);
    if (!journal || page?.journal === journal) return page;
    return works.find(work => work.journal === journal);
  }

  function setupLandings(group) {
    const controls = group.querySelector('fieldset');
    const images = group.querySelectorAll('img');
    const output = group.querySelector('output');
    function update() {
      const index = Number(controls.querySelector('#speed').checked) + 2 * Number(controls.querySelector('#timing').checked);
      images.forEach((image, i) => image.hidden = i !== index);
      output.value = images[index].dataset.hits + ' of 25,769 on target';
    }
    controls.onchange = update;
    controls.hidden = false;
    update();
  }

  function mount(study) {
    const key = study.journal;
    notes.hidden = !key;
    if (articles.dataset.journal === (key || '')) return;
    if (articles.dataset.journal) journals.get(articles.dataset.journal).append(...articles.children);
    articles.dataset.journal = key || '';
    if (!key) return;
    const fragment = journals.get(key);
    articles.replaceChildren(fragment);
    // Park inactive articles in their fragments so input state survives a
    // switch, but only the selected journal is present on the page.
    if (articles.firstElementChild.dataset.ready) return;
    articles.firstElementChild.dataset.ready = 'true';
    if (key === 'whiteout') window.setupSnow(study);
    if (key === 'landings') setupLandings(articles);
    for (const divider of articles.querySelectorAll('.wipe input')) {
      divider.oninput = () => divider.parentNode.style.setProperty('--split', divider.value + '%');
      divider.oninput();
    }
  }

  function topOfFilm() {
    const key = location.hash.slice(1);
    if (key === 'notes' || anchors.has(key)) history.replaceState(history.state, '', workURL(current));
    viewer.scrollTop = 0;
    $('screen').focus({preventScroll:true});
  }
  function jump(id) {
    const article = document.getElementById(id);
    const target = !article || article === articles.firstElementChild ? notes : article;
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
  }
  const plain = e => !e.metaKey && !e.shiftKey && !e.altKey && !e.ctrlKey;
  document.getElementById('viewer').addEventListener('close', () => {
    if (!viewer.open) mount({});
  });
  notes.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || !plain(event)) return;
    if (link.hash === '#screen') {
      event.preventDefault();
      topOfFilm();
      return;
    }
    const id = link.dataset.film;
    if (!id) return;
    event.preventDefault();
    if (active.angle && (active.angle.id === id || active.id === id)) {
      const choice = id === active.id ? 'main' : 'alternate';
      viewer.querySelector('[data-angle] [value="' + choice + '"]').click();
    } else if (current.id !== id) {
      history.replaceState(history.state, '', link.href);
      renderItem(findWork(id));
    }
    topOfFilm();
  });

  function show(study, item) {
    current = item;
    const key = location.hash.slice(1);
    const anchor = study.journal && (key === 'notes' || anchors.get(key) === study.journal);
    const camera = study.angle && key === study.angle.id;
    const address = anchor || camera ? study.href + '#' + key : workURL(item);
    if (location.pathname + location.search + location.hash !== address)
      history.replaceState(history.state, '', address);
    mount(study);
    if (!study.journal) return;
    for (const link of articles.querySelectorAll('.bench a[data-film]')) {
      if (link.dataset.film === study.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    }
    const link = $('note').querySelector('a');
    if (link) {
      link.href = study.href + '#' + item.field_note.anchor;
      link.onclick = event => {
        if (!plain(event)) return;
        event.preventDefault();
        if (item === study && !location.hash)
          history.replaceState(history.state, '', link.href);
        jump(item.field_note.anchor);
      };
    }
    if (anchor) requestAnimationFrame(() => { if (viewer.open && active === study) jump(key); });
  }
  return {resolve, show};
})();
