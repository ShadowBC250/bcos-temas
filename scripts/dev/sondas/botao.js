(async () => { const F = FocusNavController; const espera = ms => new Promise(r => setTimeout(r, ms)); const out = [];
  const tenta = async (nome, fn) => { try { fn(); out.push(nome + ':ok'); } catch (e) { out.push(nome + ':' + e); } await espera(500); };
  await tenta('click-true', () => F.DispatchVirtualButtonClick(10, true));
  await tenta('down-up', () => { F.OnButtonDown(10, 0); F.OnButtonUp(10, 0); });
  const c = F.m_ActiveContext || F.m_LastActiveContext || F.m_DefaultContext;
  out.push('ctx:' + (c ? Object.keys(c).slice(0, 12).join('|') : null));
  out.push('ativo:' + !!F.m_ActiveContext + ' last:' + !!F.m_LastActiveContext);
  return out.join('\n'); })()
