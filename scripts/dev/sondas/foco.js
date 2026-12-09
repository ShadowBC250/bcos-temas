(() => { const f = document.querySelector('.gpfocus'); if (!f) return 'sem foco'; const r = f.getBoundingClientRect(); return Math.round(r.top) + ',' + Math.round(r.left); })()
