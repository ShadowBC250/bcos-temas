(() => { const out = {}; const achar = (obj, nome, prof, cam, vistos) => { if (!obj || typeof obj !== 'object' || prof > 3 || vistos.has(obj)) return; vistos.add(obj);
    for (const k of Object.keys(obj)) { if (/screensaver|idle|inactiv/i.test(k)) out[cam + '.' + k] = typeof obj[k]; try { achar(obj[k], nome, prof + 1, cam + '.' + k, vistos); } catch (e) {} } };
  const v = new Set(); achar(window.SteamUIStore, 'x', 0, 'SteamUIStore', v);
  out.globais = Object.keys(window).filter(k => /screen|idle/i.test(k));
  try { out.ss = Object.keys(SteamClient.System).filter(k => /idle|screen|activ|dim/i.test(k)); } catch (e) {}
  try { out.ui = Object.keys(SteamClient.UI).filter(k => /idle|screen|activ|dim/i.test(k)); } catch (e) {}
  return JSON.stringify(out, null, 1); })()
