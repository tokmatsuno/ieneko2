(function(){
  'use strict';
  const core=window.CardIdentity,collection=window.CardCollection,key='ieneko2-card-profile-v1',$=s=>document.querySelector(s),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let saved={};try{saved=core.profile(JSON.parse(localStorage.getItem(key)||'{}'));}catch{saved=core.profile();}
  let current=null,card=null,revision=0,cache=null,url='',timer=null;
  const status=text=>$('#cardShareStatus').textContent=text;
  function renderCollection(){
    const rows=collection.load(localStorage);$('#collectionCount').textContent=`${rows.length} / ${collection.LIMIT}`;
    $('#collectionShelf').innerHTML=rows.length?rows.map(row=>`<article class="collection-tile"><span class="collection-monogram" aria-hidden="true">家猫</span><div><small>${esc(row.code)}</small><b>${esc(row.type)}</b><a href="${esc(row.shareURL)}">猫の詳細を見る ↗</a></div><button type="button" data-remove-collection="${esc(row.code)}" aria-label="${esc(row.type)}をこの端末のコレクションから外す">×</button></article>`).join(''):'<p>まだ家猫はいません。</p>';
    if(card){const held=collection.has(localStorage,card.collectibleCode);$('#collectCard').textContent=held?'この家猫はコレクションにいます ✓':'この家猫をコレクションにしまう ＋';}
  }
  function persist(){try{localStorage.setItem(key,JSON.stringify(saved));}catch{status('このタブでは編集できます。端末への保存はできませんでした。');}}
  function fillEditor(){
    for(const [name,id] of [['nickname','cardNickname'],['status','cardStatusInput'],['customLike','cardCustomLike'],['question','cardQuestion'],['invitation','cardInvitation'],['contribution','cardContribution'],['place','cardPlace']])$('#'+id).value=saved[name]||'';
    $('#cardLikeOptions').innerHTML=core.HOBBIES.map(name=>`<label><input type="checkbox" value="${esc(name)}" ${saved.likes.includes(name)?'checked':''}><span>${esc(name)}</span></label>`).join('');
  }
  function suggestFields(){const c=model();for(const [id,name] of [['cardInvitation','invitation'],['cardContribution','contribution'],['cardPlace','place']])$('#'+id).placeholder=c[name];}
  function model(){const track=saved.favoriteTrack&&window.DJCore?.byId(window.IENEKO_PLAYLIST,saved.favoriteTrack);return core.create({...current,saved,track});}
  function lock(){for(const id of ['shareCardImage','downloadCard','downloadInstagram','copyCardCaption','collectCard'])$('#'+id).disabled=true;for(const id of ['shareCardLine','shareCardFacebook'])$('#'+id).setAttribute('aria-disabled','true');}
  function invalidate(){revision++;cache=null;lock();$('#cardPreview').dataset.ready='pending';}
  async function prepare(){
    if(!current)return;const token=++revision;cache=null;lock();$('#cardPreview').dataset.ready='pending';$('#cardBuildStatus').textContent='名刺カードを仕上げています…';
    card=model();suggestFields();const links=core.shareLinks(card);$('#shareCardLine').href=links.line;$('#shareCardFacebook').href=links.facebook;$('#shareCaption').value=core.caption(card);
    $('#cardIdentitySummary').textContent=[card.nickname.replace(/。$/,''),'タイプ：'+card.type,'いまのステータス：'+card.status,card.likesLabel+'：'+card.likes.join('・'),'心が動くきっかけ：'+card.invitation,'力になれること：'+card.contribution,'立ち寄りたくなる場所：'+card.place,card.question].join('。');
    try{
      const art=await CatStudio.render(current.look,current.look.finalPose),result=await CardRenderer.render(card,art);if(token!==revision)return;
      cache={...result,art,card};const prior=url;url=URL.createObjectURL(result.blob);$('#cardPreview').src=url;$('#cardPreview').alt=$('#cardIdentitySummary').textContent;$('#cardPreview').dataset.ready='true';if(prior)URL.revokeObjectURL(prior);
      $('#finishedCard').style.setProperty('--card-ink',current.look.theme.ink);$('#finishedCard').style.setProperty('--card-gold',current.look.theme.gold);$('#cardBuildStatus').textContent='この画像を、そのまま保存・共有できます。';for(const id of ['shareCardImage','downloadCard','downloadInstagram','copyCardCaption','collectCard'])$('#'+id).disabled=false;for(const id of ['shareCardLine','shareCardFacebook'])$('#'+id).setAttribute('aria-disabled','false');renderCollection();
    }catch{if(token===revision){$('#cardPreview').dataset.ready='error';$('#cardBuildStatus').textContent='カード画像を仕上げられませんでした。もう一度お試しください。';}}
  }
  function update(next){current=next;prepare();}
  function fileOf(value){return new File([value.blob],'ieneko-meishi.png',{type:'image/png'});}
  function saveBlob(blob,name){const link=document.createElement('a'),objectURL=URL.createObjectURL(blob);link.href=objectURL;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(objectURL),10000);}
  function download(){if(!cache)return;saveBlob(cache.blob,'ieneko-meishi.png');status('名刺画像を保存しました。画像と紹介文を一緒に使えます。');}
  function instagram(){if(!cache)return;saveBlob(cache.blob,'ieneko-instagram.png');status('名刺画像を保存しました。Instagramで写真として選び、下の紹介文を添えて投稿できます。');}
  async function share(){
    if(!cache)return;const captured=cache,file=fileOf(captured);
    if(!navigator.share||!navigator.canShare?.({files:[file]})){download();status('この環境では画像の直接共有に対応していないため、画像を保存しました。LINEやSNSでこの画像を選んでください。');return;}
    try{await navigator.share({files:[file],title:captured.card.type+' / 家猫の名刺',text:core.caption(captured.card)});status('共有メニューを閉じました。送信や投稿の結果は、共有先のアプリで確認してください。');}
    catch(error){status(error.name==='AbortError'?'共有をキャンセルしました。カードはそのまま残っています。':'共有メニューを開けませんでした。「画像を保存」から共有できます。');}
  }
  async function copy(){const text=$('#shareCaption').value;try{await navigator.clipboard.writeText(text);status('紹介文をコピーしました。画像と一緒に貼り付けられます。');}catch{$('#shareCaption').focus();$('#shareCaption').select();status('下の紹介文を選択しました。コピーしてお使いください。');}}
  function collect(){if(!card)return;try{collection.save(localStorage,card);renderCollection();status(card.collectibleCode+' を、この端末のコレクションにしまいました。');}catch{status('この端末ではコレクションを保存できませんでした。画像の保存は利用できます。');}}
  function edit(){saved=core.profile({...saved,nickname:$('#cardNickname').value,status:$('#cardStatusInput').value,customLike:$('#cardCustomLike').value,question:$('#cardQuestion').value,invitation:$('#cardInvitation').value,contribution:$('#cardContribution').value,place:$('#cardPlace').value,likes:[...document.querySelectorAll('#cardLikeOptions input:checked')].map(i=>i.value)});persist();invalidate();clearTimeout(timer);timer=setTimeout(()=>{prepare();document.dispatchEvent(new CustomEvent('ieneko:card-profile',{detail:{likes:[saved.customLike,...saved.likes].filter(Boolean)}}));},180);}
  function init(){
    fillEditor();renderCollection();$('#cardEditor').addEventListener('input',edit);$('#cardLikeOptions').addEventListener('change',e=>{if($('#cardLikeOptions').querySelectorAll('input:checked').length>3){e.target.checked=false;status('好みは3つまで選べます。');}edit();});
    $('#cardProfileReset').addEventListener('click',()=>{saved=core.profile();persist();fillEditor();invalidate();prepare();document.dispatchEvent(new CustomEvent('ieneko:card-profile',{detail:{likes:[]}}));});
    $('#downloadCard').addEventListener('click',download);$('#downloadInstagram').addEventListener('click',instagram);$('#shareCardImage').addEventListener('click',share);$('#copyCardCaption').addEventListener('click',copy);$('#retryCard').addEventListener('click',prepare);$('#collectCard').addEventListener('click',collect);$('#collectionShelf').addEventListener('click',event=>{const code=event.target?.dataset?.removeCollection;if(code){collection.remove(localStorage,code);renderCollection();status('この端末のコレクションから外しました。');}});
    for(const [selector,text] of [['#shareCardLine','LINEの共有画面を開きます。名刺画像を送りたい場合は「画像を共有」からLINEを選んでください。'],['#shareCardFacebook','Facebookでは猫タイプの紹介リンクを共有します。編集した名刺画像は「画像を保存」から投稿に添えられます。']])$(selector).addEventListener('click',e=>{if(!cache){e.preventDefault();status('最新のカードを仕上げています。少し待ってから共有できます。');}else status(text);});
    document.addEventListener('ieneko:favorite-track',e=>{saved.favoriteTrack=core.clean(e.detail.id,40);persist();prepare();status(saved.favoriteTrack?'選んだ一曲を、カードの会話のきっかけに添えました。':'カードに添えていた曲を外しました。');});
  }
  window.CardUI={update,profile:()=>core.profile(saved),getCard:()=>card};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();

(function () {
  'use strict';
  const open = document.querySelector('#openCollection');
  const dialog = document.querySelector('#savedCats');
  const list = document.querySelector('#savedCatList');
  open.addEventListener('click', () => {
    list.replaceChildren();
    let rows;
    try {
      rows = window.CardCollection.load(window.localStorage);
    } catch {
      list.textContent = 'このブラウザでは保存内容を読み込めません。';
      dialog.showModal();
      return;
    }
    if (!rows.length) {
      list.textContent = 'まだ家猫はいません。診断結果で「この家猫をコレクションにしまう」を押すと、次からここで会えます。';
    }
    for (const row of rows) {
      const tile = document.createElement('article');
      tile.className = 'collection-tile';
      const mark = document.createElement('span');
      mark.className = 'collection-monogram';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = '家猫';
      const info = document.createElement('div');
      const code = document.createElement('small');
      code.textContent = row.code;
      const title = document.createElement('b');
      title.textContent = row.type;
      info.append(code, title);
      if (Number.isInteger(row.catNo) && row.catNo >= 1 && row.catNo <= 100) {
        const link = document.createElement('a');
        link.href = './cards/' + String(row.catNo).padStart(3, '0') + '/';
        link.textContent = '猫の詳細を見る ↗';
        link.setAttribute('aria-label', row.type + 'の詳細を見る');
        info.append(link);
      }
      tile.append(mark, info);
      list.append(tile);
    }
    dialog.showModal();
    dialog.scrollTop = 0;
  });
})();
