(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const screens = ['intro', 'game', 'result'];
  const zones = [...document.querySelectorAll('[data-zone]')];
  const duration = 60000;
  const feedbackDuration = 1500;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stillBin = 'papierkorb-ruhe.webp';
  const profile = MatchingResults.currentProfile();
  if (!profile) {
    location.replace('../');
    return;
  }
  byId('profileBadge').textContent = 'Profil: ' + profile.name;

  let round;
  let drag;
  let shown = 'intro';

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function pool(favorites, lastPair) {
    const ordered = shuffle(Satzpaare).sort((a, b) => Number(favorites.has(b[1])) - Number(favorites.has(a[1])));
    if (ordered[0] === lastPair) [ordered[0], ordered[1]] = [ordered[1], ordered[0]];
    return ordered;
  }

  function show(view) {
    shown = view;
    for (const id of screens) byId(id).hidden = id !== view;
    byId('status').hidden = view !== 'game';
  }

  function flowers(count) {
    return count + (count === 1 ? ' Blume' : ' Blumen');
  }

  function makeFlower() {
    const flower = document.createElement('span');
    flower.className = 'flower';
    return flower;
  }

  const fitSentences = initCardTextFit(byId('cards'), '.sentence');
  const fitReviewSentences = initCardTextFit(byId('reviewCards'), '.sentence');
  initCardTextFit(byId('preview'));

  function makeSentence(text) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sentence';
    button.textContent = text;
    return button;
  }

  function clearDrag() {
    drag?.ghost?.remove();
    drag = undefined;
  }

  function stop() {
    clearInterval(round?.timer);
    clearTimeout(round?.transition);
    clearDrag();
    document.querySelectorAll('.flying-card').forEach(card => card.remove());
    round = undefined;
  }

  function reset() {
    stop();
    byId('clock').textContent = '60 s';
    byId('score').textContent = flowers(0);
    byId('feedback').textContent = '';
    show('intro');
  }

  function start() {
    const favorites = new Set(FehlerErgebnisse.forProfile(profile.id).favorites);
    round = {
      favorites,
      pendingFavorites: new Map(),
      deck: pool(favorites),
      mistakes: new Set(),
      score: 0,
      deadline: performance.now() + duration,
    };
    byId('bed').replaceChildren();
    byId('score').textContent = flowers(0);
    show('game');
    next();
    byId('cards').firstElementChild.focus({ preventScroll: true });
    round.timer = setInterval(tick, 100);
  }

  function next() {
    if (!round.deck.length) round.deck = pool(round.favorites, round.pair);
    round.pair = round.deck.shift();
    round.cards = shuffle(round.pair.map((text, index) => ({ text, correct: index === 0 })));
    round.placed = {};
    round.selected = null;
    round.locked = false;
    byId('bin').src = stillBin;
    document.querySelectorAll('.flying-card').forEach(card => card.remove());
    byId('feedback').textContent = '';
    for (const zone of zones) zone.querySelector('.feedback').textContent = '';
    const cards = byId('cards');
    const moveFocus = byId('game').contains(document.activeElement);
    cards.replaceChildren(...round.cards.map((card, index) => {
      const button = makeSentence(card.text);
      button.addEventListener('click', () => {
        if (round.locked) return;
        round.selected = round.selected === index ? null : index;
        renderPlacement();
      });
      button.addEventListener('pointerdown', event => {
        if (!event.isPrimary || event.button !== 0 || !round || round.locked || drag) return;
        button.setPointerCapture(event.pointerId);
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, text: card.text };
      });
      button.addEventListener('pointermove', event => {
        if (drag?.id !== event.pointerId) return;
        if (!drag.ghost && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 8) {
          drag.ghost = document.createElement('div');
          drag.ghost.className = 'ghost';
          drag.ghost.textContent = drag.text;
          document.body.append(drag.ghost);
        }
        if (drag.ghost) {
          drag.ghost.style.left = event.clientX + 'px';
          drag.ghost.style.top = event.clientY + 'px';
        }
      });
      let suppressClick = false;
      button.addEventListener('pointerup', event => {
        if (drag?.id !== event.pointerId) return;
        suppressClick = Boolean(drag.ghost);
        const zone = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-zone]');
        clearDrag();
        if (suppressClick && zone) place(index, zone.dataset.zone);
        setTimeout(() => { suppressClick = false; }, 0);
      });
      button.addEventListener('click', event => {
        if (suppressClick) event.stopImmediatePropagation();
      }, true);
      button.addEventListener('lostpointercapture', event => {
        if (drag?.id === event.pointerId) clearDrag();
      });
      return button;
    }));
    fitSentences();
    renderPlacement();
    if (moveFocus) cards.firstElementChild.focus({ preventScroll: true });
  }

  function renderPlacement() {
    const placed = Object.values(round.placed);
    [...byId('cards').children].forEach((button, index) => {
      const gone = placed.includes(index);
      button.classList.toggle('gone', gone);
      button.disabled = gone || round.locked;
      button.setAttribute('aria-pressed', String(round.selected === index));
    });
    for (const zone of zones) {
      const card = round.cards[round.placed[zone.dataset.zone]];
      const placement = zone.querySelector('.placed');
      zone.classList.toggle('has-card', Boolean(card));
      zone.setAttribute('aria-disabled', String(round.locked));
      placement.textContent = card?.text ?? '';
      placement.hidden = !card;
    }
  }

  function place(index, zone) {
    if (!round || round.locked || round.pausedAt || zone in round.placed || Object.values(round.placed).includes(index)) return;
    if (performance.now() >= round.deadline) {
      tick();
      return;
    }
    round.placed[zone] = index;
    round.selected = null;
    const complete = Object.keys(round.placed).length === 2;
    round.locked = complete;
    renderPlacement();
    if (!complete) {
      const target = zones.find(item => item.dataset.zone === zone);
      target.focus({ preventScroll: true });
      return;
    }

    const correct = round.cards[round.placed.bed].correct;
    const wrongText = round.pair[1];
    if (correct) {
      round.score++;
      byId('score').textContent = flowers(round.score);
      byId('bed').append(makeFlower());
      round.favorites.delete(wrongText);
      round.mistakes.delete(wrongText);
    } else {
      round.favorites.add(wrongText);
      round.mistakes.add(wrongText);
    }
    round.pendingFavorites.set(wrongText, !correct);
    byId('feedback').textContent = correct ? 'Beide Sätze richtig zugeordnet.' : 'Die Sätze sind vertauscht.';
    for (const target of zones) target.querySelector('.feedback').textContent = correct ? '👍' : '👎';
    if (!reducedMotion.matches) {
      byId('bin').src = 'papierkorb.webp';
      flyIntoBin();
    }
    for (const target of zones) target.querySelector('.placed').hidden = true;
    round.transition = setTimeout(() => {
      round.transition = undefined;
      if (!round.pausedAt && performance.now() >= round.deadline) finish();
      else next();
    }, feedbackDuration);
  }

  function flyIntoBin() {
    const bin = byId('bin').getBoundingClientRect();
    const card = zones.find(zone => zone.dataset.zone === 'bin').querySelector('.placed');
    const rect = card.getBoundingClientRect();
    const x = bin.left + bin.width / 2 - rect.left - rect.width / 2;
    const y = bin.top + bin.height * .45 - rect.top - rect.height / 2;
    const flight = document.createElement('div');
    flight.className = 'flying-card';
    flight.textContent = card.textContent;
    flight.setAttribute('aria-hidden', 'true');
    Object.assign(flight.style, {
      left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px',
      height: rect.height + 'px', fontSize: getComputedStyle(card).fontSize,
    });
    byId('app').append(flight);
    flight.animate([
      { transform: 'translate(0, 0)', opacity: 1 },
      { transform: `translate(${x * .65}px, ${y - bin.height * .3}px) rotate(-12deg) scale(.9)`, opacity: 1, offset: .46 },
      { transform: `translate(${x}px, ${y}px) scale(.14)`, opacity: 0 },
    ], { duration: 900, easing: 'ease-in-out' }).onfinish = () => flight.remove();
  }

  function tick() {
    if (!round || round.pausedAt) return;
    const seconds = Math.max(0, Math.ceil((round.deadline - performance.now()) / 1000));
    byId('clock').textContent = seconds + ' s';
    if (!seconds && !round.transition) finish();
  }

  async function finish() {
    const completed = round;
    stop();
    const previous = FehlerErgebnisse.forProfile(profile.id);
    let best = Math.max(completed.score, MatchingResults.best(previous.rounds));
    byId('resultScore').textContent = 'Du hast ' + flowers(completed.score) + ' gesammelt!';
    byId('best').textContent = 'Bestwert: ' + flowers(best);
    byId('garden').replaceChildren(...Array.from({ length: completed.score }, makeFlower));
    byId('storageWarning').hidden = true;
    byId('reviewBox').open = false;
    byId('reviewBox').hidden = !completed.mistakes.size;
    byId('noMistakes').hidden = Boolean(completed.mistakes.size);
    byId('reviewCount').textContent = completed.mistakes.size;
    byId('reviewList').replaceChildren(...[...completed.mistakes].map(text => {
      const item = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'review-sentence';
      button.textContent = text;
      button.addEventListener('click', () => review(text, button));
      item.append(button);
      return item;
    }));
    show('result');
    byId('resultScore').focus({ preventScroll: true });
    let saved = false;
    try {
      saved = await FehlerErgebnisse.change(profile.id, data => {
        const favorites = new Set(data.favorites);
        for (const [text, missed] of completed.pendingFavorites) {
          if (missed) favorites.add(text);
          else favorites.delete(text);
        }
        data.favorites = [...favorites];
        best = Math.max(completed.score, MatchingResults.best(data.rounds));
        data.rounds.push({ score: completed.score, timestamp: Date.now() });
      });
    } catch { /* Show the storage warning below. */ }
    if (shown === 'result') {
      byId('best').textContent = 'Bestwert: ' + flowers(best);
      byId('storageWarning').hidden = saved;
    }
  }

  function review(text, opener) {
    const pair = Satzpaare.find(item => item[1] === text);
    const cards = byId('reviewCards');
    const feedback = byId('reviewFeedback');
    feedback.textContent = '';
    cards.replaceChildren(...shuffle(pair).map(sentence => {
      const button = makeSentence(sentence);
      button.addEventListener('click', () => {
        const correct = sentence === pair[0];
        feedback.textContent = correct ? '👍 Richtig!' : '👎 Schau noch einmal genau hin.';
        feedback.scrollIntoView({ block: 'nearest' });
        if (correct) {
          for (const card of cards.children) card.disabled = true;
          opener.textContent = '👍 ' + text;
        }
      });
      return button;
    }));
    byId('reviewDialog').showModal();
    fitReviewSentences();
  }

  for (const target of zones) {
    const zone = target.dataset.zone;
    target.addEventListener('click', () => {
      if (!round || round.locked || round.pausedAt) return;
      if (zone in round.placed) {
        const index = round.placed[zone];
        delete round.placed[zone];
        round.selected = null;
        renderPlacement();
        byId('cards').children[index].focus({ preventScroll: true });
      } else if (round.selected !== null) {
        place(round.selected, zone);
      }
    });
  }

  function checkProfile() {
    if (MatchingResults.currentProfile()?.id === profile.id) return true;
    stop();
    location.replace('../');
    return false;
  }

  const app = byId('app');
  const phone = matchMedia('(max-width: 599px) and (orientation: portrait), (max-height: 599px) and (orientation: landscape)').matches;
  app.toggleAttribute('data-phone', phone);
  const settings = window.initDisplaySettings(document, app, 'fehler-finden', {
    before: byId('screen'),
    readingBaseline: phone ? 1.625 : 1,
    readingDefault: phone ? 80 : 100,
    onToggle(open) {
      app.toggleAttribute('data-display-open', open);
      byId('screen').inert = open;
      if (!round) return;
      if (open) round.pausedAt = performance.now();
      else if (round.pausedAt) {
        round.deadline += performance.now() - round.pausedAt;
        delete round.pausedAt;
      }
    },
  });
  byId('start').addEventListener('click', start);
  byId('again').addEventListener('click', () => {
    reset();
    byId('start').focus({ preventScroll: true });
  });
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', event => {
    if (event.persisted && checkProfile() && shown === 'game') {
      settings?.close();
      reset();
    }
  });
  window.addEventListener('storage', event => {
    if ([null, MatchingResults.activeKey, MatchingResults.profilesKey].includes(event.key)) checkProfile();
  });
})();
