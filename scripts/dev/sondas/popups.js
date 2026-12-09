(() => { const m = g_PopupManager; const out = {tipo: typeof m};
  try { out.chaves = Object.keys(m).slice(0, 30); } catch (e) {}
  try { const r = []; m.m_mapPopups.forEach((p, k) => r.push([k, p.m_strName, !!(p.m_popup && p.m_popup.document), p.m_popup && p.m_popup.document && p.m_popup.document.title, p.m_popup && p.m_popup.document.hasFocus()])); out.popups = r; } catch (e) { out.e1 = String(e); }
  out.cb = typeof m.AddPopupCreatedCallback;
  try { out.metodos = Object.getOwnPropertyNames(Object.getPrototypeOf(m)).filter(n => /Popup|Callback|Created/i.test(n)); } catch (e) {}
  return JSON.stringify(out); })()
