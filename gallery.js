(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const size=12;
  let rows=[],page=0;
  function card(cat){
    const tile=$('tile').content.firstElementChild.cloneNode(true);
    const find=s=>tile.querySelector(s);
    const no=String(cat.reference_cat_no).padStart(3,'0');
    const look=CatStudio.derive(cat.weights.map(w=>w?JourneyModel.normalize(w):{choice:-1}),window.IENEKO_QUESTS,{x:cat.x,y:cat.y});
    const img=find('img');
    img.alt=CatStudio.valuesText(look);
    img.src=CatStudio.sourceFor(look.finalPose);
    CatStudio.render(look,look.finalPose,440).then(src=>{
      if(img.isConnected)img.src=src;
    }).catch(()=>{img.alt='タイプのイメージ画像';});
    find('.art span').textContent='No. '+no;
    find('h2').textContent=cat.reference_cat_name;
    find('p').textContent=cat.supports.length?'選んだ入口　'+cat.supports.map(n=>['またたび','ちゅーる','キャットタワー'][n]).join('・'):'入口の選択なし';
    find('small').textContent='公開番号　'+cat.public_id;
    const answers=cat.weights.map((w,i)=>'問'+(i+1)+'　'+(w?w.map(n=>+(100*n).toFixed(1)+'%').join(' / '):'保留'));
    find('details div').textContent=['設計座標　X '+cat.x.toFixed(2)+'　Y '+cat.y.toFixed(2),'回答配分（A / B / C）',...answers].join('\n');
    find('a').href='cards/'+no+'/';
    return tile;
  }
  function paint(){
    const q=$('query').value.trim().toLowerCase();
    const matches=rows.filter(c=>!q||c.reference_cat_name.toLowerCase().includes(q)||c.public_id.toLowerCase().includes(q));
    const pages=Math.ceil(matches.length/size);
    page=Math.max(0,Math.min(pages-1,page));
    const start=page*size;
    const visible=matches.slice(start,start+size);
    $('grid').replaceChildren(...visible.map(card));
    $('pager').hidden=pages<=1;
    $('prev').disabled=page===0;
    $('next').disabled=page>=pages-1;
    $('page').textContent=(page+1)+' / '+pages;
    $('notice').textContent=!rows.length?'まだ公開された家猫はいません。':!matches.length?'該当する家猫がいません。':matches.length+'匹中 '+(start+1)+'〜'+(start+visible.length)+'匹を表示';
  }
  async function refresh(){
    $('refresh').disabled=$('query').disabled=true;
    $('pager').hidden=true;
    $('grid').replaceChildren();
    $('total').textContent='…';
    $('notice').textContent='公開データを読み込んでいます。';
    try{
      const res=await MapDataClient.get({mode:'cats'});
      if(res.schema!==PublicCatData.SCHEMA||res.data_kind!=='responses')throw Error('unexpected dataset');
      rows=PublicCatData.validate(res.cats).reverse();
      page=0;
      paint();
      $('total').textContent=rows.length;
      $('query').disabled=false;
    }catch{
      $('total').textContent='?';
      $('notice').textContent='公開データを読み込めませんでした。「更新する」で再度お試しください。';
    }finally{$('refresh').disabled=false;}
  }
  $('refresh').onclick=refresh;
  $('query').oninput=()=>{page=0;paint();};
  function turn(n){page+=n;paint();$('notice').scrollIntoView({block:'start'});}
  $('prev').onclick=()=>turn(-1);
  $('next').onclick=()=>turn(1);
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh();});
  refresh();
})();
