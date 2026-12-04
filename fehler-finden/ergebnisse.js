'use strict';

const FehlerErgebnisse = (() => {
  const storageKey = 'blitzlesen-fehler-finden-v1';
  const empty = () => ({ favorites: [], rounds: [] });

  function valid(data) {
    return data && typeof data === 'object'
      && Array.isArray(data.favorites) && data.favorites.every(text => typeof text === 'string')
      && Array.isArray(data.rounds) && data.rounds.every(round => round
        && Number.isSafeInteger(round.score) && round.score >= 0
        && Number.isSafeInteger(round.timestamp) && round.timestamp > 0);
  }

  function read() {
    const data = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.values(data).every(valid)) {
      throw new Error('Ungültige Spielstände für Fehler finden.');
    }
    return data;
  }

  function forProfile(id) {
    try {
      const data = read();
      return Object.hasOwn(data, id) ? data[id] : empty();
    } catch {
      return empty();
    }
  }

  function change(id, update) {
    return MatchingResults.update(() => {
      if (MatchingResults.currentProfile()?.id !== id) return false;
      const all = read();
      const data = Object.hasOwn(all, id) ? all[id] : empty();
      update(data);
      localStorage.setItem(storageKey, JSON.stringify({ ...all, [id]: data }));
      return true;
    });
  }

  return { storageKey, valid, read, forProfile, change };
})();
