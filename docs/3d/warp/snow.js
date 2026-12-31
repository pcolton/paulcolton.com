// Whiteout. The plot follows a 16 cm section at the center of the plow.
// Each recorded frame has a speed in cm/s, heights in mm and a list of
// points (x, z in mm) with velocity relative to the blade (vx, vz in cm/s).
window.setupSnow = (film) => {
  const tests = document.getElementById('snow-tests');
  const passes = tests.querySelectorAll('button');
  const images = tests.querySelectorAll('img');
  passes.forEach((button, index) => {
    button.onclick = () => {
      passes.forEach((option, i) => option.setAttribute('aria-pressed', i === index));
      images.forEach((image, i) => image.hidden = i !== index);
    };
  });
  tests.querySelector('[role=group]').hidden = false;

  const figure = document.getElementById('snow-roll');
  const canvas = figure.querySelector('canvas');
  const slider = document.getElementById('snow-frame');
  const play = document.getElementById('snow-play');
  const watch = document.getElementById('snow-watch');
  const count = Number(slider.max);
  const c = canvas.getContext('2d');

  // Load the measurements only when the reader approaches the field notes.
  async function load() {
    try {
      const response = await fetch(film.localBase + 'whiteout-flow.json');
      if (!response.ok) return;
      const source = await response.json();
      if (Object.keys(source.data).length !== count) return;
      start(source);
    } catch {
      // A captioned still of the same view is already in the page.
    }
  }

  if (!c || !film) return;
  if ('IntersectionObserver' in window) {
    const loader = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        loader.disconnect();
        load();
      }
    }, {rootMargin:'500px'});
    loader.observe(figure);
  } else load();

  function start(source) {
    // The reader can switch films while the measurements are in flight.
    const height = figure.querySelector('#snow-height');
    const speed = figure.querySelector('#snow-speed');
    const frameLabel = figure.querySelector('#snow-clock');
    const draw = section(source);
    let frame = Number(slider.value);
    let tick;

    function stop() {
      cancelAnimationFrame(tick);
      tick = undefined;
      play.textContent = 'Play';
      play.setAttribute('aria-label', 'Play surface motion');
    }

    function show(n) {
      frame = n;
      const [velocity, heights, vectors] = source.data[n];
      slider.value = n;
      frameLabel.textContent = 'Frame ' + n;
      const peak = (Math.max(...heights) / 10).toFixed(1) + ' cm';
      const moving = (velocity * .036).toFixed(2) + ' km/h';
      height.textContent = peak;
      speed.textContent = moving;
      slider.setAttribute('aria-valuetext', 'Frame ' + n + ' of ' + count + ', crest ' + peak + ', plow speed ' + moving);
      draw(heights, vectors);
    }

    slider.oninput = () => {
      stop();
      show(Number(slider.value));
    };
    play.onclick = () => {
      if (tick !== undefined) return stop();
      if (frame === count) show(1);
      const first = frame;
      const start = performance.now();
      play.textContent = 'Pause';
      play.setAttribute('aria-label', 'Pause surface motion');
      function animate(now) {
        const next = Math.min(count, first + Math.floor(Math.max(0, now - start) * film.fps / 1000));
        if (next !== frame) show(next);
        if (frame === count) stop();
        else tick = requestAnimationFrame(animate);
      }
      tick = requestAnimationFrame(animate);
    };
    watch.onclick = () => {
      stop();
      viewer.scrollTop = 0;
      const video = document.querySelector('#screen video');
      video.focus({preventScroll:true});
      video.currentTime = (frame - 1) / film.fps;
      video.play().catch(() => { /* Keep native Play available for gesture policies. */ });
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    viewer.addEventListener('close', stop);
    viewer.addEventListener('play', stop, true);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting) stop();
      }).observe(figure);
    }
    show(frame);
    figure.querySelector('img').hidden = true;
    new ResizeObserver(() => show(frame)).observe(canvas);
  }

  function section(source) {
    // Equal physical scales on both axes. Coordinates are in metres.
    const k = 464, scale = k * .03, x = u => 365 + k * u, y = z => 405 - k * z;
    const curve = Array.from({length:101}, (_, i) => {
      const z = .137 + (.706 - .137) * i / 100;
      const u = Math.max(0, Math.min(.366, z - .158));
      return [x(-.82 * u + 2.76 * u * u), y(z)];
    });
    const steel = [...curve, ...curve.map(([a, b]) => [a - k * .128, b]).reverse()];
    function line(points, stroke, width = 1, fill) {
      c.beginPath();
      for (const [i, p] of points.entries()) i ? c.lineTo(...p) : c.moveTo(...p);
      if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
      if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    }
    function arrow(a, b, dx, dy, width) {
      const length = Math.hypot(dx, dy);
      if (length < 2) return;
      const h = Math.min(length / 2, width * 2.15), d = length / 2;
      const color = dy < -.2 * scale ? '#ffb773' : dy > .2 * scale ? '#77cff9' : '#ced9e1';
      c.save();
      c.translate(a,b);
      c.rotate(Math.atan2(dy, dx));
      for (const [stroke, w] of [['#0c1824', width + 2.6], [color, width]]) {
        line([[-d, 0], [d, 0]], stroke, w);
        line([[d-h, -.64*h], [d, 0], [d-h, .64*h]], stroke, w);
      }
      c.restore();
    }
    return (heights, vectors) => {
      const small = canvas.clientWidth < 480;
      const resolution = Math.max(960, Math.min(2560, Math.round(canvas.clientWidth * devicePixelRatio)));
      if (canvas.width !== resolution) {
        canvas.width = resolution;
        canvas.height = Math.round(resolution * 490 / 1280);
      }
      c.setTransform(canvas.width / 1280, 0, 0, canvas.height / 490, 0, 0);
      c.clearRect(0, 0, 1280, 490);
      c.lineCap = c.lineJoin = 'round';
      c.font = '500 ' + (small ? 39 : 27) + 'px ui-monospace, Menlo, monospace';
      c.fillStyle = '#baccd7';
      const left = x(source.offset), right = x(source.offset + heights.length * source.pitch);
      c.textAlign = 'right';
      for (const z of [0, .2, .4, .6]) {
        line([[left, y(z)], [right, y(z)]], '#2b414f', 1.8);
        c.fillText(Math.round(100*z), left - 18, y(z) + 10);
      }
      c.fillText('cm', left - 18, y(.6) - 41);
      c.textAlign = 'center';
      for (const u of [0, .5, 1, 1.5]) {
        line([[x(u), y(.68)], [x(u), y(0)]], '#2b414f', 1.8);
        c.fillText(u + ' m', x(u), y(0) + 57);
      }
      const trace = heights.map((z, i) => [x(source.offset + source.pitch * (i + .5)), y(z * .001)]);
      const gradient = c.createLinearGradient(0, y(.65), 0, y(0));
      gradient.addColorStop(0, '#527794');
      gradient.addColorStop(1, '#20394d');
      line([[left, y(0)], ...trace, [right, y(0)]], null, 0, gradient);
      line(trace, '#adccdf', 2);
      line(steel, '#c6dae7', 2.5, '#495e6e');
      c.save();
      c.clip();
      for (let d = -260; d <= 470; d += 14) line([[185, 34+d], [485, d-221]], '#8299ab', 1.8);
      c.restore();
      line(curve, '#dbe7f0', 4);
      line([[x(-.43), y(.55)], [x(-.34), y(.55)], [x(-.144), y(.48)]], '#a6becc', 2);
      c.fillStyle = '#d5e1ea';
      c.fillText('Blade', x(-.35), y(.55) - 14);
      // Arrow length is 30 ms of surface travel, with a ±0.2 m/s level band.
      for (let i = 0; i < vectors.length; i += 4) {
        arrow(x(vectors[i] / 1000), y(vectors[i+1] / 1000),
          scale * vectors[i+2] / 100, -scale * vectors[i+3] / 100, small ? 6.4 : 4.65);
      }
    };
  }
};
