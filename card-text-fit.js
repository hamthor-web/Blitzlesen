(() => {
  'use strict';

  const measure = document.createElement('canvas').getContext('2d');

  window.initCardTextFit = function (container, selector, { singleLine = false } = {}) {
    function refresh() {
      const cards = selector ? [...container.querySelectorAll(selector)] : [container];
      for (const card of cards) card.style.removeProperty('font-size');
      if (!measure) return;

      let groupSize = Infinity;
      const visibleCards = [];
      for (const card of cards) {
        const { width } = card.getBoundingClientRect();
        if (!width) continue;
        const style = getComputedStyle(card);
        const available = width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
          - parseFloat(style.borderLeftWidth) - parseFloat(style.borderRightWidth);
        if (available <= 0) continue;

        const preferred = parseFloat(style.fontSize);
        const text = card.textContent.trim();
        const words = singleLine ? [text] : text.split(/\s+/);
        measure.font = style.fontStyle + ' ' + style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
        const spacing = parseFloat(style.letterSpacing) || 0;
        const widest = Math.max(...words.map(word => measure.measureText(word).width + spacing * word.length));
        const fitting = widest > available ? preferred * Math.max(0, available - 1) / widest : preferred;

        groupSize = Math.min(groupSize, fitting);
        visibleCards.push({ card, preferred });
      }

      for (const { card, preferred } of visibleCards) {
        if (groupSize < preferred) card.style.fontSize = groupSize + 'px';
      }
    }

    let lastWidth;
    new ResizeObserver(([entry]) => {
      const { width } = entry.contentRect;
      if (width === lastWidth) return;
      lastWidth = width;
      refresh();
    }).observe(container);

    window.addEventListener('resize', refresh);
    document.addEventListener('input', event => {
      if (event.composedPath()[0].matches('.display-control input')) refresh();
    });
    return refresh;
  };
})();
