# Música do jogo na Home — como funciona

Quando você para em um jogo na Home do tema, depois de 1,5 s começa a tocar a música dele, baixinho,
entrando e saindo suave. Ela para quando você abre o jogo, sai da Home ou desliga a opção no painel.

Existem só dois jeitos de um jogo ter música: **automático** (vem dentro do jogo) ou **manual** (você põe o
arquivo). Nada é baixado da internet.

---

## 1. Automático — você não faz nada

O plugin usa a mesma música que o console original toca na tela inicial. Ela já vem dentro do jogo.

| Console | Emulador | Funciona? |
|---|---|---|
| PlayStation 5 | KytyPS5 | ✅ jogo em pasta ou em `.zar` |
| PlayStation 4 | shadPS4 / Kyty | ✅ jogo em pasta ou em `.zar` |
| PlayStation 3 | RPCS3 | ✅ jogo em pasta (`.ps3dir`) ou instalado no RPCS3 (alguns jogos não trazem música) |
| PSP | PPSSPP | ⚠️ só jogo em pasta; `.iso`, `.cso` e `.chd` não |
| Todos os outros (Switch, Wii U, Wii, GameCube, PS2, PS1, Xbox, retrô, jogos de PC e ports) | — | ❌ o jogo não tem essa música → use o modo manual |

Como ele acha: lê o atalho do jogo no Steam, procura a pasta ou o `.zar` citado nele, tira a música
(`sce_sys/snd0.at9` ou `SND0.AT3`) e converte uma vez para `.ogg`. Na primeira vez leva uns 2 segundos;
depois fica guardado e toca na hora.

> Se o atalho não diz onde está o jogo (por exemplo, quando ele abre por um script que já sabe o caminho),
> o automático não acha. Nesse caso, use o manual.

---

## 2. Manual — você escolhe a música

### Onde pôr

```
/home/deck/homebrew/settings/bcos-temas/musicas/
```

A pasta já é criada pelo plugin. Dá para copiar pelo gerenciador de arquivos do Modo Desktop (Dolphin),
pela rede (SMB/SFTP) ou por pendrive.

### Que nome dar

O **nome do jogo como aparece no Steam**, com a extensão do áudio:

```
musicas/
├── Bloodborne.mp3
├── The Last Guardian.ogg
├── God of War Ragnarök.m4a
└── Super Mario Odyssey.opus
```

Regras do nome (o plugin é tolerante):
- maiúsculas, acentos, espaços e pontuação **não importam** (`god of war ragnarok.mp3` também vale);
- o que estiver entre parênteses no nome do Steam é ignorado: para "Ghost of Yōtei (KytyPS5 BC250)",
  o arquivo `Ghost of Yotei.mp3` serve;
- também vale usar o número do jogo no Steam (appid), se você souber: `4271895399.mp3`.

### Formato

- `.ogg`, `.opus`, `.mp3` ou `.m4a`;
- até **8 MB** (um tema de 1 a 3 minutos fica bem abaixo disso);
- ela toca em loop, então um trecho que emenda bem fica mais bonito.

### Quando passa a valer

Na próxima vez que você abrir a Home. Não precisa reiniciar nada.

### O manual vence o automático

Se um jogo tem música automática e você põe um arquivo manual para ele, toca o **seu** arquivo. Para
voltar ao automático, é só apagar o arquivo da pasta.

---

## Ligar e desligar

Painel do BCOS Temas (botão `…`) → **Música do jogo na Home**.

## Onde ficam as coisas

| Pasta | O que é |
|---|---|
| `~/homebrew/settings/bcos-temas/musicas/` | suas músicas (manual) |
| `~/homebrew/settings/bcos-temas/cache-musica/` | músicas automáticas já convertidas (pode apagar; o plugin refaz) |

## Problemas comuns

| O que acontece | O que fazer |
|---|---|
| Não toca nada em nenhum jogo | Veja se a opção está ligada no painel e se o tema está ativo com "Telas do console". |
| Um jogo de PS3/PS4/PS5 não toca | Esse jogo pode não trazer música, ou o atalho não aponta para a pasta dele. Use o manual. |
| Pus o arquivo e não toca | Confira o nome (igual ao do Steam), a extensão, o tamanho (até 8 MB) e abra a Home de novo. |
| A música automática ficou errada | Apague o arquivo do jogo em `cache-musica/` ou ponha um manual. |

Precisa, já presentes no CachyOS da BC: `python3` 3.14 (lê o `.zar`) e `ffmpeg` (converte o áudio da Sony).
