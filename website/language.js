(function(){
 const storageKey='temple-overlay-language';
 const allowed=new Set(['en','pt-BR']);
 let preferred;
 try{preferred=localStorage.getItem(storageKey);}catch{}
 if(!allowed.has(preferred)){
  const browser=(navigator.languages?.[0]||navigator.language||'en').toLowerCase();
  preferred=browser==='pt-br'||browser==='pt'?'pt-BR':'en';
 }
 for(const link of document.querySelectorAll('[data-language]')){
  link.addEventListener('click',()=>{const language=link.dataset.language;if(allowed.has(language)){try{localStorage.setItem(storageKey,language);}catch{}}});
 }
 if((location.pathname==='/'||location.pathname==='/index.html')&&preferred==='pt-BR'){
  location.replace('/pt-br/'+location.search+location.hash);
 }
})();