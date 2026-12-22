// SPDX-License-Identifier: GPL-3.0-or-later
/*
 * Dados e ações reais do Steam para a Home própria. Tudo protegido por try: se uma API mudar, a Home
 * mostra menos coisa, mas não quebra (e o tema pode voltar para a Home do Steam).
 *
 * APIs conferidas na BC (06/12/2026, sonda só de leitura): collectionStore.recentAppsCollection.visibleApps,
 * appStore.GetCustom*URLs (atalhos com arte do SteamGridDB), GetVerticalCapsuleURLForApp (Steam),
 * SteamClient.Apps.RunGame, Navigation.* do @decky/ui, avatar no cabeçalho do Steam (Header.CurrentUserAvatar).
 */
import { findClassModule, Navigation, Router } from "@decky/ui";
import { parar as pararMusica } from "./musica";
import { mostrar as mostrarCarregando } from "./carregando";
import { Acoes, Contexto, Jogo } from "./tipos";

declare const collectionStore: any;
declare const appStore: any;
declare const SteamClient: any;
declare const App: any;

const CDN = "https://shared.steamstatic.com/store_item_assets/steam/apps";

function primeiro(lista: unknown): string {
  return Array.isArray(lista) && typeof lista[0] === "string" ? lista[0] : "";
}

function paraJogo(ov: any): Jogo {
  const id = Number(ov.appid);
  const atalho = ov.app_type === 1073741824;
  let capa = "", hero = "", logo = "";
  try {
    capa = primeiro(appStore.GetCustomVerticalCapsuleURLs(ov));
    hero = primeiro(appStore.GetCustomHeroImageURLs(ov));
    logo = primeiro(appStore.GetCustomLogoImageURLs(ov));
    if (!capa) capa = appStore.GetVerticalCapsuleURLForApp?.(ov) ?? "";
  } catch {
    /* sem arte personalizada */
  }
  if (!atalho) {
    if (!capa) capa = `${CDN}/${id}/library_600x900.jpg`;
    if (!hero) hero = `${CDN}/${id}/library_hero.jpg`;
    if (!logo) logo = `${CDN}/${id}/logo.png`;
  }
  return {
    id, nome: String(ov.display_name ?? ""), capa, hero, logo,
    horas: Math.round((Number(ov.minutes_playtime_forever) || 0) / 6) / 10,
    ultimo: Number(ov.rt_last_time_played) || 0,
  };
}

export function lerRecentes(n = 14): Jogo[] {
  try {
    const apps: any[] = collectionStore?.recentAppsCollection?.visibleApps ?? [];
    return apps.slice(0, n).map(paraJogo);
  } catch {
    return [];
  }
}

/**
 * Todos os jogos da biblioteca (Steam + atalhos), do mais recente para o mais antigo.
 * NÃO CONFERIDO NA BC: allAppsCollection.allApps; se não existir, cai para os recentes.
 */
export function lerTodos(): Jogo[] {
  try {
    const apps: any[] = collectionStore?.allAppsCollection?.allApps ?? collectionStore?.allGamesCollection?.allApps ?? [];
    const jogos = apps.filter((a) => a?.app_type === 1 || a?.app_type === 1073741824).map(paraJogo);
    if (jogos.length) return jogos.sort((a, b) => b.ultimo - a.ultimo || a.nome.localeCompare(b.nome, "pt-BR"));
  } catch {
    /* cai para os recentes */
  }
  return lerRecentes(200);
}

/** Um jogo pelo appid (Steam ou atalho), ou null. */
export function favoritoDe(id: number): boolean {
  try {
    return !!collectionStore.GetCollection("favorite")?.apps?.has(id);
  } catch {
    return false;
  }
}

export function jogoPorId(id: number): Jogo | null {
  try {
    const ov = appStore.GetAppOverviewByAppID(id);
    return ov ? paraJogo(ov) : null;
  } catch {
    return null;
  }
}

/** Jogos cuja próxima abertura da página deve mostrar a página original do Steam (botão "Opções do Steam"). */
export const paginaOriginal = new Set<number>();

