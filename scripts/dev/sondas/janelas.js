(() => { const out = {popups: [], extras: {}};
  try { for (const [k, p] of g_PopupManager.m_mapPopups) out.popups.push([k, p.m_strTitle || p.m_strName || '', !!(p.m_popup && p.m_popup.document)]); } catch (e) { out.popups = 'erro ' + e; }
  const ver = (nome, obj) => { try { out.extras[nome] = obj ? Object.keys(obj).slice(0, 40) : null; } catch (e) { out.extras[nome] = 'erro'; } };
  ver('g_PopupManager', g_PopupManager);
  try { out.cbs = typeof g_PopupManager.AddPopupCreatedCallback; } catch (e) {}
  try { const w = [...g_PopupManager.m_mapPopups.values()].map(p => p.m_popup && p.m_popup.document && p.m_popup.document.title); out.titulos = w; } catch (e) {}
  return JSON.stringify(out); })()
