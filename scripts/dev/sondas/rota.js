(() => { const o = {}; try { o.rota = DFL.Router && DFL.Router.WindowStore ? 'ws' : ''; } catch (e) {}
  try { o.loc = SteamUIStore.WindowStore.GamepadUIMainWindowInstance.m_history.location.pathname; } catch (e) { o.e = String(e); }
  try { o.janelas = SteamUIStore.WindowStore.SteamUIWindows.map(w => [w.m_strName || w.WindowType, !!w.BrowserWindow, w.BrowserWindow && w.BrowserWindow.document && w.BrowserWindow.document.title]); } catch (e) { o.e2 = String(e); }
  try { o.ws = Object.keys(SteamUIStore.WindowStore).slice(0, 20); } catch (e) {}
  try { o.overlay = SteamUIStore.WindowStore.GamepadUIMainWindowInstance && Object.keys(SteamUIStore.WindowStore.GamepadUIMainWindowInstance).slice(0, 25); } catch (e) {}
  return JSON.stringify(o, null, 1); })()
