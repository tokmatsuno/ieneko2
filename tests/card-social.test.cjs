const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const core=require('../card-identity.js'),collection=require('../card-collection.js'),dj=require('../dj-core.js'),root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const data=JSON.parse(read('music/playlist.json')),look={theme:{ink:'#244b42',light:'#e2e7da',gold:'#dfbd7c'},finalPose:'hello',values:['白66.7%・黒33.3%'],point:{x:6.42,y:5.50}},cat={no:64,name:'近場なら行く猫'};
const answers=[{weights:[.667,.333,0]},{choice:1},{choice:2},{choice:0},{choice:1}],before=JSON.stringify({look,cat,answers});
const base=core.create({cat,look,answers});assert.equal(base.type,cat.name);assert.equal(base.hasNickname,false);assert.equal(base.likesLabel,'好きな関わり方');assert.deepEqual(base.likes,['顔見知りと一緒','交代できる役割']);assert(!JSON.stringify(base).includes('%'));assert(!('weights' in base));assert(!('point' in base));assert(!('values' in base));
assert.equal(base.shareURL,'https://tokmatsuno.github.io/ieneko2/cards/064/');assert.equal(base.collectibleCode,'IENEKO-064-CLASSIC');assert(!('qrURL' in base));
const profile=core.profile({nickname:' 見本ねこ\n ',status:'のんびり、好きなら参加',likes:['ギター','昼寝','おやつ','読書','ギター','invalid'],customLike:'朝のコーヒー',question:'',favoriteTrack:'panama',privateField:'should-not-survive'});
assert.equal(profile.nickname,'見本ねこ');assert.equal(profile.likes.length,3);assert(!('privateField' in profile));
const card=core.create({cat,look,answers,saved:profile});assert.equal(card.likesLabel,'好きなこと');assert.deepEqual(card.likes,['ギター','昼寝','おやつ','朝のコーヒー']);assert.equal(card.question,'最近よく聴く一曲、教えて？');assert.equal(card.track,null,'An automatic recommendation is not a selected favorite.');
const song=dj.byId(data,'panama'),withSong=core.create({cat,look,answers,saved:profile,track:song});assert.equal(withSong.track.title,'Panama');assert.equal(withSong.question,'この一曲、知ってる？');assert(core.caption(withSong).includes('好きな一曲：Panama / Van Halen'));
for(const supplied of [null,{},42,{likes:null},{likes:['ギター',null,{}]}])assert.doesNotThrow(()=>core.profile(supplied));
assert.equal(Array.from(core.profile({nickname:'猫'.repeat(100)}).nickname).length,16);assert.equal(core.profile({status:'\u0000test\u007f'}).status,'test');
assert.equal(JSON.stringify({look,cat,answers}),before);assert(!JSON.stringify(card).includes('66.7'));assert(!JSON.stringify(core.shareLinks(card)).includes('test=1'));
const links=core.shareLinks(card),line=new URL(links.line),facebook=new URL(links.facebook);assert.equal(line.hostname,'social-plugins.line.me');assert.equal(line.searchParams.get('url'),base.shareURL);assert(line.searchParams.get('text').includes('見本ねこ'));assert.equal(facebook.searchParams.get('u'),base.shareURL);assert(!facebook.href.includes('見本'));
assert.deepEqual(core.SIZE,{width:1080,height:1350});assert.equal(core.FORMATS,undefined);
assert.equal(base.invitation,'顔見知りからの、気軽なお誘い');assert.equal(base.contribution,'気づいたことを、記録に残すこと');assert.equal(base.place,'仲間と交代して、無理なく関われる場所');
const edited=core.create({cat,look,answers,saved:{invitation:'小さな試食会',contribution:'写真で記録すること',place:'途中で帰ってもいい場所'}});assert.equal(edited.invitation,'小さな試食会');assert.equal(edited.contribution,'写真で記録すること');assert.equal(edited.place,'途中で帰ってもいい場所');assert(core.caption(edited).includes('力になれること：写真で記録すること'));
const skipped=core.create({cat,look,answers:[]});for(const key of ['invitation','contribution','place']){assert(skipped[key]);assert.equal(core.profile({[key]:'猫'.repeat(99)})[key].length,32);}
const html=read('index.html');assert(!html.includes('id="cardFormat"'));assert(!uiRemovedFormat());function uiRemovedFormat(){return read('card-ui.js').includes('cardFormat');}
for(const id of ['shareCardLine','shareCardFacebook','downloadInstagram'])assert(new RegExp('id="'+id+'"[^>]*aria-label=').test(html));assert(html.indexOf('id="discordCafe"')<html.indexOf('id="cardEditor"'));assert(html.includes('Discord 家猫カフェ'));assert(!html.includes('id="collectCard"'));assert.equal(html.split('href="gallery.html"').length,3);assert(html.includes('manifest.webmanifest'));assert.equal((html.match(/class="card-social-links"[\s\S]*?<\/div>/)||[''])[0].match(/<svg/g).length,3);assert(!html.includes('qrcode-generator.js'));
assert(html.includes('<h1 id="completeTitle">今日の家猫。</h1>'));assert(html.includes('<summary>カードの内容を変える</summary>'));assert(html.includes('<summary>データを見る・公開する</summary>'));assert(html.includes('<summary><b>DJ IENEKO</b><span>今日の一曲を選ぶ</span></summary>'));assert(html.includes('<summary><b>旅の記録</b><span>5つの問いを見る</span></summary>'));assert(!html.includes('「はじめまして」を、<br />家猫の名刺に。'));
const local=new Map(),storage={getItem:key=>local.get(key)||null,setItem:(key,value)=>local.set(key,value)};collection.save(storage,base,'2026-11-12T00:00:00.000Z');assert.equal(collection.load(storage)[0].code,base.collectibleCode);assert(collection.has(storage,base.collectibleCode));collection.remove(storage,base.collectibleCode);assert.equal(collection.load(storage).length,0);
assert.equal(html.split('href="my-cats.html"').length,3);
assert(html.includes('id="keepCat"'));
const legacy={code:'IENEKO-001-CLASSIC',catNo:1,type:'旧版',pose:'hello',savedAt:'2026-11-12'};
storage.setItem('ieneko2-digital-collection-v1',JSON.stringify([legacy]));
for(let i=2;i<=24;i++)collection.save(storage,{...base,collectibleCode:'IENEKO-064-C'+i});
assert.throws(()=>collection.save(storage,base),/shelf_full/);
assert.deepEqual(collection.load(storage).at(-1),legacy);
assert.equal(data.tracks.length,24);assert.equal(new Set(data.tracks.map(t=>t.id)).size,24);assert.equal(new Set(data.tracks.map(t=>t.youtube_id)).size,24);assert.equal(data.tracks.filter(t=>t.legacy).length,3);
const allowed=new Set(['EarthWindandFireVEVO','PharrellWilliamsVEVO','CaroleKingVEVO','BillWithersVEVO','KatrinaTheWavesVEVO','つじあやの','Van Halen','Queen Official','Red Hot Chili Peppers','HIGHWAY STAR Official YouTube Channel','a-ha','TotoVEVO','TheBeatlesVEVO','The Beatles - Topic','Harold Faltermeyer - Topic','U2VEVO','StingVEVO','BonJoviVEVO','norahjonesVEVO','billyjoelVEVO','THE FIRST TAKE']);
for(const t of data.tracks){assert.match(t.youtube_id,/^[\w-]{11}$/);assert.equal(t.source_url,dj.youtube(t));assert(allowed.has(t.channel),t.channel);assert(t.source_title);assert.equal(t.verified_on,'2026-11-12');assert.equal(new URL(dj.embed(t)).hostname,'www.youtube-nocookie.com');}
for(let quadrant=0;quadrant<4;quadrant++){assert.equal(dj.filter(data,{quadrant}).length,6);assert(dj.recommend(data,{quadrant}).slice(0,6).every(t=>t.quadrant===quadrant));}
assert.equal(dj.recommend(data,{quadrant:3,pose:'evh-tapping'})[0].id,'panama');assert.equal(dj.recommend(data,{quadrant:0,pose:'kamehameha'})[0].id,'chala');assert.equal(dj.recommend(data,{quadrant:2,pose:'dj'})[0].id,'september');assert.equal(dj.filter(data,{query:'van halen'}).length,2);assert.equal(dj.filter(data,{query:'猫'}).length,1);assert.equal(dj.filter(data,{query:'unknown-track'}).length,0);
const context=vm.createContext({window:{}});vm.runInContext(read('music-data.js'),context);assert.deepEqual(JSON.parse(JSON.stringify(context.window.IENEKO_PLAYLIST)),data);
vm.runInContext(read('version.js'),context);
const {title,team,version}=context.window.IENEKO_RELEASE;
assert.equal(title,'いえネコ！？の冒険');
assert.equal(team,'いえネコ!? の冒険プロジェクト');
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.name,title);
assert.equal(manifest.short_name,title);
assert(line.searchParams.get('text').includes(title));
for(const file of ['index.html','my-cats.html','gallery.html','ienekomap2/index.html','ienekomap2/beta/index.html','lifestyle-data/index.html']){
  const markup=read(file);
  assert(markup.match(/<title>(.*?)<\/title>/)[1].includes(title),file);
  assert(markup.includes(team),file);
  assert(!markup.includes('家猫の冒険')&&!markup.includes('シビックテックデザイン学講座'),file);
}
for(let no=1;no<=100;no++){const page=read('cards/'+String(no).padStart(3,'0')+'/index.html');assert(page.includes('og:title'));assert(page.includes('og:image'));assert(page.includes('あなたも'+title+'へ'));assert(page.includes('の名刺 | '+title+'"'));assert(page.includes(team));assert(page.includes('ver'+version));assert(page.includes('心が動くきっかけ'));assert(page.includes('立ち寄りたくなる場所'));assert(page.includes('小さなアクション'));assert(!page.includes('見本ねこ'));assert(!page.includes('favoriteTrack'));}
const ui=read('card-ui.js');assert(!/fetch\(|MapDataClient|sendBeacon|XMLHttpRequest/.test(ui));assert(ui.includes('navigator.share({files:[file]'));assert(ui.includes("error.name==='AbortError'"));assert(!ui.includes('投稿しました'));const renderer=read('card-renderer.js');assert(!/JourneyModel|percentages|weights|look\.values|\.point\./.test(renderer));
assert(!/\bqrcode\b|qrURL/.test(renderer));assert(renderer.includes('tilePattern'));assert(renderer.includes('COLLECTION ID'));
console.log('PASS: conversation-card fields, editable preferences, single image size, participation phrases, icon labels, no QR, local collection IDs, 100 detailed static share pages, 24 official-source tracks, 4 six-song sets and pose-aware recommendations.');
