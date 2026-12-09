(() => { const out = {}; out.videos = [...document.querySelectorAll('video')].map(v => ({src: (v.currentSrc || v.src).slice(-50), paused: v.paused, ended: v.ended, t: v.currentTime, dur: v.duration, cls: v.className.slice(0, 40), w: v.clientWidth}));
  const el = document.elementFromPoint(960, 540); out.centro = el ? (el.tagName + '.' + String(el.className).slice(0, 60)) : null;
  let p = el, cadeia = []; while (p && cadeia.length < 8) { cadeia.push(p.tagName + '.' + String(p.className).slice(0, 30) + ' op=' + getComputedStyle(p).opacity); p = p.parentElement; } out.cadeia = cadeia;
  out.corpo = getComputedStyle(document.body).backgroundColor; out.w = innerWidth + 'x' + innerHeight;
  return JSON.stringify(out, null, 1); })()
