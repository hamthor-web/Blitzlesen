(() => {
  'use strict';

  const width = 600;
  const cloudWidth = 105;
  const columns = 5;

  function svgElement(name, attributes = {}) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }

  function shape(id, geometry, path, source) {
    const artwork = svgElement('symbol', { id, viewBox: geometry });
    const mask = svgElement('clipPath', { id: id + '-mask' });
    mask.append(svgElement('path', { d: path }));
    const [, , w, h] = geometry.split(' ');
    artwork.append(mask, svgElement('image', {
      href: new URL(source, assetBase), width: w, height: h, 'clip-path': 'url(#' + id + '-mask)',
    }));
    return artwork;
  }

  function artwork() {
    const defs = svgElement('defs');
    defs.append(
      shape('flight-cloud', '0 0 115 72',
        'M 3,48 C 0,34 16,20 31,21 C 40,7 55,-1 68,6 C 78,8 83,16 87,22 C 101,20 111,26 112,37 C 120,56 101,62 82,61 C 72,70 43,71 33,64 C 16,69 6,60 3,48 Z',
        'wolkenweg-wolke.webp'),
      shape('flight-balloon', '0 0 159 175',
        'M 32,102 C 5,91 0,63 12,40 C 23,16 47,4 76,2 C 111,0 136,13 148,35 C 164,61 153,81 140,91 L 126,131 L 130,146 L 126,169 L 106,173 L 72,171 L 60,163 L 58,144 L 62,134 Z',
        'wolkenweg-ballon.webp'));
    return defs;
  }

  const assetBase = new URL('.', document.currentScript.src);
  const assets = ['wolkenweg-ballon.webp', 'wolkenweg-wolke.webp'].map(file => {
    const image = new Image();
    image.src = new URL(file, assetBase);
    return image.decode().catch(() => undefined);
  });

  function renderBalloonFlight(world, previousMarks, result, best, { allowMotion = false, onLand } = {}) {
    const marks = new Set(previousMarks.filter(value => Number.isInteger(value) && value > 0));
    const count = Math.max(10, Math.ceil(Math.max(best, ...marks) / 10) * 10);
    const height = 250 + (Math.ceil(count / columns) - 1) * 113;
    const scene = svgElement('svg', { viewBox: '0 0 ' + width + ' ' + height, 'aria-hidden': 'true' });
    const cloudLayer = svgElement('g');
    const sparkleLayer = svgElement('g', { class: 'sparkles' });
    const balloon = svgElement('use', {
      href: '#flight-balloon', x: -57, y: -143, width: 114, height: 126, class: 'flight-balloon',
    });
    const points = [[57, height - 23]];
    const labels = [];
    for (let i = 0; i < count; i++) {
      const row = Math.floor(i / columns);
      const column = i % columns;
      const x = 68 + (row % 2 ? columns - 1 - column : column) * 116;
      const y = height - 76 - row * 113 + 18 - column * 9;
      points.push([x, y]);
      const cloud = svgElement('g', { transform: 'translate(' + x + ' ' + y + ')', 'data-cloud': i + 1 });
      const label = svgElement('text', { 'text-anchor': 'middle', y: 8 });
      label.textContent = marks.has(i + 1) ? i + 1 : '';
      labels.push(label);
      cloud.append(svgElement('use', {
        href: '#flight-cloud', x: -cloudWidth / 2, y: -31, width: cloudWidth, height: 66,
      }), label);
      cloudLayer.append(cloud);
    }
    scene.append(artwork(), sparkleLayer, cloudLayer, balloon);
    world.append(scene);

    let position = points[0];
    let animation;
    function centerCamera() {
      const scale = scene.getBoundingClientRect().width / width;
      world.scrollTop = (position[1] - 65) * scale - world.clientHeight / 2;
    }

    function move(x, y) {
      position = [x, y];
      balloon.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
      centerCamera();
    }

    function land() {
      if (result > 0) labels[result - 1].textContent = result;
      move(...points[result]);
      world.setAttribute('aria-label', result ? 'Wolkenweg, gelandet auf Wolke ' + result : 'Wolkenweg, Ballon am Start');
      onLand?.();
    }

    const observer = new ResizeObserver(centerCamera);
    observer.observe(world);
    let stopped = false;
    const stop = () => {
      stopped = true;
      observer.disconnect();
      cancelAnimationFrame(animation);
    };
    move(...points[0]);
    if (!result || (!allowMotion && matchMedia('(prefers-reduced-motion: reduce)').matches)) {
      land();
      return stop;
    }
    let start;
    const duration = Math.min(7800, 1050 + result * 320);
    let emittedAt = -Infinity;
    function frame(now) {
      if (!world.isConnected) return;
      start ??= now;
      const ratio = Math.min(1, (now - start) / duration);
      const step = ratio * result;
      const index = Math.floor(step);
      const fraction = step - index;
      const [fromX, fromY] = points[index];
      const [toX, toY] = points[Math.min(index + 1, result)];
      const x = fromX + (toX - fromX) * fraction;
      const y = fromY + (toY - fromY) * fraction - Math.sin(Math.PI * fraction) * 22;
      move(x, y);
      if (now - emittedAt > 72) {
        emittedAt = now;
        const glint = svgElement('path', {
          d: 'M 0 -7 Q 1 -1 6 0 Q 1 1 0 7 Q -1 1 -6 0 Q -1 -1 0 -7 Z',
          transform: 'translate(' + (x + (Math.random() - .5) * 30) + ' ' + (y - 13 + Math.random() * 18) + ')',
        });
        sparkleLayer.append(glint);
      }
      if (ratio < 1) animation = requestAnimationFrame(frame);
      else land();
    }
    Promise.all(assets).then(() => {
      if (!stopped && world.isConnected) animation = requestAnimationFrame(frame);
    });
    return stop;
  }

  window.renderBalloonFlight = renderBalloonFlight;
})();
