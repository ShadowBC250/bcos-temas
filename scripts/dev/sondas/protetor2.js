(() => { const out = new Set(); const vistos = new WeakSet();
  const ver = (o, cam, prof) => { if (!o || typeof o !== 'object' || prof > 5 || vistos.has(o)) return; vistos.add(o);
    let ks; try { ks = Object.keys(o); } catch (e) { return; } if (ks.length > 400) return;
    for (const k of ks) { if (/screensaver/i.test(k)) out.add(cam + '.' + k); let v; try { v = o[k]; } catch (e) { continue; } if (v && typeof v === 'object' && !(v instanceof Node) && v !== window) ver(v, cam + '.' + k, prof + 1); } };
  for (const g of Object.keys(window)) { if (/^(webkit|on|document|location|navigator|performance|chrome|frames|parent|top|self|opener)/.test(g)) continue; try { ver(window[g], g, 0); } catch (e) {} }
  return [...out].slice(0, 30).join('\n') || 'nada'; })()
