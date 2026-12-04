(() => {
  'use strict';

  const controls = [
    {key:'reading', label:'Schriftgröße', min:80, max:150},
    {key:'field', label:'Spielfeldgröße', min:75, max:140},
  ];

  window.initDisplaySettings = function (scope, target, game, { before, onToggle, readingBaseline = 1, readingDefault = 100 } = {}) {
    const details = scope.querySelector('[data-display-settings]');
    if (!details) return;

    const storageKey = 'blitzlesen-darstellung-v1:' + game;
    let saved;
    try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
    const values = {reading:readingDefault, field:100};
    if (readingBaseline !== 1) values.readingBaseline = readingBaseline;
    const trigger = details.querySelector('summary');
    const dialog = document.createElement('dialog');
    const title = document.createElement('h2');
    const fields = document.createElement('div');
    const close = document.createElement('button');
    dialog.className = 'display-dialog';
    dialog.id = game + '-display-dialog';
    title.id = dialog.id + '-title';
    title.textContent = 'Größe ändern';
    dialog.setAttribute('aria-labelledby', title.id);
    trigger.setAttribute('aria-controls', dialog.id);
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-expanded', 'false');
    fields.className = 'display-fields';
    close.className = 'display-close';
    close.type = 'button';
    close.textContent = 'Fertig';
    close.autofocus = !before;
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
        const baseline = key === 'reading' ? readingBaseline : 1;
        target.style.setProperty('--' + key + '-scale', value * baseline / 100);
        target.toggleAttribute('data-size-adjusted', values.reading !== 100 || values.field !== 100);
        target.toggleAttribute('data-wide-field', values.field > 112);
        target.toggleAttribute('data-large-type', values.reading * readingBaseline > 110);
        slider.value = value;
        slider.setAttribute('aria-valuetext', value + ' Prozent');
        output.value = value + ' %';
      }

      let value = saved?.[key];
      if (key === 'reading' && readingBaseline !== 1 && Number.isInteger(value)) {
        const previousBaseline = saved.readingBaseline === readingBaseline ? readingBaseline : 1;
        value = Math.round(value * previousBaseline / readingBaseline);
      }
      update(Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : values[key]);
      slider.addEventListener('input', () => {
        update(slider.valueAsNumber);
        try { localStorage.setItem(storageKey, JSON.stringify(values)); } catch {}
      });
      row.append(caption, output, slider);
      fields.append(row);
    }
    dialog.append(title, fields, close);
    if (before) {
      dialog.classList.add('display-inline');
      before.before(dialog);
    } else {
      details.after(dialog);
    }
    details.hidden = false;

    trigger.addEventListener('click', event => {
      event.preventDefault();
      if (dialog.open) {
        if (before) dialog.close();
        return;
      }
      if (before) {
        dialog.show();
        dialog.querySelector('input').focus({ preventScroll: true });
      } else {
        dialog.showModal();
      }
      trigger.setAttribute('aria-expanded', 'true');
      onToggle?.(true);
    });
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      trigger.setAttribute('aria-expanded', 'false');
      onToggle?.(false);
      trigger.focus({ preventScroll: true });
    });
    if (before) {
      dialog.addEventListener('keydown', event => {
        if (event.key === 'Escape') dialog.close();
      });
    }
    return dialog;
  };
})();
