'use strict';

const SatzErgebnisse = (() => {
  const levels = { einfach: 'Einfach', mittel: 'Mittel', knifflig: 'Knifflig', winter: 'Winter' };
  const limits = [30, 60, 120, 0];
  const keys = Object.keys(levels).flatMap(level => limits.map(limit => level + '-' + limit));

  function label(key) {
    const [level, limit] = key.split('-');
    return levels[level] + ' · ' + (Number(limit) ? limit + ' Sekunden' : 'Ohne Zeitlimit');
  }

  function progress(data = {}) {
    return {
      review: data?.review ?? {},
      best: data?.best ?? {},
      landings: data?.landings ?? {},
      history: Array.isArray(data?.history) ? data.history : [],
    };
  }

  function validScore(value) {
    return Number.isInteger(value) && value >= 0 && value <= 100;
  }

  function variants(profile) {
    const data = progress(profile?.stimmtDas ?? profile?.stimmtDasPreview);
    return keys.map(key => ({
      key,
      label: label(key),
      best: validScore(data.best[key]) ? data.best[key] : 0,
      rounds: data.history.filter(round => round?.key === key && validScore(round.score) && Number.isFinite(round.timestamp)).sort((a, b) => b.timestamp - a.timestamp),
    }));
  }

  function hasData(profile) {
    const data = progress(profile?.stimmtDas ?? profile?.stimmtDasPreview);
    return data.history.length > 0 || [data.best, data.landings, data.review].some(entry => Object.keys(entry).length > 0);
  }

  function reset(profile, key = null) {
    if (key !== null) {
      const data = progress(profile.stimmtDas ?? profile.stimmtDasPreview);
      delete data.best[key];
      delete data.landings[key];
      data.history = data.history.filter(round => round?.key !== key);
      profile.stimmtDas = data;
    } else {
      delete profile.stimmtDas;
    }
    delete profile.stimmtDasPreview;
  }

  return { levels, limits, label, progress, validScore, variants, hasData, reset };
})();
