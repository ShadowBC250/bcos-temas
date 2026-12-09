(() => { const F = FocusNavController; const out = {};
  try { const c = F.GetActiveContext && F.GetActiveContext(); out.ctx = c ? (c.m_strName || c.constructor.name) : null;
    out.ctxWin = c && c.m_window ? (c.m_window.document.title || c.m_window.name) : null;
    out.tree = c && c.m_LastActiveNavTree ? (c.m_LastActiveNavTree.m_ID || c.m_LastActiveNavTree.id) : null; } catch (e) { out.err = String(e); }
  try { out.fonte = F.NavigationSource; } catch (e) {}
  try { out.ctxs = (F.m_rgAllContexts || []).map(c => [c.m_strName || '', c.m_window && c.m_window.document && c.m_window.document.title, !!c.m_bIsActive]); } catch (e) {}
  out.props = Object.keys(F).filter(k => /ctx|Context|active|Active/i.test(k));
  return JSON.stringify(out); })()
