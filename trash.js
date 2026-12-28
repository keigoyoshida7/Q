'use strict';
// The directory remains public. Only per-record visibility is stored in this browser.
function personalTrash(esc,onChange){
 const prefix='Q:trash:v1:', records=new Map(), byRecord=new WeakMap(), state=new Map();
 const modal=document.querySelector('#trashWindow'),list=document.querySelector('#trashList');
 const erase=document.querySelector('#eraseWindow'),notice=document.querySelector('#trashNotice');
 let volatile=false,undoKey='',timer,pending=[];
 const icon='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M9 6V3.5h6V6M6 6l1 14h10l1-14M10 10v6M14 10v6"/></svg>';
 function read(key){
  try{
   const value=localStorage.getItem(prefix+key);
   if(value==='deleted'||Number(value)>0)state.set(key,value);
   else state.delete(key);
  }catch{volatile=true}
 }
 function register(record,key,title,kind,tags){
  records.set(key,{key,title,kind,tags});
  byRecord.set(record,key);read(key);
 }
 function visible(record){return !!record&&!state.has(byRecord.get(record))}
 function button(record){
  const key=byRecord.get(record),title=records.get(key).title+' をTrashに移す';
  return '<button type="button" class="bin" data-trash="'+esc(key)+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+icon+'</button>';
 }
 function entries(){
  return [...state].filter(([k,v])=>v!=='deleted'&&records.has(k)).sort((a,b)=>Number(b[1])-Number(a[1])).map(([k])=>records.get(k));
 }
 function tag(){return '<button class="tag trashTag" data-trash-open aria-haspopup="dialog">Trash <span data-trash-count>'+entries().length+'</span></button>'}
 function draw(){
  const rows=entries();
  document.querySelectorAll('[data-trash-count]').forEach(el=>el.textContent=rows.length);
  if(!modal.open)return;
  document.querySelector('#trashInfo').textContent=(volatile?'ブラウザの保存機能が使えないため、このタブを開いている間だけ有効です。':'このブラウザで整理した項目です。')+'復元すると元のタグと一覧に戻ります。削除するとTrashからも消え、ここでは復元できません。';
  list.innerHTML=rows.map(({key,title,kind,tags})=>
   '<article class="trashRow"><div><div class="micro">'+esc(kind)+'</div><h4>'+esc(title)+'</h4><div class="oldTags">'+tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div></div>'+
   '<div class="trashActions"><button data-restore="'+esc(key)+'" title="元のタグに復元">元のタグに復元</button><button class="erase" data-erase="'+esc(key)+'">削除</button></div></article>'
  ).join('')+(rows.length>1?'<button class="erase" data-empty-trash>Trashを空にする</button>':'')||'<p class="trashEmpty">Trashは空です</p>';
 }
 function dismiss(){clearTimeout(timer);notice.hidden=true;undoKey=''}
 function change(keys,value){
  dismiss();
  for(const key of keys){
   if(!records.has(key))continue;
   if(value)state.set(key,value);else state.delete(key);
   try{
    if(value)localStorage.setItem(prefix+key,value);
    else localStorage.removeItem(prefix+key);
   }catch{volatile=true}
  }
  onChange();draw();
  if(modal.open){
   if(!modal.contains(document.activeElement))modal.querySelector('[data-trash-close]').focus({preventScroll:true});
  }else if(value&&value!=='deleted'){
   undoKey=keys[0];
   notice.querySelector('span').textContent=records.get(undoKey).title+' をTrashに移しました'+(volatile?'（このタブのみ）':'');
   notice.hidden=false;timer=setTimeout(dismiss,6500);
  }
 }
 function open(){
  dismiss();if(!modal.open)modal.showModal();draw();modal.scrollTop=0;
 }
 function confirmErase(keys){
  pending=keys;
  document.querySelector('#eraseName').textContent=keys.length===1?records.get(keys[0]).title:keys.length+' 件すべて';
  erase.returnValue='cancel';erase.showModal();
 }
 erase.addEventListener('close',()=>{
  if(erase.returnValue==='erase'){
   const keys=pending.filter(k=>state.has(k)&&state.get(k)!=='deleted');
   if(keys.length)change(keys,'deleted');
  }
  pending=[];
 });
 document.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  const d=btn.dataset;
  if(d.trash&&records.has(d.trash))change([d.trash],String(Date.now()));
  else if('trashOpen' in d)open();
  else if('trashClose' in d)modal.close();
  else if(d.restore)change([d.restore],null);
  else if('undo' in d&&undoKey)change([undoKey],null);
  else if(d.erase)confirmErase([d.erase]);
  else if('emptyTrash' in d)confirmErase(entries().map(r=>r.key));
 });
 modal.addEventListener('click',e=>{
  if(e.target!==modal)return;
  const r=modal.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
 });
 addEventListener('storage',e=>{
  if(e.key===null){for(const key of records.keys())read(key)}
  else if(e.key.startsWith(prefix)&&records.has(e.key.slice(prefix.length)))read(e.key.slice(prefix.length));
  else return;
  dismiss();onChange();draw();
 });
 return {register,visible,button,tag,draw,open};
}
