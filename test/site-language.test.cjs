const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const site=path.join(__dirname,'..','website');
const code=fs.readFileSync(path.join(site,'language.js'),'utf8');
function run({language='en-US',saved=null,pathname='/',blocked=false}={}){
 let redirected=null,stored=saved,click;
 const link={dataset:{language:pathname==='/pt-br/'?'en':'pt-BR'},addEventListener:(_,fn)=>click=fn};
 vm.runInNewContext(code,{navigator:{languages:[language]},location:{pathname,search:'',hash:'',replace:value=>redirected=value},localStorage:{getItem:()=>{if(blocked)throw new Error('blocked');return stored;},setItem:(_,value)=>{if(blocked)throw new Error('blocked');stored=value;}},document:{querySelectorAll:()=>[link]}});
 return {redirected,click:()=>{click();return stored;}};
}
test('Brazilian Portuguese starts at the translated site; other locales use English',()=>{
 assert.equal(run({language:'pt-BR'}).redirected,'/pt-br/');
 assert.equal(run({language:'pt'}).redirected,'/pt-br/');
 for(const language of ['en-US','es-MX','fr-FR','pt-PT','ja-JP'])assert.equal(run({language}).redirected,null,language);
});
test('explicit language choices override browser locale and do not loop',()=>{
 assert.equal(run({language:'pt-BR',saved:'en'}).redirected,null);
 assert.equal(run({language:'en-US',saved:'pt-BR'}).redirected,'/pt-br/');
 assert.equal(run({language:'pt-BR',pathname:'/en/'}).redirected,null);
 assert.equal(run({language:'en-US',pathname:'/pt-br/'}).redirected,null);
 assert.equal(run({language:'en-US'}).click(),'pt-BR');
 assert.equal(run({language:'pt-BR',pathname:'/pt-br/'}).click(),'en');
 assert.equal(run({language:'pt-BR',blocked:true}).redirected,'/pt-br/');
});
test('locale pages preserve releases, credit, language selection and strict CSP',()=>{
 for(const [relative,locale] of [['index.html','en'],['en/index.html','en'],['pt-br/index.html','pt-BR']]){
  const html=fs.readFileSync(path.join(site,relative),'utf8');
  assert.ok(html.includes('<html lang="'+locale+'">'));
  assert.ok(html.includes('src="/language.js"'));
  assert.match(html,/href="\/styles\.css(?:\?v=[^"]+)?"/);
  assert.ok(html.includes('href="'+(locale==='en'?'/pt-br/':'/en/')+'"'));
  assert.ok(html.includes('releases/download/v0.2.3/TempleOverlay-0.2.3-portable.exe'));
  assert.ok(html.includes('https://ex3ma1.github.io/atziri-temple-assistant/'));
 }
 assert.ok(JSON.parse(fs.readFileSync(path.join(site,'vercel.json'),'utf8')).headers[0].headers[0].value.includes("script-src 'self'"));
});