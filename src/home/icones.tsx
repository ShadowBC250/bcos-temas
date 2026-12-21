// SPDX-License-Identifier: GPL-3.0-or-later
/* Ícones próprios (traço simples, 24x24). Nenhum logo ou marca de console. */
import { ReactNode } from "react";

const S = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

function Svg({ children }: { children: ReactNode }) {
  return <svg viewBox="0 0 24 24" className="bct-ic" aria-hidden="true">{children}</svg>;
}

export const Ic = {
  lupa: () => <Svg><circle cx="10.5" cy="10.5" r="6.5" {...S} /><path d="M15.5 15.5 21 21" {...S} /></Svg>,
  engrenagem: () => (
    <Svg>
      <circle cx="12" cy="12" r="3.2" {...S} />
      <path d="M12 2.5v2.6M12 18.9v2.6M21.5 12h-2.6M5.1 12H2.5M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8M18.7 18.7l-1.8-1.8M7.1 7.1 5.3 5.3" {...S} />
      <circle cx="12" cy="12" r="7" {...S} />
    </Svg>
  ),
  livros: () => <Svg><path d="M5 4v16M9.5 4v16M14 5l4.5 15" {...S} /></Svg>,
  grade: () => <Svg><rect x="4" y="4" width="6.5" height="6.5" rx="1.2" {...S} /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2" {...S} /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2" {...S} /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2" {...S} /></Svg>,
  sacola: () => <Svg><path d="M5 8h14l-1.2 12H6.2z" {...S} /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" {...S} /></Svg>,
  imagem: () => <Svg><rect x="3.5" y="5" width="17" height="14" rx="2.5" {...S} /><path d="m6.5 16 4-4.5 3 3 2-2 2.5 3.5" {...S} /><circle cx="15.5" cy="9" r="1.3" {...S} /></Svg>,
  controle: () => <Svg><path d="M7 8h10a4.5 4.5 0 0 1 4.3 5.8l-.9 3a2.3 2.3 0 0 1-3.9.9L14.8 16H9.2l-1.7 1.7a2.3 2.3 0 0 1-3.9-.9l-.9-3A4.5 4.5 0 0 1 7 8z" {...S} /><path d="M8 10.5v3M6.5 12h3" {...S} /><circle cx="16" cy="11" r=".6" fill="currentColor" /><circle cx="17.5" cy="13" r=".6" fill="currentColor" /></Svg>,
  energia: () => <Svg><path d="M12 3v8" {...S} /><path d="M7.2 6.5a7.5 7.5 0 1 0 9.6 0" {...S} /></Svg>,
  balao: () => <Svg><path d="M4 5.5h16v10.5H10l-4.5 3.5V16H4z" {...S} /><path d="M8 9.5h8M8 12.5h5" {...S} /></Svg>,
  pessoas: () => <Svg><circle cx="9" cy="8.5" r="3.2" {...S} /><path d="M3.5 19a5.5 5.5 0 0 1 11 0" {...S} /><circle cx="16.5" cy="9.5" r="2.6" {...S} /><path d="M15.5 14.2A4.6 4.6 0 0 1 21 19" {...S} /></Svg>,
  pincel: () => <Svg><path d="M14.5 4.5 19.5 9.5 11 18l-5-5z" {...S} /><path d="M6 13c-2 .5-2.5 2.5-2.5 6.5 4 0 6-.5 6.5-2.5" {...S} /></Svg>,
  relogio: () => <Svg><circle cx="12" cy="12" r="8.5" {...S} /><path d="M12 7.5V12l3 2" {...S} /></Svg>,
  calendario: () => <Svg><rect x="4" y="5.5" width="16" height="14" rx="2" {...S} /><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5" {...S} /></Svg>,
  jogar: () => <Svg><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none" /></Svg>,
  info: () => <Svg><circle cx="12" cy="12" r="8.5" {...S} /><path d="M12 11v5.5" {...S} /><circle cx="12" cy="7.8" r=".9" fill="currentColor" /></Svg>,
  pontos: () => <Svg><circle cx="5.5" cy="12" r="1.6" fill="currentColor" /><circle cx="12" cy="12" r="1.6" fill="currentColor" /><circle cx="18.5" cy="12" r="1.6" fill="currentColor" /></Svg>,
  wifi: () => <Svg><path d="M3 9.5a13 13 0 0 1 18 0M6 12.8a8.5 8.5 0 0 1 12 0M9 16a4 4 0 0 1 6 0" {...S} /><circle cx="12" cy="19" r="1" fill="currentColor" /></Svg>,
  usuario: () => <Svg><circle cx="12" cy="9" r="3.8" {...S} /><path d="M4.5 20a7.5 7.5 0 0 1 15 0" {...S} /></Svg>,
  estrelaCheia: () => <Svg><path d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" {...S} fill="currentColor" /></Svg>,
  estrela: () => <Svg><path d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z" {...S} /></Svg>,
  olho: () => <Svg><path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z" {...S} /><circle cx="12" cy="12" r="2.8" {...S} /><path d="M4 20 20 4" {...S} /></Svg>,
  camera: () => <Svg><path d="M4 8h3l1.6-2.5h6.8L17 8h3v11H4z" {...S} /><circle cx="12" cy="13" r="3.3" {...S} /></Svg>,
  trofeu: () => <Svg><path d="M7.5 4.5h9v4a4.5 4.5 0 0 1-9 0z" {...S} /><path d="M7.5 6.5H4.5a3 3 0 0 0 3 3.5M16.5 6.5h3a3 3 0 0 1-3 3.5M12 13v3.5M8.5 20h7M9.5 16.5h5V20h-5z" {...S} /></Svg>,
  ajustes: () => <Svg><path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11M20 17h-1" {...S} /><circle cx="16" cy="7" r="2" {...S} /><circle cx="10" cy="12" r="2" {...S} /><circle cx="18" cy="17" r="2" {...S} /></Svg>,
  pasta: () => <Svg><path d="M3.5 6.5h6l2 2.2h9v10.3h-17z" {...S} /></Svg>,
  baixar: () => <Svg><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" {...S} /><path d="M5 19.5h14" {...S} /></Svg>,
  trocar: () => <Svg><path d="M5 8h12l-3-3M19 16H7l3 3" {...S} /></Svg>,
  lixeira: () => <Svg><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12M10.5 10.5v5.5M13.5 10.5v5.5" {...S} /></Svg>,
  marcado: () => <Svg><rect x="4.5" y="4.5" width="15" height="15" rx="3" {...S} /><path d="m8.5 12 2.5 2.5 4.5-5" {...S} /></Svg>,
  caixa: () => <Svg><rect x="4.5" y="4.5" width="15" height="15" rx="3" {...S} /></Svg>,
  casa: () => <Svg><path d="M4 11 12 4l8 7v9H4z" {...S} /><path d="M10 20v-5h4v5" {...S} /></Svg>,
  fechar: () => <Svg><path d="m6 6 12 12M18 6 6 18" {...S} /></Svg>,
  biblioteca: () => <Svg><rect x="3.5" y="4" width="7" height="7" rx="1.5" {...S} /><rect x="13.5" y="4" width="7" height="7" rx="1.5" {...S} /><rect x="3.5" y="14" width="7" height="6" rx="1.5" {...S} /><path d="M14 17h6M17 14v6" {...S} /></Svg>,
};
