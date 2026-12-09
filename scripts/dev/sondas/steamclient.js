(() => { const out = []; const ver = (o, cam, prof) => { if (!o || prof > 3) return; for (const k of Object.keys(o)) { const v = o[k]; if (typeof v === 'function' && /activ|idle|screensaver|wake|inactiv|userinput|dim/i.test(k)) out.push(cam + '.' + k); else if (v && typeof v === 'object') ver(v, cam + '.' + k, prof + 1); } };
  ver(SteamClient, 'SteamClient', 0); return out.join('\n'); })()
