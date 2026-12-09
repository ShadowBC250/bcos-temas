(() => { const alvo = ['_3k8zO80o6-nutF7riFS0BV', '_3rsrz7BYWjqGBhzcpn-Auo']; const out = {};
  for (const m of DFL.classMap) { for (const [k, v] of Object.entries(m)) { if (alvo.includes(v)) out[v] = {chave: k, outras: Object.keys(m).slice(0, 14)}; } }
  out.total = DFL.classMap.length; return JSON.stringify(out, null, 1); })()
