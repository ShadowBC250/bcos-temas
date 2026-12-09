(() => { const el = document.querySelector('._3k8zO80o6-nutF7riFS0BV'); if (!el) return 'já sem protetor';
  const k = Object.keys(el).find(x => x.startsWith('__reactFiber')); let f = el[k];
  for (let i = 0; i < 20 && f; i++, f = f.return) { const t = f.type; const nome = t && (t.displayName || t.name);
    if (nome === 'cA') { const h = f.memoizedState; const fonte = (t.toString() || '').slice(0, 400);
      if (h && h.queue && typeof h.queue.dispatch === 'function' && h.memoizedState === true) { h.queue.dispatch(false); return 'dispensado; cA=' + fonte; }
      return 'cA sem dispatch; ' + fonte; } }
  return 'cA não achado'; })()
