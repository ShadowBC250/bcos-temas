(() => { const el = document.querySelector('._3k8zO80o6-nutF7riFS0BV'); const k = Object.keys(el).find(x => x.startsWith('__reactFiber')); let f = el[k]; const out = [];
  for (let i = 0; i < 14 && f; i++, f = f.return) { const p = f.memoizedProps || {};
    if (p.navID) out.push('navID=' + p.navID + ' modal=' + p.modal + ' enabled=' + p.enabled);
    for (const n of ['onCancelButton', 'onGlobalButtonDown', 'onActivated']) if (typeof p[n] === 'function') out.push(n + ': ' + p[n].toString().slice(0, 260)); }
  return out.join('\n'); })()
