(() => {
  'use strict';

  const controls = [
    {key:'reading', label:'Schrift', min:80, max:150},
    {key:'field', label:'Spielfeld', min:75, max:140},
    {key:'reward', label:'Belohnungsanimation', min:70, max:100},
  ];

  window.initDisplaySettings = function (scope, target, game) {
    const storageKey = 'blitzlesen-darstellung-v1:' + game;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
    const values = {reading:100, field:100, reward:100};
    const views = new Map(controls.map(({key}) => [key, []]));

    function update(key, value) {
      values[key] = value;
      target.style.setProperty('--' + key + '-scale', value / 100);
      target.toggleAttribute('data-size-adjusted', values.reading !== 100 || values.field !== 100);
      for (const {slider, output} of views.get(key)) {
        slider.value = value;
        slider.setAttribute('aria-valuetext', value + ' Prozent');
        output.value = value + ' %';
      }
    }

    for (const {key, min, max} of controls) {
      const value = saved?.[key];
      update(key, Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : 100);
    }

    scope.querySelectorAll('[data-display-settings]').forEach((details, panelIndex) => {
      const fields = document.createElement('div');
      fields.className = 'display-fields';
      for (const {key, label, min, max} of controls) {
        const row = document.createElement('div');
        row.className = 'display-control';
        const caption = document.createElement('label');
        const slider = document.createElement('input');
        const output = document.createElement('output');
        slider.type = 'range';
        slider.id = game + '-display-' + panelIndex + '-' + key;
        slider.min = min;
        slider.max = max;
        caption.htmlFor = slider.id;
        caption.textContent = label;
        output.setAttribute('for', slider.id);
        output.setAttribute('aria-hidden', 'true');
        views.get(key).push({slider, output});
        update(key, values[key]);
        slider.addEventListener('input', () => {
          update(key, slider.valueAsNumber);
          try { localStorage.setItem(storageKey, JSON.stringify(values)); } catch {}
        });
        row.append(caption, output, slider);
        fields.append(row);
      }
      details.append(fields);
      details.hidden = false;
    });
  };
})();
