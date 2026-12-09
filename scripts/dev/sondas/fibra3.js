(() => { const el = document.querySelector('._3k8zO80o6-nutF7riFS0BV'); const k = Object.keys(el).find(x => x.startsWith('__reactFiber')); let f = el[k]; const out = [];
  for (let i = 0; i < 40 && f; i++, f = f.return) { const t = f.type; const nome = typeof t === 'string' ? t : (t && (t.displayName || t.name)) || '?'; const p = f.memoizedProps || {};
    let linha = i + ' ' + nome; if ('visible' in p) linha += ' visible=' + p.visible;
    if (p.value && typeof p.value === 'object') linha += ' value{' + Object.keys(p.value).slice(0, 8).join(',') + '}';
    const outros = Object.keys(p).filter(x => !['children', 'className', 'value'].includes(x)).slice(0, 6); if (outros.length) linha += ' props:' + outros.join(',');
    let h = f.memoizedState, hs = []; for (let j = 0; j < 6 && h && typeof h === 'object' && 'memoizedState' in h; j++, h = h.next) { const v = h.memoizedState; hs.push(v && typeof v === 'object' ? '{' + Object.keys(v).slice(0, 5).join(',') + '}' : String(v).slice(0, 20)); } if (hs.length) linha += ' hooks:' + hs.join(' ');
    out.push(linha); }
  return out.join('\n'); })()
