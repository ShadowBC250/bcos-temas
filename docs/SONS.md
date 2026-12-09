# Sons de navegação do tema

Com um tema ligado, o BCOS Temas troca os sons da interface do Steam pelos sons do tema:

| Som          | Quando toca                                          |
|--------------|------------------------------------------------------|
| `navegar`    | ao mover o foco entre jogos, botões e itens de menu  |
| `selecionar` | ao confirmar (A/X), abrir a página de um jogo, ligar uma chave |
| `voltar`     | ao voltar (B/O), fechar uma janela, desligar uma chave |
| `menu`       | ao abrir/fechar o menu lateral e o menu rápido       |
| `aba`        | ao trocar de aba (L1/R1, LB/RB)                      |
| `iniciar`    | ao abrir um jogo                                     |

Avisos, conquistas, volume e teclado continuam com o som do Steam.

## Sons que vêm com o plugin

São **sintetizados pelo próprio plugin**, no estilo de cada console:

- **Nebulosa (PS5):** toques suaves, agudos e "vítreos", com um pouco de eco.
- **Arena (Xbox):** cliques secos e firmes, mais graves.
- **Confete (Switch 2):** "pops" curtos e saltitantes.

Não são os sons originais dos consoles: esses sons são de Sony, Microsoft e Nintendo e o projeto não
distribui som, logo nem marca de console. Quem quiser pode pôr os sons que preferir (abaixo).

## Trocar um som

1. Abra a pasta do tema na BC:
   - Nebulosa: `~/homebrew/settings/bcos-temas/sons/nebulosa/`
   - Arena: `~/homebrew/settings/bcos-temas/sons/arena/`
   - Confete: `~/homebrew/settings/bcos-temas/sons/confete/`
   (o Customizado usa a pasta do tema em que ele se baseia)
2. Ponha o arquivo com o **nome do som** da tabela: `navegar.ogg`, `selecionar.wav`, `voltar.mp3`...
   - Formatos: `.ogg`, `.mp3`, `.wav`, `.opus`, `.m4a`; até 1 MB cada (som de menu é curto: ideal até 0,5 s).
   - Pode trocar só um: os que faltarem continuam com o som do tema.
3. No painel do BCOS Temas, toque em **Recarregar sons trocados** (ou troque de tema e volte).

Para voltar ao som do tema, apague o arquivo e toque em **Recarregar sons trocados**.

## Desligar

Painel do BCOS Temas → **Sons de navegação do tema**. Desligado (ou com o tema desligado), voltam os sons do Steam.

## Audio Loader

O plugin Audio Loader troca os mesmos sons. Se você usar um pacote dele, desligue "Sons de navegação do tema"
para os dois não disputarem. Com o pacote "Default" do Audio Loader, não há conflito.

## Problemas

- **Não ouço nada:** confira em Configurações do Steam → Áudio se os sons da interface estão ligados.
- **Meu arquivo não toca:** confira o nome (exatamente `navegar`, `selecionar`...), o tamanho (até 1 MB) e o formato.
