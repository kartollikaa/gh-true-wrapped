const COUNTER = 'https://gh-true-wrapped.goatcounter.com/count';
const LIVE_HOST = 'kartollikaa.github.io';

/** The part after "#" holds the owner's login and totals, so only the fixed names passed here are sent. */
export function hitUrl(name, { event = false, referrer = '' } = {}) {
  return `${COUNTER}?${new URLSearchParams({ p: name, e: event, r: referrer, rnd: Math.random().toString(36).slice(2, 8) })}`;
}

function send(url) {
  if (location.hostname === LIVE_HOST) new Image().src = url;
}

export const countPage = (path) => send(hitUrl(path, { referrer: document.referrer }));
export const countEvent = (name) => send(hitUrl(name, { event: true }));
