(() => {
  'use strict';

  const controls = [
    {key:'reading', label:'Schriftgröße', min:80, max:150},
    {key:'field', label:'Spielfeldgröße', min:75, max:140},
  ];

  window.initDisplaySettings = function (scope, target, game) {
    const details = scope.querySelector('[data-display-settings]');
    if (!details) return;

    const storageKey = 'blitzlesen-darstellung-v1:' + game;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
    const values = {reading:100, field:100};
    const fields = document.createElement('div');
    fields.className = 'display-fields';
    for (const {key, label, min, max} of controls) {
      const row = document.createElement('div');
      row.className = 'display-control';
      const caption = document.createElement('label');
      const slider = document.createElement('input');
      const output = document.createElement('output');
      slider.type = 'range';
      slider.id = game + '-display-' + key;
      slider.min = min;
      slider.max = max;
      caption.htmlFor = slider.id;
      caption.textContent = label;
      output.setAttribute('for', slider.id);
      output.setAttribute('aria-hidden', 'true');

      function update(value) {
        values[key] = value;
        target.style.setProperty('--' + key + '-scale', value / 100);
        target.toggleAttribute('data-size-adjusted', values.reading !== 100 || values.field !== 100);
        target.toggleAttribute('data-wide-field', values.field > 112);
        target.toggleAttribute('data-large-type', values.reading > 110);
        slider.value = value;
        slider.setAttribute('aria-valuetext', value + ' Prozent');
        output.value = value + ' %';
      }

      const value = saved?.[key];
      update(Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : 100);
      slider.addEventListener('input', () => {
        update(slider.valueAsNumber);
        try { localStorage.setItem(storageKey, JSON.stringify(values)); } catch {}
      });
      row.append(caption, output, slider);
      fields.append(row);
    }
    details.append(fields);
    details.hidden = false;

    document.addEventListener('pointerdown', event => {
      if (details.open && !event.composedPath().includes(details)) details.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || !details.open) return;
      details.open = false;
      details.querySelector('summary').focus();
    });
  };
})();
