'use strict';
// The directory remains public. Only personal visibility is stored in this browser.
function personalTrash(esc,onChange){
 const prefix='Q:trash:v1:', records=new Map(), byRecord=new WeakMap(), groups=new Map();
 let state=new Map(),legacyDeleted=new Set();
 const modal=document.querySelector('#trashWindow'),list=document.querySelector('#trashList');
 const erase=document.querySelector('#eraseWindow'),notice=document.querySelector('#trashNotice');
 let volatile=false,undoKey='',timer,pending=[];
 const icon='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M9 6V3.5h6V6M6 6l1 14h10l1-14M10 10v6M14 10v6"/></svg>';
 // Every view points to one owner. Preserve the old keys for read-through
 // migration: browsing a page never writes or purges a visitor's history.
 function register(record,key,title,kind,tags,owner=record){
  const root=owner===record?key:byRecord.get(owner).root;
  const entry={key,title,kind,tags,root};
  records.set(key,entry);byRecord.set(record,entry);
  if(!groups.has(root))groups.set(root,[]);
  groups.get(root).push(entry);
 }
 function sync(silent=false){
  if(volatile)return;
  const next=new Map(),deleted=new Set();
  try{
   for(const {key,root} of records.values()){
    const v=localStorage.getItem(prefix+key);
    // Old permanent deletions of a single row must never erase an entire organisation.
    if(v==='deleted'){
     if(key===root)next.set(root,v);else deleted.add(key);
    }else if(Number(v)>Number(next.get(root)||0))next.set(root,v);
   }
  }catch{volatile=true;return}
  const changed=state.size!==next.size||[...next].some(([k,v])=>state.get(k)!==v)
   ||deleted.size!==legacyDeleted.size||[...deleted].some(k=>!legacyDeleted.has(k));
  state=next;legacyDeleted=deleted;
  if(changed&&!silent){dismiss();onChange();draw()}
 }
 function visible(record){
  const entry=byRecord.get(record);
  return !!entry&&!state.has(entry.root)&&!legacyDeleted.has(entry.key);
 }
 function button(record){
  const {root}=byRecord.get(record);
  const title=records.get(root).title+(groups.get(root).length>1?' の全項目をTrashに移す':' をTrashに移す');
  return '<button type="button" class="bin" data-trash="'+esc(root)+'" title="'+esc(title)+'" aria-label="'+esc(title)+'">'+icon+'</button>';
 }
 function breakdown(key){
  const rows=groups.get(key).filter(row=>row.key!==key&&!legacyDeleted.has(row.key));
  if(!rows.length)return '';
  const counts=[['Access','募集・窓口'],['Funding','支援'],['Timeline','日程']].map(([kind,label])=>{
   const n=rows.filter(r=>r.kind===kind).length;
   return n?label+' '+n:'';
  }).filter(Boolean);
  return '<details class="trashDetails"><summary>'+counts.join('　')+'</summary>'+
   rows.map(r=>'<div>'+esc(r.title)+'</div>').join('')+'</details>';
 }
 function entries(){
  return [...state].filter(([k,v])=>v!=='deleted'&&records.has(k)).sort((a,b)=>Number(b[1])-Number(a[1])).map(([k])=>records.get(k));
 }
 function tag(){return '<button class="tag trashTag" data-trash-open aria-haspopup="dialog">Trash <span data-trash-count>'+entries().length+'</span></button>'}
 function draw(){
  const rows=entries();
  document.querySelectorAll('[data-trash-count]').forEach(el=>el.textContent=rows.length);
  if(!modal.open)return;
  document.querySelector('#trashInfo').textContent=(volatile?'ブラウザの保存機能が使えないため、このタブを開いている間だけ有効です。':'同じ団体の募集・支援・日程を全タブでまとめています。')+'復元すると元のタグと一覧に戻ります。削除するとTrashからも消え、ここでは復元できません。';
  list.innerHTML=rows.map(({key,title,kind,tags})=>
   '<article class="trashRow"><div><div class="micro">'+esc(kind)+'</div><h4>'+esc(title)+'</h4>'+breakdown(key)+'<div class="oldTags">'+tags.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div></div>'+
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
    // Only restore or erase clears earlier moves, including duplicate rows from v1.
    if(!value||value==='deleted'){
     for(const row of groups.get(key)){
      if(row.key===key&&value==='deleted')continue;
      if(Number(localStorage.getItem(prefix+row.key))>0)localStorage.removeItem(prefix+row.key);
     }
    }
   }catch{volatile=true}
  }
  onChange();draw();
  if(modal.open){
   if(!modal.contains(document.activeElement))modal.querySelector('[data-trash-close]').focus({preventScroll:true});
  }else if(value&&value!=='deleted'){
   undoKey=keys[0];
   notice.querySelector('span').textContent=records.get(undoKey).title+(groups.get(undoKey).length>1?' の全項目をTrashに移しました':' をTrashに移しました')+(volatile?'（このタブのみ）':'');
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
  if(e.key===null||e.key.startsWith(prefix))sync();
 });
 addEventListener('pageshow',()=>sync());
 addEventListener('focus',()=>sync());
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
 return {register,ready:()=>sync(true),visible,button,tag,draw,open};
}
