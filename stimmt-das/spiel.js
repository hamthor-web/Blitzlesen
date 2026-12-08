(() => {
  'use strict';

  const { profilesKey, activeKey, currentProfile } = MatchingResults;
  const app = document.querySelector('main');
  const { levels, limits, progress, validScore, label } = SatzErgebnisse;
  const screen = document.querySelector('#screen');
  const fitSentence = initCardTextFit(screen, '.sentence');
  const profileBadge = document.querySelector('#profileBadge');
  let pool;
  let profile;
  let round;
  let level;
  let limit;
  let timer;
  let stopFlight;

  function read(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function readProgress() {
    const row = read(profilesKey, []).find(row => row?.id === profile.id);
    return progress(row?.stimmtDas ?? row?.stimmtDasPreview);
  }

  function changeProgress(change) {
    try {
      const rows = read(profilesKey, []);
      const row = rows.find(row => row?.id === profile.id);
      if (!row || currentProfile()?.id !== profile.id) return false;
      const data = progress(row.stimmtDas ?? row.stimmtDasPreview);
      change(data);
      row.stimmtDas = data;
      delete row.stimmtDasPreview;
      localStorage.setItem(profilesKey, JSON.stringify(rows));
      return true;
    } catch {
      return false;
    }
  }

  function button(label, action, className = 'nav') {
    const control = document.createElement('button');
    control.type = 'button';
    control.className = className;
    control.textContent = label;
    control.addEventListener('click', action);
    return control;
  }

  function group(className, ...children) {
    const row = document.createElement('div');
    row.className = className;
    row.append(...children);
    return row;
  }

  function heading(label) {
    const element = document.createElement('h2');
    element.textContent = label;
    return element;
  }

  function sentence() {
    return group('sentence', round.current.text);
  }

  function syncScreenInteractivity() {
    screen.inert = app.hasAttribute('data-display-open') && screen.dataset.layout !== 'result';
  }

  function show(...children) {
    const moveFocus = screen.contains(document.activeElement);
    screen.replaceChildren(...children);
    syncScreenInteractivity();
    fitSentence();
    if (!moveFocus) return;
    const target = screen.querySelector('.sentence, h2, button');
    if (target) {
      target.tabIndex = target instanceof HTMLButtonElement ? 0 : -1;
      target.focus({ preventScroll: true });
    }
  }

  function stop() {
    clearInterval(timer);
    stopFlight?.();
    stopFlight = undefined;
    round = undefined;
  }

  function home() {
    stop();
    app.dataset.view = 'levels';
    delete screen.dataset.layout;
    const review = readProgress().review;
    const tiles = Object.entries(levels).map(([id, label]) => {
      const control = button(label, () => {
        level = id;
        chooseTime();
      }, 'tile');
      return control;
    });
    show(heading('Wie schwierig?'), group('choices levels', ...tiles),
      button('Meine Sätze zum Wiederholen (' + Object.keys(review).length + ')', showReview));
  }

  function chooseTime() {
    stop();
    app.dataset.view = 'setup';
    delete screen.dataset.layout;
    show(heading('Wie lange?'), group('choices times', ...limits.map(seconds =>
      button(seconds ? seconds + ' Sekunden' : 'Ohne Zeitlimit', () => ready(seconds), 'tile'))),
    button('Zurück', home));
  }

  function ready(seconds) {
    stop();
    app.dataset.view = 'ready';
    delete screen.dataset.layout;
    limit = seconds;
    show(heading(levels[level]), group('round-info', limit ? limit + ' Sekunden' : 'Ohne Zeitlimit'),
      group('sentence', 'So groß ist dein Lesefeld.'),
      group('actions', button('Zurück', chooseTime), button('Start', begin)));
  }

  function showReview() {
    stop();
    app.dataset.view = 'setup';
    delete screen.dataset.layout;
    const review = readProgress().review;
    const list = group('review-list');
    for (const item of pool.filter(item => Object.hasOwn(review, item.id))) {
      const solution = document.createElement('details');
      const label = document.createElement('summary');
      label.textContent = 'Lösung anzeigen';
      solution.append(label, item.truth ? 'Stimmt!' : 'Quatsch!');
      list.append(group('review-row', item.text, solution));
    }
    if (!list.childElementCount) list.textContent = 'Noch keine Sätze zum Wiederholen.';
    show(heading('Meine Sätze zum Wiederholen'), list, button('Zurück', home));
  }

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function begin() {
    app.dataset.view = 'round';
    const review = readProgress().review;
    const items = shuffle(pool.filter(item => item.level === level));
    const due = items.filter(item => Object.hasOwn(review, item.id));
    const queue = items.filter(item => !Object.hasOwn(review, item.id));
    due.forEach((item, index) => queue.splice(Math.min(queue.length, 2 + index * 4), 0, item));
    round = {
      queue, retries: [], answered: new Set(), shown: 0, score: 0,
      deadline: performance.now() + limit * 1000, pausedAt: null, disputed: false,
    };
    if (limit) timer = setInterval(updateClock, 100);
    next();
  }

  function secondsLeft() {
    return Math.max(0, Math.ceil((round.deadline - (round.pausedAt ?? performance.now())) / 1000));
  }

  function updateClock() {
    if (!round || round.pausedAt !== null) return;
    const remaining = secondsLeft();
    const clock = document.querySelector('#clock');
    if (clock) clock.textContent = remaining + ' s';
    if (!remaining) finish();
  }

  function next() {
    const retry = round.retries[0];
    const canRetry = retry && (retry.after <= round.shown || !round.queue.length);
    round.current = canRetry ? round.retries.shift().item : round.queue.shift();
    if (!round.current) {
      finish();
      return;
    }
    round.shown++;
    round.disputed = false;
    renderQuestion();
  }

  function renderQuestion() {
    const clock = group('round-info', limit ? secondsLeft() + ' s' : 'Ohne Zeitlimit');
    clock.id = 'clock';
    const status = group('round-info', clock, round.score + ' richtig');
    if (round.disputed) {
      show(status, sentence(), group('actions',
        button('Darüber reden', talk, 'nav discuss-highlight'),
        button('Weiter', () => resolve(false))));
      return;
    }
    show(status, sentence(), group('responses',
      button('Stimmt!', () => answer(true), 'response yes'),
      button('Quatsch!', () => answer(false), 'response no')),
    group('actions', button('Darüber reden', talk, 'nav subtle'), button('Runde beenden', finish)));
  }

  function pauseClock() {
    round.pausedAt ??= performance.now();
  }

  function resumeClock() {
    if (round.pausedAt === null) return;
    round.deadline += performance.now() - round.pausedAt;
    round.pausedAt = null;
  }

  function answer(value) {
    if (!round || round.pausedAt !== null) return;
    if (limit && !secondsLeft()) {
      finish();
      return;
    }
    if (value === round.current.truth) {
      resolve(true);
      return;
    }
    round.disputed = true;
    pauseClock();
    renderQuestion();
  }

  function resolve(correct) {
    const item = round.current;
    const first = !round.answered.has(item.id);
    round.answered.add(item.id);
    if (correct && first) {
      round.score++;
      if (Object.hasOwn(readProgress().review, item.id)) changeProgress(data => {
        if (!Object.hasOwn(data.review, item.id)) return;
        data.review[item.id]++;
        if (data.review[item.id] >= 2) delete data.review[item.id];
      });
    }
    if (!correct) {
      changeProgress(data => { data.review[item.id] = 0; });
      if (first) round.retries.push({ item, after: round.shown + 3 });
    }
    resumeClock();
    next();
  }

  function talk() {
    if (limit && !secondsLeft()) {
      finish();
      return;
    }
    pauseClock();
    show(heading('Darüber reden'), sentence(),
      group('responses',
        button('Richtig begründet', () => resolve(true), 'response yes'),
        button('Falsch', () => resolve(false), 'response no')),
      button('Zurück', () => {
        if (!round.disputed) resumeClock();
        renderQuestion();
      }));
  }

  function finish() {
    if (!round) return;
    const { score } = round;
    stop();
    app.dataset.view = 'result';
    screen.dataset.layout = 'result';
    const key = level + '-' + limit;
    const previous = readProgress();
    const best = Math.max(score, validScore(previous.best[key]) ? previous.best[key] : 0);
    const oldMarks = Array.isArray(previous.landings[key])
      ? previous.landings[key].filter(value => value > 0 && validScore(value))
      : [];
    const saved = changeProgress(data => {
      data.best[key] = best;
      if (score > 0) data.landings[key] = [...new Set([...oldMarks, score])];
      data.history.push({ key, score, timestamp: Date.now() });
    });
    const world = group('cloud-world');
    world.setAttribute('role', 'region');
    world.setAttribute('aria-label', 'Wolkenweg');
    world.tabIndex = 0;
    const title = heading(label(key));
    const scoreText = group('result-score', score === 1 ? '1 richtige Antwort' : score + ' richtige Antworten');
    const bestText = group('result-best', 'Bestwert: ' + best);
    const warning = group('storage-warning', saved ? '' : 'Dieses Ergebnis konnte nicht gespeichert werden.');
    warning.setAttribute('role', 'status');
    const actions = group('result-actions', button('Noch einmal', () => ready(limit)), button('‹ Zurück zur Auswahl', home));
    const replay = score > 0
      ? button('Ballonfahrt abspielen', () => play(true), 'flight-action')
      : group('flight-note', 'Der Ballon bleibt am Start.');
    function play(allowMotion = false) {
      stopFlight?.();
      world.replaceChildren();
      world.setAttribute('aria-label', 'Wolkenweg');
      if (score > 0) replay.hidden = true;
      stopFlight = window.renderBalloonFlight(world, oldMarks, score, best, {
        allowMotion,
        onLand: () => { replay.hidden = false; },
      });
    }
    show(title, group('result-scores', scoreText, bestText),
      group('result-scene', world, replay), warning, actions);
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    play();
  }

  function updateProfile() {
    const selected = currentProfile();
    if (!selected || (profile && selected.id !== profile.id)) {
      stop();
      location.replace('../');
      return false;
    }
    profile = selected;
    profileBadge.textContent = 'Profil: ' + profile.name;
    return true;
  }

  document.querySelector('header .nav').addEventListener('click', stop);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', event => {
    if (event.persisted && updateProfile() && pool) home();
  });
  window.addEventListener('storage', event => {
    if ([null, activeKey, profilesKey].includes(event.key)) updateProfile();
  });

  async function init() {
    if (!updateProfile()) return;
    let pausedRound;
    window.initDisplaySettings(document, app, 'stimmt-das', {
      before: screen,
      readingBaseline: 1.5,
      onToggle(open) {
        app.toggleAttribute('data-display-open', open);
        syncScreenInteractivity();
        if (open && round?.pausedAt === null) {
          pausedRound = round;
          pauseClock();
        }
        if (!open) {
          if (round && round === pausedRound) resumeClock();
          pausedRound = undefined;
        }
      },
    });
    try {
      const response = await fetch('saetze.json');
      if (!response.ok) throw new Error('Satzpool fehlt');
      pool = await response.json();
      home();
    } catch {
      show(heading('Die Sätze konnten nicht geladen werden.'),
        button('Noch einmal laden', () => location.reload()));
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('../sw.js').catch(error => console.warn('Offline:', error));
    }
  }

  void init();
})();
