(() => { const el = document.querySelector('._3k8zO80o6-nutF7riFS0BV'); if (!el) return 'sem protetor';
  const k = Object.keys(el).find(x => x.startsWith('__reactFiber')); let f = el[k]; const out = [];
  for (let i = 0; i < 14 && f; i++, f = f.return) { const t = f.type; const nome = typeof t === 'string' ? t : (t && (t.displayName || t.name)) || '?';
    const p = f.memoizedProps || {}; out.push(nome + ' props=' + Object.keys(p).filter(x => x !== 'children').slice(0, 8).join(',') + (f.stateNode && f.stateNode.props ? ' [classe]' : '')); }
  return out.join('\n'); })()
