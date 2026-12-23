# PoE2 Temple Overlay (local/private)

Aplicativo pessoal para Windows. Não é uma ferramenta oficial da GGG. Sem repositório remoto, sem publicação, sem copiar ou redistribuir o código do Atziri Temple Assistant. O painel integrado abre o site original https://ex3ma1.github.io/atziri-temple-assistant/ em uma sessão isolada, não a conta ou navegador habitual.

## Executar

```powershell
npm install
npm start
```

Ou clique em Abrir-Temple-Overlay.cmd.

## Uso

1. Abra o PoE 2 em Windowed ou Windowed Fullscreen (borderless), com a console do templo aberta. Use Ctrl+Shift+T, ou configure outro atalho na seção Configurações. A captura só é realizada quando esse botão/atalho é acionado; o aplicativo não captura a área de trabalho e não lê memória do jogo.
2. Revise o import do planejador (salas, cartas, medalhões e células laranja). Confirme o import no planejador e selecione Farming ou Boss Rush. Ao confirmar a importação, o plano é gerado automaticamente; são mostradas a carta e a posição, na ordem recomendada. A sugestão usa o algoritmo do site original.
3. O planejador e a barra de controles ficam na mesma janela. Abra Configurações para mudar a opacidade, alterar os três atalhos, selecionar Português ou English, ou calibrar; o modo Normal mostra a janela opaca e Transparente reduz sua opacidade. As marcações sobre o jogo usam alinhamento automático a partir dos polígonos reconhecidos. Se o alinhamento não for consistente, calibre A9, I9 e A1 no print local, escolhendo os centros das células conforme as coordenadas exibidas no painel integrado. A calibração é salva somente para a mesma resolução da captura e dimensões da janela.
4. O modo Marcações no jogo é padrão. Volte ao jogo após confirmar o import. O overlay é click-through, não efetua cliques e desaparece quando o jogo perde foco ou muda de tamanho. Após posicionar cada carta, pressione Ctrl+Shift+Y (Próxima etapa); a marca correspondente desaparece. A última etapa encerra as marcas automaticamente. Ctrl+Shift+H ou Encerrar e remover marcas encerra todas imediatamente. Os atalhos de captura, avanço e encerramento são configuráveis individualmente nas Configurações; combinações duplicadas ou ocupadas são rejeitadas sem perder o anterior. O idioma escolhido é persistido. O planejador externo e os nomes de suas salas continuam no idioma do site original. Capture novamente para iniciar outro plano.

A geometria é uma projeção de três pontos; pode precisar de ajuste se mudar a escala da interface ou a disposição do tabuleiro. Não há estimativa inventada de posições quando não há plano válido. A confirmação das etapas é manual: não há leitura de memória nem captura automática contínua para detectar a colocação ou o fechamento do tabuleiro.

## Segurança

A captura usa apenas a janela com título exato Path of Exile 2 e processo/handle de janela verificados. O detector é compilado durante o build e funciona sem consultar scripts PowerShell na máquina do jogador. Se a janela não puder ser verificada, a captura é cancelada e a causa é exibida. Não há captura de tela inteira, armazenamento de imagens pelo wrapper, telemetria, injeção no jogo ou automação de gameplay. A imagem é mantida em memória e entregue ao mecanismo de importação por imagem do planejador; nenhum clipboard global é alterado. O planejador remoto roda sandboxed, sem Node.js, sem IPC próprio, sem acesso a outras janelas, sem pop-ups, downloads ou permissões de mídia/clipboard. Requisições são restritas a GET de recursos estáticos do site, sem query; o site pode carregar os ícones necessários à análise. A sessão do planejador mantém apenas seu próprio estado/cache local; o site é de terceiros e o código dele não foi auditado integralmente. Não inserir informações sensíveis. É necessária internet para inicializar o planejador.

## Testes
```powershell
npm run check
npm test
.\node_modules\.bin\electron.cmd . --selftest
```

O selftest usa uma janela artificial criada pelo aplicativo, imagem e cartas sintéticas em perfil separado. Valida captura de uma janela, importação, recomendações e identificação segura da janela do jogo, sem capturar pixels reais do PoE 2. A captura real, alinhamento e reconhecimento do templo devem ser validados com o jogo aberto pelo próprio usuário.



