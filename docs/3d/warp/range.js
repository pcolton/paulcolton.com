// Keep one native player when changing delivery hosts, grades or camera views.
// SDR-only films use the same fallback without exposing the grade selector.
(() => {
  let preference = 'auto';

  window.attachWarpRange = (video, item) => {
    const panel = document.querySelector('[data-range]');
    const choices = panel.querySelectorAll('.range-options button');
    const angles = panel.querySelector('[data-angle]');
    const cameras = angles.querySelectorAll('button');
    let alternate = Boolean(item.angle && location.hash === '#' + item.angle.id);
    const hasHDR = Boolean(item.hdr);
    let useCDN = Boolean(item.cdn);
    let source;
    const status = panel.querySelector('[role=status]');
    const display = matchMedia('(dynamic-range: high)');
    const canDecode = video.canPlayType('video/mp4; codecs="' + (item.hdr_codec || 'hvc1.2.4.L153.B0') + '"');
    const events = new AbortController();
    const on = (name, action) => video.addEventListener(name, action, {signal: events.signal});
    let hdr, timer, position = 0, resume = false, failed = false;

    function select() {
      const useHDR = hasHDR && !failed && (preference === 'hdr' ||
        (preference === 'auto' && display.matches && Boolean(canDecode)));
      for (const choice of choices) choice.setAttribute('aria-pressed', choice.value === preference);
      status.textContent = failed ? 'HDR unavailable · Using SDR' : useHDR ? 'Using HDR10' : 'Using SDR';
      const view = alternate ? item.angle : item;
      const file = useHDR ? view.hdr : view.video;
      const next = useCDN ? new URL(file, item.cdn).href : file;
      if (source === next && !video.error) return;
      clearTimeout(timer);
      const initial = hdr === undefined;
      hdr = useHDR;
      const speed = video.playbackRate;
      if (!initial && !video.error && !failed) {
        resume = !video.paused && !video.ended;
        if (video.readyState || video.currentTime) position = video.currentTime;
      }
      if (item.angle) {
        for (const button of cameras) button.setAttribute('aria-pressed', (button.value === 'alternate') === alternate);
        video.poster = view.image;
        video.setAttribute('aria-label', alternate ? item.title + ' · ' + view.label : item.title);
        document.getElementById('full').href = view.image;
      }
      source = next;
      video.src = next;
      // Choosing a camera or grade on the poster should not fetch the movie.
      if (initial || (!resume && !position)) return;
      video.load();
      video.playbackRate = speed;
      if (position) video.currentTime = position;
      if (resume) {
        video.play().catch(() => { /* Keep native Play available for gesture policies. */ });
        watch();
      }
    }

    function recover() {
      clearTimeout(timer);
      // A CDN outage should keep the selected grade, camera and playhead.
      // A codec failure calls for SDR on the same host instead.
      const unsupportedHDR = hdr && (!canDecode || video.error?.code === MediaError.MEDIA_ERR_DECODE);
      if (useCDN && !unsupportedHDR) {
        useCDN = false;
        select();
        return;
      }
      if (!hdr) {
        status.textContent = 'SDR unavailable · Try again later';
        return;
      }
      failed = true;
      if (preference === 'hdr') preference = 'sdr';
      select();
    }

    function watch() {
      clearTimeout(timer);
      if ((useCDN || hdr) && resume) timer = setTimeout(recover, 12000);
    }

    on('error', () => { if (video.error) recover(); });
    on('play', () => {
      resume = true;
      if (video.currentTime) position = video.currentTime;
      watch();
    });
    on('waiting', watch);
    on('playing', () => clearTimeout(timer));
    on('pause', () => {
      if (!video.error && video.paused) { resume = false; clearTimeout(timer); }
    });
    on('ended', () => { resume = false; clearTimeout(timer); });
    on('seeking', () => { position = video.currentTime; watch(); });
    on('timeupdate', () => {
      if (video.error || !video.readyState || video.seeking) return;
      if (video.currentTime > position && !video.paused) clearTimeout(timer);
      position = video.currentTime;
    });
    for (const choice of choices) choice.onclick = () => {
      preference = choice.value;
      failed = false;
      select();
    };
    angles.hidden = !item.angle;
    if (item.angle) {
      angles.querySelector('[value=alternate]').textContent = item.angle.label;
      for (const camera of cameras) camera.onclick = () => {
        const requested = camera.value === 'alternate';
        if (alternate === requested) return;
        alternate = requested;
        failed = false;
        history.replaceState(history.state, '', '#' + (alternate ? item.angle.id : item.id));
        select();
      };
    }
    const onDisplayChange = () => { if (preference === 'auto') select(); };
    if (hasHDR) display.addEventListener('change', onDisplayChange);
    panel.hidden = !hasHDR;
    select();
    return () => {
      clearTimeout(timer);
      events.abort();
      display.removeEventListener('change', onDisplayChange);
      for (const choice of [...choices, ...cameras]) choice.onclick = null;
      angles.hidden = true;
      panel.hidden = true;
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  };
})();
