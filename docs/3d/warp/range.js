// The same MP4 timeline is available in two grades. Keep a single media element
// so native controls, chapter callbacks, volume and mute survive a change.
(() => {
  let preference = 'auto';

  window.attachWarpRange = (video, item) => {
    const panel = document.querySelector('[data-range]');
    const choices = panel.querySelectorAll('button');
    const status = panel.querySelector('[role=status]');
    const display = matchMedia('(dynamic-range: high)');
    const canDecode = video.canPlayType('video/mp4; codecs="' + (item.hdr_codec || 'hvc1.2.4.L153.B0') + '"');
    const events = new AbortController();
    const on = (name, action) => video.addEventListener(name, action, {signal: events.signal});
    let hdr, timer, position = 0, resume = false, failed = false;

    function select() {
      const useHDR = !failed && (preference === 'hdr' ||
        (preference === 'auto' && display.matches && Boolean(canDecode)));
      for (const choice of choices) choice.setAttribute('aria-pressed', choice.value === preference);
      status.textContent = failed ? 'HDR unavailable · Using SDR' : useHDR ? 'Using HDR10' : 'Using SDR';
      if (hdr === useHDR && !video.error) return;
      clearTimeout(timer);
      const initial = hdr === undefined;
      hdr = useHDR;
      const speed = video.playbackRate;
      if (!initial && !video.error && !failed) {
        resume = !video.paused && !video.ended;
        if (video.readyState || video.currentTime) position = video.currentTime;
      }
      video.src = useHDR ? item.hdr : item.video;
      if (initial) return;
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
      if (hdr && resume) timer = setTimeout(recover, 12000);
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
    const onDisplayChange = () => { if (preference === 'auto') select(); };
    display.addEventListener('change', onDisplayChange);
    panel.hidden = false;
    select();
    return () => {
      clearTimeout(timer);
      events.abort();
      display.removeEventListener('change', onDisplayChange);
      for (const choice of choices) choice.onclick = null;
      panel.hidden = true;
      video.pause();
      video.removeAttribute('src');
      video.load();
    };
  };
})();
