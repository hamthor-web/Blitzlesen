'use strict';

(() => {
  const groups = {
    farben: {
      Weiß: ['Schnee', 'Milch', 'Salz', 'Zucker'],
      Gelb: ['Sonnenblume', 'Zitrone', 'Sonne'],
      Orange: ['Orange', 'Mandarine', 'Kürbis'],
      Grün: ['Gras', 'Gurke', 'Erbse'],
      Rot: ['Erdbeere', 'Kirsche', 'Tomaten'],
      Schwarz: ['Ruß', 'Kohle', 'Rabe'],
    },
    begleiter: {
      der: ['Hund', 'Baum', 'Tisch'],
      die: ['Maus', 'Blume', 'Tasse'],
      das: ['Haus', 'Buch', 'Kind'],
      ein: ['Hund', 'Baum', 'Haus', 'Buch', 'Tisch', 'Kind'],
      eine: ['Maus', 'Blume', 'Tasse'],
    },
    pronomen: {
      ich: ['spiele', 'lache', 'lese'],
      du: ['spielst', 'lachst', 'liest'],
      'er/sie/es': ['spielt', 'lacht', 'liest'],
      wir: ['spielen', 'lachen', 'lesen'],
      ihr: ['spielt', 'lacht', 'lest'],
      sie: ['spielen', 'lachen', 'lesen'],
    },
    reime: {
      Haus: ['Maus', 'Laus', 'raus'],
      Hand: ['Sand', 'Land', 'Wand'],
      Hut: ['Mut', 'gut', 'Wut'],
      Bein: ['Stein', 'klein', 'fein'],
      Buch: ['Tuch', 'Fluch'],
      Baum: ['Raum', 'Traum', 'Schaum'],
      Ball: ['Fall', 'Knall', 'Schall'],
      Fisch: ['Tisch', 'frisch'],
      Licht: ['dicht', 'Sicht', 'Gesicht'],
      Stern: ['gern', 'fern', 'Kern'],
      Mund: ['Hund', 'rund'],
      Hase: ['Nase', 'Blase', 'Phase'],
      Katze: ['Tatze', 'Matratze', 'Glatze'],
      Kanne: ['Tanne', 'Wanne', 'Panne'],
      Gabel: ['Kabel', 'Nabel'],
      Sonne: ['Tonne', 'Wonne'],
      Regen: ['Segen', 'fegen', 'legen'],
      Hose: ['Rose', 'Dose', 'lose'],
      Eis: ['Kreis', 'Reis', 'Preis'],
      Herz: ['Schmerz', 'Scherz'],
      Boot: ['Brot', 'rot', 'Not'],
      Fluss: ['Kuss', 'Nuss', 'Schluss'],
      Topf: ['Kopf', 'Zopf'],
      Tasse: ['Kasse', 'Klasse', 'Masse'],
      Ring: ['Ding', 'ging', 'fing'],
      Zahn: ['Hahn', 'Bahn', 'Kahn'],
      Nacht: ['Macht', 'Pracht', 'acht'],
      Meer: ['leer', 'schwer', 'sehr'],
      Kleid: ['Leid', 'Neid', 'Zeit'],
      Wind: ['Kind', 'blind', 'sind'],
      Brett: ['nett', 'Bett', 'fett'],
      Schaf: ['Schlaf', 'brav', 'traf'],
      Stock: ['Rock', 'Bock', 'Block'],
      Decke: ['Ecke', 'Schnecke', 'Hecke'],
      Fee: ['See', 'Tee', 'Schnee'],
      Tor: ['Ohr', 'Chor', 'vor'],
      Teller: ['Keller', 'heller', 'schneller'],
    },
  };
  const colors = {
    Weiß: ['#fff', '#18384e'],
    Gelb: ['#f4d535', '#18384e'],
    Orange: ['#f59b35', '#18384e'],
    Grün: ['#58a64d', '#132f1a'],
    Rot: ['#bd2929', '#fff'],
    Schwarz: ['#252525', '#fff'],
  };

  function shuffle(items) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  function deck(items) {
    let remaining = [];
    let last;
    return () => {
      if (!remaining.length) {
        remaining = shuffle(items);
        if (remaining[0] === last && remaining.length > 1) {
          const i = 1 + Math.floor(Math.random() * (remaining.length - 1));
          [remaining[0], remaining[i]] = [remaining[i], remaining[0]];
        }
      }
      last = remaining.shift();
      return last;
    };
  }

  function makeQuestions(mode, rows) {
    const nextPrompt = deck(Object.keys(rows));
    const pool = [...new Set(Object.values(rows).flat())];
    const answers = new Map(Object.entries(rows).map(([prompt, words]) => [prompt, deck(words)]));
    return () => {
      const prompt = nextPrompt();
      const answer = answers.get(prompt)();
      const valid = new Set(rows[prompt]);
      // Das freistehende „sie“ kann für eine einzelne Person oder mehrere stehen.
      if (mode === 'pronomen' && prompt === 'sie') {
        groups.pronomen['er/sie/es'].forEach(word => valid.add(word));
      }
      const distractors = shuffle(pool.filter(word => !valid.has(word))).slice(0, 3);
      return {prompt, answer, choices: shuffle([answer, ...distractors])};
    };
  }

  const profile = MatchingResults.currentProfile();
  if (!profile) {
    location.replace('../');
    return;
  }

  const labels = MatchingResults.labels;
  const questions = Object.fromEntries(Object.entries(groups)
    .filter(([id]) => id !== 'reime')
    .map(([id, rows]) => [id, makeQuestions(id, rows)]));
  const app = document.querySelector('.matching');
  const get = selector => app.querySelector(selector);
  const setup = get('#setup');
  const ready = get('#ready');
  const round = get('#round');
  const result = get('#result');
  const bridge = createMatchingBridge(get('.result-bridge'));
  const startButton = get('#start');
  const dice = get('#dice');
  const time = get('#time');
  const feedback = get('.feedback');
  const cards = get('.cards');
  const fitWords = initCardTextFit(cards, '.word', { singleLine: true });
  const fitPrompt = initCardTextFit(dice, null, { singleLine: true });
  const tiles = new Map();
  const duration = 60000;

  let mode = 'farben';
  let activeRound = null;
  let resultAttempt;
  let timer;
  let nextQuestion;

  get('.profileBadge').textContent = 'Profil: ' + profile.name;
  const displayDialog = initDisplaySettings(app, app, 'woerterzuordnen');
  displayDialog.addEventListener('input', bridge.resize);

  for (const [id, label] of Object.entries(labels)) {
    const button = document.createElement('button');
    const name = document.createElement('strong');
    const best = document.createElement('small');
    button.type = 'button';
    button.className = 'level';
    name.textContent = label;
    button.append(name, best);
    button.addEventListener('click', () => {
      mode = id;
      prepareRound();
    });
    tiles.set(id, {button, best});
    get('.levels').append(button);
  }

  function highlightSelection() {
    for (const [id, {button}] of tiles) {
      button.classList.toggle('selected', id === mode);
      button.setAttribute('aria-pressed', id === mode);
    }
  }

  function show(view) {
    setup.hidden = view !== setup;
    ready.hidden = view !== ready;
    round.hidden = view !== round;
    result.hidden = view !== result;
    app.classList.toggle('is-start', view === setup || view === ready);
    app.classList.toggle('in-round', view === round);
  }

  function stop() {
    clearInterval(timer);
    clearTimeout(nextQuestion);
    activeRound = null;
    resultAttempt = null;
    bridge.stop();
  }

  function menu(focus) {
    stop();
    show(setup);
    highlightSelection();
    const history = MatchingResults.history().filter(attempt => attempt.profileId === profile.id);
    for (const [id, {best}] of tiles) {
      const rounds = history.filter(attempt => attempt.mode === id);
      best.textContent = rounds.length ? 'Bestwert: ' + MatchingResults.best(rounds) : '';
      best.hidden = !rounds.length;
    }
    focus?.focus();
  }

  function renderQuestion() {
    const question = activeRound.next();
    activeRound.answer = question.answer;
    activeRound.locked = false;
    dice.textContent = question.prompt;
    const color = mode === 'farben' ? colors[question.prompt] : null;
    dice.style.setProperty('--dice-color', color?.[0] ?? '');
    dice.style.setProperty('--dice-ink', color?.[1] ?? '');
    feedback.textContent = '';
    delete feedback.dataset.state;
    const restoreKeyboardFocus = cards.contains(document.activeElement)
      && document.activeElement.matches('.word:focus-visible');
    cards.replaceChildren(...question.choices.map(word => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'word';
      card.textContent = word;
      return card;
    }));
    fitWords();
    fitPrompt();
    if (restoreKeyboardFocus) cards.firstElementChild.focus({preventScroll: true});
  }

  function tick() {
    if (!activeRound) return;
    const remaining = Math.max(0, Math.ceil((activeRound.deadline - performance.now()) / 1000));
    time.textContent = remaining + ' s';
    if (!remaining) void finish();
  }

  function prepareRound() {
    stop();
    get('#ready-title').textContent = labels[mode];
    show(ready);
    startButton.focus({preventScroll: true});
  }

  function start() {
    if (ready.hidden || activeRound || MatchingResults.currentProfile()?.id !== profile.id) return;
    stop();
    activeRound = {
      score: 0,
      next: questions[mode] ?? makeQuestions(mode, groups[mode]),
    };
    get('#variant').textContent = labels[mode];
    show(round);
    renderQuestion();
    activeRound.deadline = performance.now() + duration;
    tick();
    timer = setInterval(tick, 100);
    get('#instruction').focus();
  }

  async function finish() {
    const {score} = activeRound;
    stop();
    const bridgeId = Array.from(crypto.getRandomValues(new Uint32Array(2))).join('-');
    const attempt = {profileId: profile.id, mode, score, timestamp: Date.now(), bridgeId};
    resultAttempt = attempt;
    get('#result-title').textContent = labels[mode];
    get('.score').textContent = score === 1 ? '1 richtige Antwort' : score + ' richtige Antworten';
    const bestLabel = get('.bridge-best');
    const warning = get('.storage-warning');
    warning.textContent = '';
    let progress = MatchingResults.bridgeProgress(attempt, MatchingResults.history());
    bestLabel.textContent = 'Bestwert: ' + progress.best;
    show(result);
    get('#result-title').focus();

    let saved;
    try { saved = await MatchingResults.save(attempt); } catch {}
    if (resultAttempt !== attempt) return;
    if (saved) {
      progress = saved;
      bestLabel.textContent = 'Bestwert: ' + progress.best;
    } else {
      warning.textContent = 'Dieses Ergebnis konnte nicht gespeichert werden.';
    }

    async function saveLanding() {
      if (!saved) return;
      try {
        if (await MatchingResults.markBridgeLanding(attempt)) return;
      } catch {}
      if (resultAttempt === attempt) warning.textContent = 'Die Würfelzahl konnte nicht gespeichert werden.';
    }
    const played = await bridge.play(progress, saveLanding);
    if (!played && resultAttempt === attempt && saved) {
      warning.textContent = 'Die Würfelbrücke konnte nicht geladen werden.';
    }
  }

  cards.addEventListener('click', event => {
    const card = event.target.closest('.word');
    if (!card || !activeRound || activeRound.locked) return;
    if (performance.now() >= activeRound.deadline) {
      void finish();
      return;
    }
    if (card.textContent !== activeRound.answer) {
      card.classList.add('bad');
      feedback.dataset.state = 'retry';
      feedback.textContent = 'Überlege noch einmal.';
      return;
    }
    activeRound.locked = true;
    activeRound.score++;
    for (const option of cards.children) option.setAttribute('aria-disabled', 'true');
    card.classList.add('good');
    feedback.dataset.state = 'correct';
    feedback.textContent = 'Richtig!';
    nextQuestion = setTimeout(() => {
      if (performance.now() >= activeRound.deadline) void finish();
      else renderQuestion();
    }, 550);
  });

  startButton.addEventListener('click', start);
  app.querySelectorAll('.back').forEach(button => button.addEventListener('click', () => menu(tiles.get(mode).button)));
  get('#ready-back').addEventListener('click', () => menu(tiles.get(mode).button));
  get('.again').addEventListener('click', prepareRound);
  get('header .home').addEventListener('click', stop);
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (MatchingResults.currentProfile()?.id !== profile.id) location.replace('../');
    else menu();
  });
  window.addEventListener('storage', event => {
    if ([null, MatchingResults.activeKey, MatchingResults.profilesKey].includes(event.key)
      && MatchingResults.currentProfile()?.id !== profile.id) {
      stop();
      location.replace('../');
    }
    if (event.key === MatchingResults.storageKey && !setup.hidden) menu();
  });

  menu();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('../sw.js').catch(error => console.warn('Offline:', error));
  }
})();
