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
      && Number.isSafeInteger(attempt.timestamp) && attempt.timestamp > 0
      && (attempt.bridgeId === undefined || typeof attempt.bridgeId === 'string')
      && (attempt.bridgeLanded === undefined || typeof attempt.bridgeLanded === 'boolean');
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

  function bridgeProgress(attempt, history) {
    const rounds = history.filter(round => round.profileId === attempt.profileId && round.mode === attempt.mode);
    const previous = best(rounds);
    const ends = rounds.filter(round => round.bridgeLanded && round.score > 0).map(round => round.score);
    return {score: attempt.score, previous, best: Math.max(previous, attempt.score), ends};
  }

  function save(attempt) {
    return update(() => {
      if (!valid(attempt) || currentProfile()?.id !== attempt.profileId) return false;
      const rounds = read();
      localStorage.setItem(storageKey, JSON.stringify([...rounds, attempt]));
      return bridgeProgress(attempt, rounds);
    });
  }

  function markBridgeLanding(attempt) {
    return update(() => {
      if (currentProfile()?.id !== attempt.profileId) return false;
      const rounds = read();
      const landed = rounds.find(round => round.bridgeId === attempt.bridgeId
        && round.profileId === attempt.profileId && round.mode === attempt.mode && round.score === attempt.score);
      if (!landed) return false;
      if (!landed.bridgeLanded) {
        landed.bridgeLanded = true;
        localStorage.setItem(storageKey, JSON.stringify(rounds));
      }
      return true;
    });
  }

  return {storageKey, profilesKey, activeKey, labels, valid, read, history, currentProfile, best,
    bridgeProgress, update, save, markBridgeLanding};
})();