export function avatarDoCabecalho(doc: Document): string | null {
  try {
    const m: any = findClassModule((x: any) => typeof x?.CurrentUserAvatar === "string" && typeof x?.Header === "string");
    // Steam de dez/2026: esse módulo não tem mais nome; o cabeçalho segue com id="header" e a foto em /avatars/
    const seletor = m ? `.${m.CurrentUserAvatar} img, .${m.Avatar} img` : '#header img[src*="/avatars/"]';
    const img = doc.querySelector(seletor) as HTMLImageElement | null;
    return img?.src || null;
  } catch {
    return null;
  }
}

/** Navegador da janela da Big Picture (o mesmo que a página do jogo do Steam usa). */
function navegador(): any {
  return (Router.WindowStore as any).GamepadUIMainWindowInstance.Navigator;
}

function tentar(f: () => void, senao: () => void) {
  try {
    f();
  } catch {
    senao();
  }
}

function ir(rota: string) {
  try {
    Navigation.Navigate(rota);
  } catch {
    /* rota mudou */
  }
}

const acoes: Acoes = {
  jogar: (j) => {
    pararMusica();
    mostrarCarregando(j); // o RegisterForGameActionStart também chama; a segunda vez é ignorada
    try {
      const ov = appStore.GetAppOverviewByAppID(j.id);
      SteamClient.Apps.RunGame(String(ov?.m_gameid ?? j.id), "", -1, 100);
    } catch {
      ir(`/library/app/${j.id}`);
    }
  },
  detalhes: (j) => ir(`/library/app/${j.id}`),
  biblioteca: () => ir("/library"), // a Biblioteca do Steam, com o visual do tema (CSS) e as abas dos plugins (0.5.0)
  favoritos: () => ir("/library/collection/favorite"),
  loja: () => {
    try {
      Navigation.NavigateToSteamWeb("https://store.steampowered.com/");
    } catch {
      ir("/library");
    }
  },
  pesquisar: () => ir("/search"),
  configuracoes: () => ir("/settings"),
  midia: () => ir("/media"),
  amigos: () => {
    try {
      Navigation.NavigateToChat();
    } catch {
      /* ok */
    }
  },
  controles: () => ir("/settings/controller"),
  energia: () => {
    try {
      Navigation.OpenPowerMenu();
    } catch {
      /* ok */
    }
  },
  // Opções da página original trazidas para a nossa (conferidas na BC 07/12: controle abre "Configurações de controle"
  // do jogo; propriedades abre Atalho/Compatibilidade/Controle...). Navigator = o da janela da Big Picture.
  controle: (j) => tentar(() => SteamClient.Apps.ShowControllerConfigurator(j.id), () => acoes.original(j)),
  propriedades: (j) => tentar(() => navegador().AppProperties(j.id), () => acoes.original(j)),
  conquistas: (j) => tentar(() => navegador().MyAchievements(j.id), () => acoes.original(j)),
  capturas: () => tentar(() => navegador().Media(), () => ir("/media")),
  favorito: (j) => tentar(() => {
    const fav = collectionStore.GetCollection("favorite");
    const ov = appStore.GetAppOverviewByAppID(j.id);
    if (fav.apps.has(j.id)) fav.AsDragDropCollection().RemoveApps([ov]);
    else fav.AsDragDropCollection().AddApps([ov]);
  }, () => acoes.original(j)),
  ocultar: (j) => tentar(() => {
    collectionStore.SetAppsAsHidden([j.id], true);
    acoes.voltar();
  }, () => acoes.original(j)),
  original: (j) => {
    paginaOriginal.add(j.id);
    ir(`/library/app/${j.id}`);
  },
  voltar: () => {
    try {
      Navigation.NavigateBack();
    } catch {
      ir("/library/home");
    }
  },
  personalizar: () => {
    try {
      Navigation.OpenQuickAccessMenu();
    } catch {
      /* ok */
    }
  },
};

export function nomeDoUsuario(): string {
  try {
    return String(App?.m_CurrentUser?.strAccountName ?? "");
  } catch {
    return "";
  }
}

export function lerContexto(doc: Document): Contexto {
  return { jogos: lerRecentes(), usuario: nomeDoUsuario(), avatar: avatarDoCabecalho(doc), acoes };
}
