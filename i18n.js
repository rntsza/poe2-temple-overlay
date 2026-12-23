(function(root){
 const dictionary={
  "ready": [
    "Pronto",
    "Ready"
  ],
  "plannerLoaded": [
    "Planejador carregado",
    "Planner loaded"
  ],
  "plannerError": [
    "Erro ao abrir planejador",
    "Could not open planner"
  ],
  "plannerUnavailable": [
    "Planejador original indisponível. Abra a internet e reinicie o aplicativo.",
    "Original planner unavailable. Check your internet connection and restart the app."
  ],
  "plannerLoading": [
    "Interface do planejador ainda não carregou.",
    "The planner interface has not loaded yet."
  ],
  "invalidImage": [
    "Imagem inválida",
    "Invalid image"
  ],
  "finished": [
    "Plano encerrado",
    "Plan ended"
  ],
  "finishedNotice": [
    "Todas as marcas foram removidas do jogo. Capture novamente para um novo plano.",
    "All game markers have been removed. Capture again to start a new plan."
  ],
  "stepDone": [
    "Etapa {done} de {total} concluída",
    "Step {done} of {total} completed"
  ],
  "alignedGenerating": [
    "Tabuleiro alinhado automaticamente. Gerando plano.",
    "Board aligned automatically. Generating plan."
  ],
  "importGenerating": [
    "Importação confirmada. Gerando plano; calibre se necessário.",
    "Import confirmed. Generating plan; calibrate if needed."
  ],
  "alignedConfirm": [
    "Tabuleiro alinhado automaticamente. Confira e confirme a importação.",
    "Board aligned automatically. Review and confirm the import."
  ],
  "importCancelled": [
    "Importação cancelada. Capture novamente para marcar o jogo.",
    "Import cancelled. Capture again to mark the game."
  ],
  "capturing": [
    "Capturando janela do PoE 2",
    "Capturing PoE 2 window"
  ],
  "verifiedWindow": [
    "Somente a janela verificada do jogo.",
    "Only the verified game window."
  ],
  "unsafeSource": [
    "A janela do jogo não foi identificada com segurança; nenhuma captura foi feita.",
    "The game window could not be identified safely. No capture was taken."
  ],
  "noFrame": [
    "A captura não retornou uma imagem.",
    "Capture did not return an image."
  ],
  "captured": [
    "Captura recebida",
    "Capture received"
  ],
  "reviewImport": [
    "Confira o reconhecimento no planejador. Depois confirme a importação e gere o plano.",
    "Review recognition in the planner. Then confirm the import and generate a plan."
  ],
  "captureFailed": [
    "Captura não concluída",
    "Capture failed"
  ],
  "confirmImport": [
    "Confirme a importação no planejador antes de gerar o plano.",
    "Confirm the import in the planner before generating the plan."
  ],
  "noPlan": [
    "O planejador não retornou posições. Confira as cartas e o perfil de farm ou Boss Rush.",
    "The planner returned no placements. Check the cards and Farming or Boss Rush profile."
  ],
  "planReceived": [
    "Plano recebido",
    "Plan received"
  ],
  "planGuide": [
    "Siga a ordem. {nextShortcut}: confirmar etapa. {finishShortcut}: encerrar e remover todas as marcas.",
    "Follow the sequence. {nextShortcut}: confirm step. {finishShortcut}: finish and clear all markers."
  ],
  "markGuide": [
    "{nextShortcut}: confirmar etapa. {finishShortcut}: remover todas as marcas. Somem temporariamente ao trocar de janela.",
    "{nextShortcut}: confirm step. {finishShortcut}: clear all markers. Markers temporarily hide when switching windows."
  ],
  "needCalibration": [
    "Capture, confirme o templo, gere o plano e calibre A9, I9, A1 antes de marcar no jogo.",
    "Capture, confirm the temple, generate a plan and calibrate A9, I9, A1 before marking the game."
  ],
  "shortcutSaved": [
    "Atalho salvo: {value}",
    "Shortcut saved: {value}"
  ],
  "shortcutInvalid": [
    "Atalho inválido, duplicado ou ocupado por outro aplicativo. O anterior foi mantido.",
    "Invalid, duplicate or occupied shortcut. The previous shortcut was kept."
  ],
  "shortcutUnavailable": [
    "Atalhos indisponíveis: {value}. Altere-os ou use os botões.",
    "Unavailable shortcuts: {value}. Change them or use the buttons."
  ],
  "selectCalibration": [
    "Selecione os três pontos novamente.",
    "Select the three points again."
  ],
  "invalidCalibration": [
    "Calibração inválida. Confira os três cantos do tabuleiro e tente de novo.",
    "Invalid calibration. Check the three board corners and try again."
  ],
  "calibrationSaved": [
    "Calibração salva para esta resolução.",
    "Calibration saved for this resolution."
  ],
  "unauthorized": [
    "Origem não autorizada",
    "Unauthorized source"
  ],
  "errorDetail": [
    "Não foi possível concluir: {detail}",
    "Could not complete: {detail}"
  ],
  "not_found": [
    "Janela do PoE 2 não encontrada. Abra o jogo em modo janela ou borderless.",
    "PoE 2 window not found. Open the game in Windowed or Windowed Fullscreen (borderless)."
  ],
  "minimized": [
    "O PoE 2 está minimizado. Restaure a janela e capture novamente.",
    "PoE 2 is minimized. Restore the window and capture again."
  ],
  "unrecognized_process": [
    "Janela do PoE 2 encontrada, mas o processo não foi reconhecido. Informe a versão do launcher (Steam, Epic ou próprio).",
    "PoE 2 window found, but the process was not recognized. Check your launcher (Steam, Epic or standalone)."
  ],
  "access_denied": [
    "O Windows não permitiu verificar o processo do jogo.",
    "Windows did not allow the game process to be verified."
  ],
  "invalid_bounds": [
    "O Windows não retornou as dimensões da janela do jogo.",
    "Windows did not return the game window dimensions."
  ],
  "multiple_windows": [
    "Mais de uma janela do PoE 2 encontrada. Deixe a janela desejada em primeiro plano e use o atalho.",
    "Multiple PoE 2 windows found. Bring the desired window to the foreground and use the shortcut."
  ],
  "enumeration_failed": [
    "Falha ao consultar as janelas do Windows.",
    "Could not enumerate Windows windows."
  ],
  "helper_failed": [
    "O detector não conseguiu iniciar. Confira se o antivírus bloqueou game-window.exe.",
    "The detector could not start. Check whether antivirus blocked game-window.exe."
  ],
  "invalid_result": [
    "O detector retornou dados inválidos; captura cancelada.",
    "The detector returned invalid data. Capture cancelled."
  ],
  "captureTimeout": [
    "A janela não retornou uma imagem.",
    "The window did not return an image."
  ],
  "emptyImage": [
    "Imagem vazia.",
    "Empty image."
  ],
  "darkCapture": [
    "Captura escura ou jogo minimizado. Use borderless.",
    "Black capture or minimized game. Use borderless mode."
  ],
  "companion": [
    "POE 2 · APLICATIVO LOCAL",
    "POE 2 · LOCAL COMPANION"
  ],
  "initializing": [
    "Iniciando…",
    "Starting…"
  ],
  "capture": [
    "Capturar",
    "Capture"
  ],
  "plan": [
    "Gerar plano",
    "Generate plan"
  ],
  "markers": [
    "Marcas no jogo",
    "Game markers"
  ],
  "next": [
    "Confirmar etapa",
    "Confirm step"
  ],
  "hide": [
    "Encerrar e remover marcas",
    "Finish & clear markers"
  ],
  "toggleSettings": [
    "Configurações",
    "Settings"
  ],
  "captureTip": [
    "Captura somente a janela do PoE 2 ({shortcut}).",
    "Capture only the PoE 2 window ({shortcut})."
  ],
  "nextTip": [
    "Confirma a carta colocada e remove sua marca ({nextShortcut}). A última encerra o plano.",
    "Confirm the placed card and remove its marker ({nextShortcut}). The final step ends the plan."
  ],
  "hideTip": [
    "Encerra o plano e remove todas as marcas do jogo imediatamente ({finishShortcut}).",
    "End the plan and remove all game markers immediately ({finishShortcut})."
  ],
  "language": [
    "Idioma",
    "Language"
  ],
  "languageHint": [
    "Idioma dos controles do overlay. O planejador integrado e os nomes das salas seguem o site original.",
    "Language for the overlay controls. The embedded planner and room names follow the original site."
  ],
  "shortcuts": [
    "Atalhos",
    "Shortcuts"
  ],
  "captureLabel": [
    "Capturar templo",
    "Capture temple"
  ],
  "nextLabel": [
    "Confirmar próxima etapa",
    "Confirm next step"
  ],
  "finishLabel": [
    "Encerrar e remover todas as marcas",
    "Finish and clear all markers"
  ],
  "save": [
    "Salvar",
    "Save"
  ],
  "shortcutHelp": [
    "Ex.: Ctrl+Shift+T, Alt+F8. Escolha combinações diferentes. Depois de colocar cada carta, confirme a etapa; se sair do templo, encerre as marcas.",
    "E.g. Ctrl+Shift+T, Alt+F8. Choose distinct shortcuts. After placing each card, confirm the step; when leaving the temple, clear the markers."
  ],
  "view": [
    "Visualização",
    "View"
  ],
  "side": [
    "Normal",
    "Normal"
  ],
  "transparent": [
    "Transparente",
    "Transparent"
  ],
  "opacity": [
    "Opacidade",
    "Opacity"
  ],
  "viewHelp": [
    "Marcas no jogo posiciona etiquetas sem interceptar cliques.",
    "Game markers places labels without intercepting clicks."
  ],
  "placement": [
    "Plano de colocação",
    "Placement plan"
  ],
  "calibration": [
    "Calibração",
    "Calibration"
  ],
  "calibrationHelp": [
    "Se necessário, selecione os centros de A9, I9 e A1 no print abaixo, não no jogo.",
    "If needed, select the centers of A9, I9 and A1 in the screenshot below, not in the game."
  ],
  "reset": [
    "Refazer calibração",
    "Reset calibration"
  ],
  "preview": [
    "Captura exclusiva da janela de PoE 2",
    "PoE 2 window-only screenshot"
  ],
  "footer": [
    "Aplicativo local. Planejador original de ex3ma1. Sem login, leitura de memória do jogo ou automação de gameplay. Use janela ou borderless.",
    "Local app. Original planner by ex3ma1. No login, game memory reading or gameplay automation. Use windowed or borderless mode."
  ],
  "threePoints": [
    "Três pontos selecionados. Verifique a posição das marcas antes de jogar.",
    "Three points selected. Check the marker positions before playing."
  ],
  "nextPoint": [
    "Próximo ponto: {point}",
    "Next point: {point}"
  ],
  "progress": [
    "{done} de {total} etapas confirmadas",
    "{done} of {total} steps confirmed"
  ],
  "noSteps": [
    "Nenhum plano carregado.",
    "No plan loaded."
  ]
};
 function language(value){return value==='en'?'en':'pt-BR';}
 function displayShortcut(value){return String(value||'').replace('Control+','Ctrl+');}
 function text(value,locale='pt-BR',context={}){
  if(!value)return '';
  const descriptor=typeof value==='string'?{key:value}:value;
  const entry=Object.hasOwn(dictionary,descriptor.key)?dictionary[descriptor.key]:null;
  if(!entry)return String(descriptor.key||'');
  const values={...context,...descriptor.args};
  return entry[language(locale)==='en'?1:0].replace(/\{(\w+)\}/g,(_,key)=>key.endsWith('Shortcut')||key==='shortcut'?displayShortcut(values[key]):String(values[key]??''));
 }
 function message(key,args){return {key,args};}
 function errorMessage(error){
  const raw=String(error?.message||error);
  const key=raw.split(': ').at(-1);
  return Object.hasOwn(dictionary,key)?key:message('errorDetail',{detail:raw});
 }
 const api={language,text,message,errorMessage,displayShortcut,dictionary};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.templeI18n=api;
})(globalThis);
