'use strict';

const MatchingResults = (() => {
  const storageKey = 'blitzlesen-woerterzuordnen-runden-v1';
  const profilesKey = 'blitzlesen-local-profiles-v1';
  const activeKey = 'blitzspiele-active-profile-v1';
  const labels = Object.freeze({
    farben: 'Farben',
    begleiter: 'Begleiter',
    pronomen: 'Ich, du, er …',
    reime: 'Reimwörter',
  });

  function valid(attempt) {
    return attempt && typeof attempt.profileId === 'string'
      && Object.hasOwn(labels, attempt.mode)
      && Number.isSafeInteger(attempt.score) && attempt.score >= 0
      && Number.isSafeInteger(attempt.timestamp) && attempt.timestamp > 0;
  }

  function read() {
    const rounds = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(rounds) || !rounds.every(valid)) {
      throw new Error('Ungültige Spielstände für Wörter zuordnen.');
    }
    return rounds;
  }

  function history() {
    try { return read(); } catch { return []; }
  }

  function currentProfile() {
    try {
      const id = localStorage.getItem(activeKey);
      if (!id || id === 'previous-results') return null;
      const profiles = JSON.parse(localStorage.getItem(profilesKey) ?? '[]');
      return profiles.find(profile => profile?.id === id && typeof profile.name === 'string') ?? null;
    } catch { return null; }
  }

  function best(rounds) {
    return rounds.reduce((highest, round) => Math.max(highest, round.score), 0);
  }

  function update(action) {
    return navigator.locks ? navigator.locks.request(storageKey, action) : action();
  }

  function save(attempt) {
    return update(() => {
      if (!valid(attempt) || currentProfile()?.id !== attempt.profileId) return false;
      localStorage.setItem(storageKey, JSON.stringify([...read(), attempt]));
      return true;
    });
  }

  return {storageKey, profilesKey, activeKey, labels, valid, read, history, currentProfile, best, update, save};
})();
