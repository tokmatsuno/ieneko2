(function(){
  'use strict';
  const $=id=>document.getElementById(id);
  const dialog=$('viewer'),preview=$('preview');
  let selected=null,url='';
  function art(row,size){
    const pose=Object.hasOwn(CatStudio.sources,row.pose)?row.pose:'hello';
    return row.snapshot?CatStudio.render(row.snapshot.look,pose,size):Promise.resolve(CatStudio.sourceFor(pose));
  }
  function render(){
    $('grid').replaceChildren();
    let rows;
    try{rows=CardCollection.load(localStorage);}
    catch{$('notice').textContent='このブラウザでは保存内容を読み込めません。';return;}
    $('count').textContent=rows.length;
    $('notice').textContent=rows.length?'保存した順に、新しい猫から表示しています。':'まだ保存した猫はいません。';
    for(const row of rows){
      const tile=$('item').content.firstElementChild.cloneNode(true);
      const find=s=>tile.querySelector(s);
      const date=new Date(row.savedAt);
      find('small').textContent=Number.isFinite(+date)?date.toLocaleDateString('ja-JP')+' 保存':'';
      find('b').textContent=row.type;
      find('.art span').textContent='No. '+row.code.slice(7,10);
      find('em').textContent=row.snapshot?'名刺を見る ›':'旧版の猫を見る ›';
      const img=find('img');
      img.alt=row.type;
      art(row,400).then(src=>img.src=src).catch(()=>{img.alt='画像を表示できませんでした';});
      find('button').onclick=()=>show(row);
      $('grid').append(tile);
    }
  }
  async function show(row){
    selected=row;
    $('name').textContent=row.type;
    $('type').href='cards/'+row.code.slice(7,10)+'/';
    $('message').textContent='読み込んでいます…';
    preview.hidden=true;
    $('download').hidden=true;
    dialog.showModal();
    try{
      const src=await art(row,0);
      if(selected!==row)return;
      let result=src;
      if(row.snapshot){
        const image=await CardRenderer.render(row.snapshot.card,src);
        if(selected!==row)return;
        result=url=URL.createObjectURL(image.blob);
        $('download').href=url;
        $('download').download=row.code+'.png';
        $('download').hidden=false;
      }
      preview.alt=row.type;
      preview.src=result;
      preview.hidden=false;
      $('message').textContent=row.snapshot?'':'旧版ではタイプとポーズだけが保存されているため、毛色は見本です。';
    }catch{if(selected===row)$('message').textContent='画像を表示できませんでした。';}
  }
  dialog.onclose=()=>{
    selected=null;
    if(url)URL.revokeObjectURL(url);
    url='';
    preview.removeAttribute('src');
    $('download').removeAttribute('href');
  };
  $('remove').onclick=()=>{
    if(!selected||!confirm('「'+selected.type+'」を自分の家猫から外しますか？ 保存した名刺は元に戻せません。'))return;
    try{CardCollection.remove(localStorage,selected.code);dialog.close();render();}
    catch{$('message').textContent='保存を解除できませんでした。';}
  };
  window.addEventListener('pageshow',render);
  window.addEventListener('storage',event=>{if(!event.key||event.key===CardCollection.KEY)render();});
})();
