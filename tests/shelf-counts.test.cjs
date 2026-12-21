const assert = require('node:assert/strict'), vm = require('node:vm'), fs = require('node:fs');
const nodes = {mine:[{},{}],public:[{},{}]}, events = {}, pending = [];
const localStorage = {getItem:()=>JSON.stringify(saved)};
const saved = [{code:'IENEKO-001-ABC'}];
const document = {
  querySelectorAll: q => nodes[q.split('"')[1]],
  addEventListener: (name, fn) => events[name] = fn
};
const html = fs.readFileSync('index.html','utf8');
for (const key in nodes) assert.equal(html.split('data-count="'+key+'"').length,3);
vm.runInNewContext(fs.readFileSync('shelf-counts.js','utf8'), {
  document, window:document, localStorage, CardCollection:require('../card-collection.js'),
  MapDataClient:{get:q=>{assert.equal(JSON.stringify(q),'{"mode":"cats"}');return new Promise(resolve=>pending.push(resolve));}},
  PublicCatData:{SCHEMA:'valid',validate:cats=>cats}
});
function check(key,label){assert.deepEqual(nodes[key].map(n=>n.textContent),[label,label]);}
async function respond(count,kind='responses'){
  pending.pop()({schema:'valid',data_kind:kind,cats:Array(count)});
  await new Promise(resolve=>setImmediate(resolve));
}
(async()=>{
  check('mine','1匹');
  saved.push({code:'IENEKO-002-DEF'});
  events['ieneko:saved']();check('mine','2匹');
  saved.length=0;events.storage();check('mine','0匹');
  events['ieneko:published']();await respond(15);check('public','15匹');
  await respond(14);check('public','15匹');
  events.pageshow({persisted:true});await respond(3,'verification');check('public','不明');
  events.online();await respond(0);check('public','0匹');
  console.log('PASS: both shelves, save, removal, publication, stale response and verification exclusion');
})();
