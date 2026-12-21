const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(require('node:path').join(__dirname,'..',file),'utf8');
const nodes=new Map();
const element=()=>({value:'',children:[],replaceChildren(...items){this.children=items;},scrollIntoView(){},cloneNode(){const fields={};return {querySelector:s=>fields[s]??={}};}});
const get=id=>{if(!nodes.has(id))nodes.set(id,element());return nodes.get(id);};
get('tile').content={firstElementChild:element()};
let data;
const ctx=vm.createContext({document:{getElementById:get},addEventListener(){},MapDataClient:{get:async opts=>{assert.equal(JSON.stringify(opts),'{"mode":"cats"}');return data;}}});
ctx.window=ctx;
for(const file of ['public-cat-data.js','journey-model.js','quests.js','cat-studio.js'])vm.runInContext(read(file),ctx);
ctx.CatStudio.render=async()=>'image';
const cats=Array.from({length:25},(_,i)=>({public_id:'public_test_'+i,reference_cat_no:i+1,reference_cat_name:'猫'+i,x:4,y:6,weights:[null,[1,0,0],[.2,.3,.5],null,[0,0,1]],supports:[1,2]}));
data={schema:ctx.PublicCatData.SCHEMA,data_kind:'responses',cats};
vm.runInContext(read('gallery.js'),ctx);
setImmediate(async()=>{
 const list=()=>get('grid').children;
 assert.equal(get('total').textContent,25);
 assert.equal(list().length,12);
 assert.equal(list()[0].querySelector('a').href,'cards/025/');
 get('next').onclick();get('next').onclick();
 assert.equal(list().length,1);assert.equal(get('next').disabled,true);
 get('prev').onclick();assert.equal(list().length,12);
 get('query').value='public_test_17';get('query').oninput();
 assert.equal(list().length,1);assert.equal(list()[0].querySelector('h2').textContent,'猫17');
 get('query').value='';get('query').oninput();
 for(const kind of ['verification','sample']){
   data.data_kind=kind;await get('refresh').onclick();
   assert.equal(list().length,0);assert.match(get('notice').textContent,/読み込めません/);
 }
 data.data_kind='responses';data.cats=[];await get('refresh').onclick();
 assert.match(get('notice').textContent,/まだ公開/);
 console.log('PASS: 25 cats, all pages, ID search, empty and non-production datasets');
});
