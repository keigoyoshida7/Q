'use strict';
(() => {
const $ = s=>document.querySelector(s), $$ = s=>[...document.querySelectorAll(s)];
const esc = x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = x=>x.normalize('NFKC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ø/g,'o');
const unique = xs=>[...new Set(xs)];
const az=(a,b)=>a.localeCompare(b,'en',{sensitivity:'base'});
const categories={Agency:'Agencies',Label:'Labels',Event:'Festivals & Events',Conference:'Conferences',Venue:'Venues',Studio:'Studios',Hub:'Hubs & Radio',Artist:'Artists',Curator:'Curators',Lab:'Labs & Schools',Researcher:'Researchers',Fund:'Funds'};
const titles={map:'Map',index:'Index',people:'People',funding:'Funding',calls:'Calls',access:'Access',timeline:'Timeline'};
const ptype={Deadline:'締切',Opens:'受付開始',Event:'開催',News:'公式予定',Residency:'滞在制作',Review:'確認の目安'};
const captions={unfixed:'期日未定',enquire:'研究相談',rolling:'随時・要確認',cancelled:'公募中止',any:'通年受付',watch:'次回確認',form:'投稿フォーム',policy:'提出要項',closed:'募集終了',archive:'資料・記録',book:'出演依頼',info:'案内・相談'};
const deadlines={
 qcolmus:['2027-03-19','2027-04-25','','Europe/Paris','候補者の期限 · 締切時刻は未記載'],
 qed3c:['2027-05-01','2027-05-30','','Europe/Paris','ADUM · 締切時刻は未記載'],
 ...{"qaes":["2026-11-04","2027-01-06","2027-01-06T23:59:59+01:00","Europe/Berlin","23:59 CET（日本 1/7 7:59）"],"qcms":["","2027-01-06","2027-01-06T23:59:59Z","Europe/London","23:59 GMT（日本 1/7 8:59）"],"qpear":["","2027-01-27","2027-01-27T16:00:00Z","Europe/London","16:00 GMT（日本 1/28 1:00）"],"qnmh":["","2027-02-01","2027-02-01T23:59:59+01:00","Europe/Oslo","23:59 CET（日本 2/2 7:59）"],"qadapt":["","2027-02-08","","Europe/London"],"qjam":["","2027-01-07","2027-01-07T23:59:59+09:00","Asia/Tokyo","23:59 JST"],"qjunt":["2026-12-02","2027-01-08","","Asia/Tokyo","必着・早期終了あり"],"qjpsych":["2026-11-30","2027-01-08","","Asia/Tokyo","必着・早期終了あり"],"qusp":["2026-12-18","2027-01-05","2027-01-05T23:59:59Z","America/Sao_Paulo","23:59 UTC（日本 1/6 8:59）・EURAXESS掲載時刻"],"qmetra":["","2027-01-11","","Europe/Vienna"],"qucph":["","2027-01-17","2027-01-17T23:59:59+01:00","Europe/Copenhagen","23:59 CET（日本 1/18 7:59）・転載情報"],"qmpd":["","2027-01-20","2027-01-20T23:59:59+01:00","Europe/Berlin","23:59 CET（日本 1/21 7:59）・EURAXESS掲載時刻"],"qaist":["2026-12-14","2027-03-31","","Asia/Tokyo","必着・決定次第終了"],"qhisai":["2026-12-02","2026-12-28","","Asia/Tokyo","必着・時刻未記載"],"qkog":["2026-12-06","2027-01-06","2027-01-06T18:00:00+09:00","Asia/Tokyo","18:00 JST"],"qlig":["2026-11-15","2027-01-10","","Europe/Berlin","原文 midnight CET・時刻の解釈に注意"],"qaiav":["2026-12-01","2027-01-17","2027-01-17T23:59:59+09:00","Asia/Tokyo","23:59 JST"],"qhet":["","2027-01-31","","Europe/Amsterdam","23:59・タイムゾーン記載なし"],"qmiy":["2027-01-06","2027-02-20","2027-02-20T17:00:00+09:00","Asia/Tokyo","17:00 JST"],"qkake":["","2027-01-06","2027-01-06T12:00:00+09:00","Asia/Tokyo","正午 JST"],"qact":["2027-01-07","2027-02-10","2027-02-10T18:00:00+09:00","Asia/Tokyo","18:00 JST","2027-01-07T10:00:00+09:00"],"qflem":["","2027-04-02","","America/New_York"]},...{"eva":["","2027-01-11","","Europe/London"],"evaw":["","2027-02-22","","Europe/London"],"pcahe":["","2027-01-15",""],"pcah":["","2027-03-26",""],"sys":["2026-11-16","2027-02-07","","Europe/Helsinki"],"aims":["","2027-03-12","","Europe/Oslo"],"nime":["2026-12-21","2027-01-24","2027-01-24T23:59:59-12:00"],"nimefull":["2026-12-21","2027-01-31","2027-01-31T23:59:59-12:00"],"exp":["","2027-04-05","2027-04-05T23:59:59-12:00"],"expfull":["","2027-04-20","2027-04-20T23:59:59-12:00"],"dem":["2027-01-15","2027-04-15","2027-04-15T23:59:59-12:00","Etc/GMT+12"]},av:['2026-11-14','2027-01-10',''],son:['2026-12-10','2027-01-17','2027-01-17T23:59:59+01:00'],ven:['2026-12-15','2027-01-17',''],mut:['2026-11-17','2027-01-24','2027-01-24T23:59:59-05:00'],ars:['2027-01-07','2027-03-03','2027-03-03T17:00:00+01:00']};
const formats=unique(['Open Call','Conference','PhD','Research','Postdoc','Residency','Grant',...ACCESS.map(r=>r[0])]);
const catalog=NODES.map(([id,name,types,place,tags,body,note,refs],i)=>({
 id,name,types:types.split('+'),place,loc:place.split(' / '),tags:tags.split(','),body,note,refs:refs.split(' '),i,
 access:ACCESS.filter(r=>r[1]===id),dates:DATES.filter(r=>r[2]===id),links:[],primary:i<27
}));
const idx=Object.fromEntries(catalog.map(n=>[n.id,n]));
const graph=EDGES.map(([pair,label,ref])=>{
 const [a,b]=pair.split(' ').map(id=>idx[id]), suggested=ref==='~';
 return {a,b,suggested,label,ref};
});
const aliases={
 ccbt:'Civic Creative Base Tokyo Art Incubation アートインキュベーション アーティストフェロー アーティスト フェロー Artist Fellow Fellowship CCBT 原宿',
 shikata:'Yukiko Shikata',ccKato:'Akihiro Kato',ccKomiya:'Lisa Marina Komiya',cc05:'Eri Makihara Natsumi Wada 牧原依里 和田夏実',ccYang:'Ikumi Yang',
 stms:'Sciences et Technologies de la Musique et du Son イルカム フランス国立音響音楽研究所 博士課程 博士後期課程 Sorbonne University',
 colmus:'ソルボンヌ大学 Collegium Musicae I&I イルカム 博士課程',ed3c:'ソルボンヌ大学 ED158 脳 認知 行動 イルカム 博士課程',
 edite:'ソルボンヌ大学 ED130 イルカム 博士課程',mari:'MariTomita Mari Tomita mari_tomita マリ トミタ DJ Producer',rinko:'RinkoOka Oka Rinko 岡倫子 岡 倫子 NeuroMusicLab Neuro Music Lab Keio University vocal aesthetics empirical aesthetics cognitive neuroscience of aesthetics phonaesthetics',nime:'学会 New Interfaces for Musical Expression',icm:'ICMPC ESCOM',sys:'SysMus 2027',dem:'Dementia Lab',ky:'吉田慧悟',abe:'阿部一直',dm:'真鍋大度',we:'WeSA Seoul 韓国 ソウル',ven:'Venice Biennale ヴェネツィア',mus:'Venice Biennale',lb:'LB Agency',sim:'Simple Productions',ike:'池田亮司',nobu:'ノブ',jp:'ムテック',mu:'ムテック',plus:'ソナー',son:'ソナー',cod:'codexrec',fold:'fold.ldn',outer:'outer_agency',180:'180.studios',ir:'イカーム パリ',ars:'アルスエレクトロニカ',prix:'アルスエレクトロニカ'};
const placeJP={Frankfurt:'フランクフルト',Cambridge:'ケンブリッジ',Yokohama:'横浜',Vienna:'ウィーン',Copenhagen:'コペンハーゲン',Wako:'和光',Tsu:'津市',Miyako:'宮古',Mine:'美祢',Helsinki:'ヘルシンキ',Oslo:'オスロ',Leipzig:'ライプツィヒ',London:'ロンドン',Berlin:'ベルリン',Tokyo:'東京',Paris:'パリ',Amsterdam:'アムステルダム',Barcelona:'バルセロナ',Montréal:'モントリオール',Linz:'リンツ',Venice:'ベネチア',Seoul:'ソウル'};
const trash=personalTrash(esc,refreshVisibility),alive=trash.visible,bin=trash.button;
let items,edges,names;
catalog.forEach(n=>{
 if(n.access.some(a=>['Open Call','Conference'].includes(a[0])))n.tags.push('Open Call');
 if(n.access.some(a=>a[0]==='Album / EP')&&!n.tags.includes('Album'))n.tags.push('Album');
 if(n.access.some(a=>a[0]==='Demo')&&!n.tags.includes('Demo'))n.tags.push('Demo');
 n.funds=FUNDS.filter(f=>f[0].split(' ').includes(n.id));
 if(n.funds.some(f=>f[1]==='作家・研究者向け')&&!n.tags.includes('Funding'))n.tags.push('Funding');
 n.tags=unique(n.tags);
 trash.register(n,'node:'+n.id,n.name,n.types.join(' / '),n.tags);
});
for(const e of graph){
 const pair=[e.a.id,e.b.id].sort().join(':');
 trash.register(e,'edge:'+pair,e.a.name+' — '+e.b.name,'Connection',[e.suggested?'Suggested':'Documented',e.label]);
}
// A shared credit belongs to its lead programme, never to every partner.
// External funding references have no single host and remain independent.
const leadFund={'ars prix':'prix','ars emap':'emap','180 vf ike':'vf','uva 180':'180'};
function fundOwner(f){
 if(f[1]==='外部制度')return f;
 return idx[leadFund[f[0]]||f[0].split(' ')[0]];
}
for(const r of ACCESS)trash.register(r,'route:'+r.slice(0,4).join('|'),r[2],'Access',[],idx[r[1]]);
for(const f of FUNDS)trash.register(f,'fund:'+f.slice(0,4).join('|'),f[3]+' · '+f[2],'Funding',[f[1],...f[0].split(' ').map(k=>idx[k].name)],fundOwner(f));
for(const d of DATES)trash.register(d,'date:'+[d[0],d[2],d[3],d[4]].join('|'),d[0]+' · '+d[4],'Timeline',[],idx[d[2]]);
trash.ready();
// Rebuild every derived list from the same visible records, leaving the original tags intact.
function rebuild(){
 items=catalog.filter(alive);
 names=items.slice().sort((a,b)=>az(a.name,b.name));
 edges=graph.filter(e=>alive(e)&&alive(e.a)&&alive(e.b));
 for(const n of catalog){
  n.links=[];
  n.access=ACCESS.filter(r=>r[1]===n.id&&alive(r));
  n.dates=DATES.filter(d=>d[2]===n.id&&alive(d));
  n.funds=FUNDS.filter(f=>f[0].split(' ').includes(n.id)&&alive(f));
 }
 for(const {a,b,label,suggested,ref} of edges){
  a.links.push({from:a,node:b,label,ref,suggested});
  b.links.push({from:b,node:a,label,ref,suggested});
 }
 for(const n of items){
  n.degree=n.links.filter(e=>!e.suggested).length;
  n.search=norm([n.name,...n.loc.flatMap(c=>PLACES[c]?.slice(2,4)||[]),...((VENUES[n.id]||[]).slice(0,2)),n.types.includes('Conference')?'学会 論文 研究':'',...n.funds.flatMap(f=>f.slice(1,6)),n.place,aliases[n.id],...n.loc.map(p=>placeJP[p]),...n.types,...n.tags,n.body,n.note,...n.access.flat(),...n.links.map(e=>e.label),...n.dates.map(d=>d[4])].join(' '));
 }
}
function refreshVisibility(){
 const scroll=panel.scrollTop;
 hits.hidden=true;
 rebuild();
 if((s.peer&&!between(idx[s.id],idx[s.peer]))||(s.offer&&!idx[s.id]?.access.some(r=>offerKey(r)===s.offer)))s.id=s.peer=s.offer='';
 render(true,true);
 if(!panel.hidden)panel.scrollTop=scroll;
}
rebuild();
const tags=unique(['Open Call','Conference','AV','Funding','PhD','Postdoc','Residency','Grant','Fellowship','CCBT','IRCAM PhD','EEG','Neuroaesthetics','Album','Demo','Mix','Booking','Techno','Installation','Sound Art','Radio','Spatial','Research',...catalog.flatMap(n=>n.tags)]);
const cities=unique(catalog.flatMap(n=>n.loc)).sort(az);
const zero=()=>({cats:[],tags:[],and:false,q:'',city:''});
let s={...zero(),track:'',phase:'',csort:'date',from:'ky',to:'',fund:'',fsort:'kind',view:'map',id:'',format:'Open Call',year:'All',kind:'All',sort:'name',rsort:'route',go:'',doc:true,sug:true,only:false};
const layout=$('#layout'),page=$('#page'),panel=$('#details'),rail=$('#filters'),search=$('#search'),hits=$('#hits');
const chart=new Network($('#sky'),catalog,graph,choose,openPair);
const globe=new Globe($('#world'),showArea,showArc,()=>choose(''));
const pick=(values,selected)=>values.map(v=>'<option '+(v===selected?'selected':'')+'>'+esc(v)+'</option>').join('');
const tag=(t,sel=false)=>'<button class="tag" data-tag="'+esc(t)+'" aria-pressed="'+sel+'">'+esc(t)+'</button>';
const ext=(k,label='')=>'<a class="ext" target="_blank" rel="noopener noreferrer" href="'+esc(SOURCES[k][1])+'">'+esc(label||SOURCES[k][0])+'<span>↗</span></a>';
const link=(n,label='')=>'<button data-id="'+n.id+'">'+esc(label||n.name)+'</button>';
const empty='<div class="nothing">該当する項目がありません。<button data-reset>絞り込みを解除 ↺</button></div>';
const header=(title,count,right='')=>'<div class="head"><h2>'+title+'<span class="count">'+count+'</span></h2>'+right+'</div>';
function read(){
 const [key,qs]=location.hash.slice(1).split('?'),[view,id]=key.split('/'),p=new URLSearchParams(qs);
 const accept=(k,list,def)=>list.includes(p.get(k))?p.get(k):def;
 const multi=(k,pool)=>unique((p.get(k)||'').split(',').filter(v=>pool.includes(v)));
 const path=(p.get('arc')||'').split('|');
 s={...s,offer:p.get("offer")||"",mode:accept('mode',['globe','network'],'globe'),pin:accept('pin',Object.keys(PLACES),''),arc:path.length===2&&path.every(k=>Object.hasOwn(PLACES,k))?path.sort().join('|'):'',peer:accept('link',Object.keys(idx),''),from:accept('from',Object.keys(idx),'ky'),to:accept('to',Object.keys(idx),''),fund:accept('fund',fundTypes,''),fsort:accept('fsort',['name','entry'],'kind'),view:Object.hasOwn(titles,view)?view:'map',id:Object.hasOwn(idx,id)?id:'',q:p.get('q')||'',tags:multi('tags',tags),cats:multi('category',Object.keys(categories)),and:p.get('match')==='all',city:accept('city',cities,''),
 track:accept('track',Object.keys(tracks),''),phase:accept('phase',Object.keys(phases),''),csort:accept('sort',['date','name'],'date'),format:accept('format',formats,formats[0]),year:accept('year',['2026','2027','2028'],'All'),kind:accept('kind',Object.keys(ptype),'All'),sort:accept('sort',['city','links','name','type'],'name'),rsort:accept('order',['name','route','deadline'],'route'),go:p.get('scope')==='active'?'active':'',doc:p.get('doc')!=='0',sug:p.get('sug')!=='0',only:p.get('only')==='1'};
}
function address(){
 let p=new URLSearchParams();
 const put=(k,v)=>{if(v)p.set(k,v)};
 put('category',s.cats.join(','));put('tags',s.tags.join(','));put('match',s.and?'all':'');put('city',s.city);put('q',s.q);
 if(s.view==='people'){put('from',s.from);put('to',s.to)}
 if(s.view==='funding'){put('fund',s.fund);put('fsort',s.fsort==='kind'?'':s.fsort)}
 if(s.view==='calls'){if(s.id)put('offer',s.offer);put('track',s.track);put('phase',s.phase);put('sort',s.csort==='date'?'':s.csort)}
 if(s.view==='access'){put('format',s.format);put('order',s.rsort==='route'?'':s.rsort);put('scope',s.go)}
 if(s.id&&s.peer)put('link',s.peer);
 if(s.view==='timeline'){put('year',s.year!=='All'?s.year:'');put('kind',s.kind!=='All'?s.kind:'')}
 if(s.view==='index')put('sort',s.sort!=='name'?s.sort:'');
 if(s.view==='map'){put('mode',s.mode==='network'?'network':'');put('pin',s.pin);put('arc',s.arc);put('doc',s.doc?'':'0');put('sug',s.sug?'':'0');put('only',s.only?'1':'')}
 return '#'+s.view+(s.id?'/'+s.id:'')+(p.size?'?'+p.toString():'');
}
function save(replace=false){
 if(location.hash!==address())history[replace?'replaceState':'pushState'](null,'',address());
}
function match(n){
 return (!s.only||n.primary)&&(!s.cats.length||s.cats.some(t=>n.types.includes(t)))&&(!s.city||n.loc.includes(s.city))&&(!s.tags.length||s.tags[s.and?'every':'some'](t=>n.tags.includes(t)))&&norm(s.q.trim()).split(/\s+/).every(q=>n.search.includes(q));
}
const filtered=()=>items.filter(match);
const filtersOn=()=>s.city||s.tags.length||s.cats.length||s.q||s.only;
function mobile(open){
 rail.classList.toggle('open',open);$('#mask').hidden=!open;$('#openFilter').setAttribute('aria-expanded',open);if(!open)hits.hidden=true;
}
function reset(all=false){
 Object.assign(s,zero(),{pin:'',arc:'',id:'',only:false,fund:'',track:'',phase:'',csort:'date',year:'All',kind:'All',go:'',doc:true,sug:true});
 if(all){$('#names').checked=true;s.view='map';s.mode='globe';s.from='ky';s.to='';s.fsort='kind';s.format=formats[0];s.sort='name';s.rsort='route'}
 chart.reset();globe.reset();mobile(false);render();
}
function change(which){
 if(which==='map')s.mode='globe';
 if(which==='access'&&s.cats.length===1&&s.cats[0]==='Conference')s.format='Conference';
 s.pin=s.arc='';s.id='';s.view=which;mobile(false);render();
}
function choose(id,offer=''){
 s.peer='';s.offer=offer;
 if(!id){if(s.id||s.pin||s.arc){s.id=s.pin=s.arc='';render(false,true)}return}
 s.pin=s.arc='';
 if(!Object.hasOwn(idx,id)||!alive(idx[id]))return;
 if(!match(idx[id])&&s.view!=='people')Object.assign(s,zero(),{only:false});
 s.id=id;mobile(false);render(false,true);
 panel.scrollTop=0;panel.querySelector('h2').focus({preventScroll:true});
}
function changeFilter(){
 if(s.view==='access'&&s.cats.length===1&&s.cats[0]==='Conference')s.format='Conference';
 s.pin=s.arc='';s.id='';s.only=false;hits.hidden=true;
 chart.reset();globe.reset();render();
}
function drawFilters(nodes){
 const total=items.length;
 if(search.value!==s.q)search.value=s.q;
 $('#openFilter small').textContent=filtersOn()?String(nodes.length):'＋';
 $('#apply').textContent='Show '+nodes.length+' →';
 $('#cats').innerHTML=[['','All'],...Object.entries(categories)].map(([v,name])=>
  '<button data-cat="'+v+'" aria-pressed="'+(v?s.cats.includes(v):!s.cats.length)+'">'+name+'<small>'+(v?items.filter(n=>n.types.includes(v)).length:total)+'</small></button>').join('');
 $('#tags').innerHTML=trash.tag()+tags.map(t=>tag(t,s.tags.includes(t))).join('');
 $('#operator').textContent=s.and?'AND':'OR';$('#operator').toggleAttribute('data-and',s.and);
 $('#city').innerHTML='<option value="">All locations</option>'+pick(cities,s.city);
 for(const [id,value] of [['solid',s.doc],['dotted',s.sug]])$('#'+id).setAttribute('aria-pressed',value);
}
function showHits(){
 if(!s.q.trim()){hits.hidden=true;return}
 const q=norm(s.q);
 const list=filtered().sort((a,b)=>Number(norm(b.name).includes(q))-Number(norm(a.name).includes(q))||az(a.name,b.name));
 hits.innerHTML=list.map(n=>'<button data-id="'+n.id+'">'+esc(n.name)+'<small>'+esc(n.place)+' · '+n.types.join(' / ')+'</small></button>').join('')||'<button data-reset>該当なし · Reset ↺</button>';
 hits.hidden=false;
}
function indexView(nodes){
 const ordering={name:'Name',city:'Location',type:'Category',links:'Connections'};
 const sort='<label class="select"><select id="sort" aria-label="並べ替え">'+Object.entries(ordering).map(([v,name])=>'<option value="'+v+'" '+(v===s.sort?'selected':'')+'>Sort by '+name+'</option>').join('')+'</select></label>';
 const comparator={name:(a,b)=>az(a.name,b.name),city:(a,b)=>az(a.place,b.place),type:(a,b)=>az(a.types[0],b.types[0]),links:(a,b)=>b.degree-a.degree};
 const rows=nodes.slice().sort((a,b)=>comparator[s.sort](a,b)||az(a.name,b.name));
 return header('Index',rows.length,sort)+'<div class="bar">'+['name','type','city','links'].map(k=>'<button data-sort="'+k+'">'+(k==='links'?'Links':ordering[k])+(s.sort===k?(k==='links'?' ↓':' ↑'):'')+'</button>').join('')+'</div>'+
 (rows.map(n=>'<div class="indexEntry"><button class="indexrow '+(s.id===n.id?'chosen':'')+'" data-id="'+n.id+'"><span>'+esc(n.name)+'<em class="touch">'+esc(n.place)+'</em></span><span>'+n.types.join(' / ')+'</span><span>'+esc(n.place)+'</span><small>'+n.degree+'</small></button>'+bin(n)+'</div>').join('')||empty);
}
function state(r){
 const k=r[3],d=deadlines[k];
 if(!d)return {label:captions[k],active:['any','form','policy','rolling'].includes(k),date:''};
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:d[3]||(['mut','av'].includes(k)?'America/Toronto':'Europe/Paris')});
 const pending=d[5]?Date.now()<Date.parse(d[5]):today<d[0],closed=d[2]?Date.now()>Date.parse(d[2]):today>d[1];
 const registered=['expfull','nimefull'].includes(k);
 const extra=registered&&Date.now()>Date.parse(deadlines[k.replace('full','')][2]);
 return {active:!pending&&!closed&&!extra,label:pending?'受付前':closed?'締切済':extra?'登録者のみ':k==='evaw'?'空席次第':registered?'要登録':['qaist','qjunt','qjpsych'].includes(k)?'早期終了あり':'受付中',date:d[1]};
}
function badge(r){
 const {active,label,date}=state(r);
 return '<span class="flag '+(active?'live':'grey')+'">'+label+(date?' · '+date.slice(5).replace('-','.'):'')+'</span>';
}
function act(r,compact=false){
 const [format,id,name,key,note,ref,qual,amount,extra=[]]=r,n=idx[id],add=k=>k===ref?'':ext(k);
 return '<article class="route"><div class="rtitle">'+(compact?'<strong>'+esc(name)+'</strong>':link(n))+badge(r)+bin(r)+'</div>'+
 (compact?'':'<div class="asource">'+esc(name)+' &nbsp; / &nbsp; '+esc(n.place)+'</div>')+(qual?'<div class="callline">'+esc(qual)+'<br>'+esc(amount)+'</div>':'')+'<p>'+esc(note)+'</p>'+(deadlines[key]?.[4]?'<div class="tiny">'+esc(deadlines[key][4])+'</div>':'')+'<div class="dlinks">'+ext(ref)+extra.map(k=>ext(k)).join('')+
 ({nime:add('nart')+add('npap')+add('nmus'),pcah:add('pcah'),dem:add('demp'),eva:key==='eva'?add('evap'):add('eva'),icm:add('icm'),mu:key==='av'?add('avform'):'',mus:add('vef'),prix:add('prx'),we:add('we'),jp:key==='watch'?add('mua'):'',nts:key==='watch'?add('ntc'):'',plus:add('sonn'),bul:add('bub'),cod:add('code')}[id]||'')+'</div>'+(compact?'':'<button class="supportJump" data-id="'+id+'">詳細・支援条件 →</button>')+'</article>';
}
// A call can be an application round, a job or an invitation to contact a lab.
const tracks={Research:'研究員・研究補助',Postdoc:'ポスドク',PhD:'博士課程',Residency:'滞在制作',Grant:'助成金',Conference:'学会','Open Call':'作品公募'};
const trackOf=r=>r[3]==='av'||r[1]==='emap'?'Residency':r[0];
const matchesTrack=(r,k)=>!k||trackOf(r)===k||(k==='Grant'&&r[1]==='ccbt');
const phases={open:'受付中・随時',soon:'受付前',watch:'相談・次回確認',closed:'終了・中止'};
const phaseOf=r=>{
 const t=state(r);
 if(t.active)return 'open';
 if(t.label==='受付前')return 'soon';
 return t.date||['cancelled','closed'].includes(r[3])?'closed':'watch';
};
// Two JSPS routes share the same watch status and general application page.
const offerKey=r=>r[1]==='jsps'&&r[3]==='watch'?(r[2].includes('DC1')?'dc':'pd'):r[3];
function callRows(nodes){
 const ids=new Set(nodes.map(n=>n.id));
 return ACCESS.filter(r=>alive(r)&&ids.has(r[1])&&Object.hasOwn(tracks,trackOf(r))&&(!s.phase||s.phase===phaseOf(r)));
}
function callMoney(r){
 if(r[7])return r[7];
 const f=idx[r[1]].funds.filter(f=>f[1]==='作家・研究者向け');
 if(r[1]==='mu')return f.find(f=>/Avatar/i.test(f[3])===(r[3]==='av'))?.[4]||'';
 return f.length===1?f[0][4]:'';
}
function callsView(nodes){
 const available=callRows(nodes);
 const list=available.filter(r=>matchesTrack(r,s.track));
 const weight=r=>phaseOf(r)==='closed'?3:state(r).date?0:phaseOf(r)==='open'?1:2;
 const rank=r=>state(r).date||'z';
 list.sort((a,b)=>s.csort==='name'?az(idx[a[1]].name,idx[b[1]].name):
   weight(a)-weight(b)||rank(a).localeCompare(rank(b))||az(idx[a[1]].name,idx[b[1]].name));
 const controls='<div class="sorts"><label class="select"><select aria-label="募集の状況" id="phase"><option value="">すべての状況</option>'+Object.entries(phases).map(([k,v])=>'<option value="'+k+'" '+(s.phase===k?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
 '<label class="select"><select aria-label="募集の並べ替え" id="csort"><option value="date">締切順</option><option value="name" '+(s.csort==='name'?'selected':'')+'>機関名順</option></select></label></div>';
 const group='<div class="pills granttypes callKinds">'+['',...Object.keys(tracks)].map(k=>'<button data-track="'+k+'" aria-pressed="'+(s.track===k)+'">'+(k||'All')+' <small>'+available.filter(r=>matchesTrack(r,k)).length+'</small></button>').join('')+'</div>';
 const headerHTML=header('Calls',list.length,controls)+group+
  (s.tags.includes('IRCAM PhD')?'<p class="tiny">2027年の応募日は大学の博士契約選考の日程です。IRCAM・STMSの受入課題は各制度の課題公開時に確認してください。</p>':'')+
 '<div class="callintro"><div>'+(s.track?tracks[s.track]+'　/　':'')+'日付は現地の締切。時刻・資格・受付状況はリンク先でご確認ください。<br>「随時」は採用決定で終了する場合があります。最終更新 2026年12月30日。</div><button class="share">Copy link</button></div>';
 if(!list.length)return headerHTML+'<div class="nothing">条件に合う募集がありません。<button data-reset>絞り込みを解除 ↺</button></div>';
 return headerHTML+'<section class="callList">'+list.map(r=>{
  const [type,id,title,k,desc,ref,qual]=r, n=idx[id],t=state(r),d=deadlines[k],track=trackOf(r),amount=callMoney(r);
  const country=unique(locations(n).map(c=>PLACES[c][3])).join(' / ');
  const stamp=t.date?'<time datetime="'+t.date+'">'+t.date.replaceAll('-','.')+'</time>':'<span class="nostamp">—</span>';
  return '<article class="callrow '+phaseOf(r)+(s.id===id&&s.offer===offerKey(r)?' current':'')+'"><div class="calltime">'+stamp+
   '<span class="opstate">'+esc(t.label)+'</span>'+(d?.[4]?'<span class="local">'+esc(d[4])+'</span>':'')+
   (d?.[0]&&phaseOf(r)==='soon'?'<span class="local">'+d[0].replaceAll('-','.')+' 受付開始</span>':'')+'</div>'+
   '<div class="callbody"><div class="callorg"><span>'+esc(track)+'</span>　/　'+esc(n.place)+(country?' · '+esc(country):'')+'</div>'+
   '<h4><button class="openCall" data-offer="'+esc(offerKey(r))+'" aria-label="'+esc(n.name+' · '+title)+'" data-id="'+id+'">'+esc(n.name)+'</button></h4><div class="calltitle">'+esc(title)+'</div>'+
   (amount?'<p class="callamt">'+esc(amount)+'</p>':'')+
   '<span class="rowarrow" aria-hidden="true">＋</span></div>'+bin(r)+'</article>';
 }).join('')+'</section>';
}

// Cross-links keep the fund, dates and application routes for each programme together.
function relatedProgramme(n,offer=false){
 const topic=n.id==='ir'||n.tags.includes('IRCAM PhD')?'IRCAM PhD':n.tags.includes('CCBT')?'CCBT':'';
 if(!topic)return '';
 const jump=(view,label)=>'<button data-topic="'+topic+'" data-section="'+view+'">'+label+' →</button>';
 const center=topic==='CCBT'?'ccbt':'stms';
 return '<div class="pills">'+(offer?'':jump('calls',topic==='CCBT'?'フェロー公募':'IRCAM PhD'))+
  jump('timeline','日程')+jump('funding','資金')+
  (alive(idx[center])?'<button data-pivot="'+center+'">'+(center==='ccbt'?'フェロー・審査員':'研究者')+' →</button>':'')+'</div>';
}
function callPopup(n,r){
 const [,id,title,k,desc,ref,qual,,extra=[]]=r, amount=callMoney(r),t=state(r),d=deadlines[k];
 return '<div class="topLine"><button data-id="'+id+'">団体・関連情報 →</button><button class="share">Copy link</button><button class="close" aria-label="詳細を閉じる">×</button></div>'+
 '<div class="micro relkind">'+esc(tracks[trackOf(r)])+'　/　'+esc(n.place)+'</div>'+
 '<h2 tabindex="-1">'+esc(n.name)+'</h2><div class="offerName">'+esc(title)+'</div>'+
 '<div class="deadline">'+esc(t.date?t.date.replaceAll("-",".")+"　"+t.label:t.label)+(d?.[4]?'<small>'+esc(d[4])+'</small>':'')+
 (d?.[0]&&phaseOf(r)==='soon'?'<small>'+d[0].replaceAll('-','.')+' 受付開始</small>':'')+'</div>'+
 '<div class="dlinks">'+ext(ref,id==='stms'?'IRCAM 求人一覧':id==='ccbt'?'公式プログラム':'公式情報・応募先')+extra.map(k=>ext(k)).join('')+'</div>'+
 (amount?'<h3>支援内容・待遇</h3><p>'+esc(amount)+'</p>':'')+
 (qual?'<h3>応募条件</h3><p>'+esc(qual)+'</p>':'')+
 '<h3>提出方法・注意点</h3><p>'+esc(desc)+'</p>'+
 relatedProgramme(n,true)+'<div class="pills"><button data-id="'+id+'">関連情報・出典 →</button>'+(locations(n).length?'<button data-geo="'+id+'">Map ◎</button>':'')+'</div>';
}

let flowObserver;
function drawFlow(){
 const frame=$('.routeDiagram');if(!frame)return;
 const svg=frame.querySelector('svg'),items=[...frame.querySelectorAll('.dest button')],active=frame.querySelector('.origins [aria-pressed=true]');
 if(!active||!items.length){svg.innerHTML='';return}
 const {x,y}=frame.getBoundingClientRect(),from=active.getBoundingClientRect();
 let x1=from.right-x+2,y1=from.top-y+from.height/2;
 svg.innerHTML=items.map((b,i)=>{
  let r=b.getBoundingClientRect(),x2=r.left-x-10,y2=r.top-y+r.height/2,mid=(x2-x1)*.5;
  const d='M'+x1+' '+y1+' C'+(x1+mid)+' '+y1+' '+(x2-mid)+' '+y2+' '+x2+' '+y2;
  return '<g class="rwire" data-jump="'+i+'"><title>'+esc(b.innerText)+'</title><path d="'+d+'" stroke="transparent" stroke-width="18" pointer-events="stroke"/><path stroke="#777" d="'+d+'"/><circle cx="'+x2+'" cy="'+y2+'" r="2" fill="white" stroke="none"/></g>';
 }).join('')+'<circle cx="'+x1+'" cy="'+y1+'" r="2.8" fill="white" stroke="none"/>';
}
function accessView(nodes){
 const ids=new Set(nodes.map(n=>n.id));
 const rows=ACCESS.filter(r=>alive(r)&&ids.has(r[1])&&(!s.go||state(r).active));
 const matches=(r,f)=>r[0]===f||matchesTrack(r,f);
 const count=f=>rows.filter(r=>matches(r,f)).length;
 let chosen=rows.filter(r=>matches(r,s.format));
 if(s.rsort==='name')chosen.sort((a,b)=>az(idx[a[1]].name,idx[b[1]].name));
 if(s.rsort==='deadline')chosen.sort((a,b)=>(state(a).date||'z').localeCompare(state(b).date||'z'));
 const left=formats.map(f=>'<button data-format="'+f+'" aria-pressed="'+(s.format===f)+'">'+f+' <small>'+count(f)+'</small></button>').join('');
 const right=chosen.map((r,i)=>'<button data-jump="'+i+'"><span class="name">'+esc(idx[r[1]].name)+({qjunt:' · 解析',qjpsych:' · 計測',qpear:' · 知覚',unfixed:' · 制作',av:' · Avatar',eva:' · Main',evaw:' · Workshop',nime:' · 登録',nimefull:' · 本提出',pcahe:' · Early',pcah:' · Final',exp:' · 登録',expfull:' · 本提出'}[r[3]]||(r[1]==='stms'?(r[3]==='closed'?' · PostGenAI':' · 求人') :r[1]==='jsps'?' · '+(r[2].endsWith('PD')?'PD':'DC'):r[1]==='nts'?(r[3]==='watch'?' · Mix':' · Show'):''))+'</span>'+badge(r)+'</button>').join('');
 return header('Access',rows.length,'<div class="sorts"><label class="select"><select id="scope" aria-label="受付種別"><option value="">すべての窓口</option><option value="active" '+(s.go?'selected':'')+'>受付・提出先のみ</option></select></label><label class="select"><select id="rsort" aria-label="窓口の並べ替え"><option value="route">掲載順</option><option value="deadline" '+(s.rsort==='deadline'?'selected':'')+'>締切順</option><option value="name" '+(s.rsort==='name'?'selected':'')+'>名前順</option></select></label></div>')+
 '<p class="tiny">目的を選び、線か接続先の名前を押すと要項が開きます。日付は各募集の基準日です。 <button class="callJump" data-view="calls">締切・支援額を比較　Calls →</button></p>'+
 '<div class="routeDiagram"><svg aria-hidden="true"></svg><div class="origins">'+left+'</div><div class="dest">'+(right||'<span class="tiny">別の目的を選択</span>')+'</div></div>'+
 (chosen.length?chosen.map(r=>act(r)).join(''):rows.length?'<div class="nothing">この条件に一致する窓口はありません。<button data-format="'+rows[0][0]+'">'+rows[0][0]+' を見る →</button></div>':empty);
}
function day(d){
 return d[0].replaceAll('-','.')+(d[1]?' – '+d[1].slice(5).replace('-','.'):'');
}
function timelineView(nodes){
 const ids=new Set(nodes.map(n=>n.id)),dates=DATES.filter(d=>alive(d)&&ids.has(d[2])&&(s.year==='All'||d[0].startsWith(s.year))&&(s.kind==='All'||s.kind===d[3]));
 let h=header('Timeline',dates.length,'<div class="pills">'+['All','2026','2027','2028'].map(y=>'<button data-year="'+y+'" aria-pressed="'+(s.year===y)+'">'+y+'</button>').join('')+'</div>')+
 '<div class="pathTools"><label class="select"><select id="kind" aria-label="日程の種類"><option value="All">All dates</option>'+Object.entries(ptype).map(([k,v])=>'<option '+(s.kind===k?'selected':'')+' value="'+k+'">'+k+' · '+v+'</option>').join('')+'</select></label><div>Local time</div></div>'+
 '<div class="timekey"><span>●　公式日程</span><span>○　確認の目安・未発表</span></div>';
 if(!dates.length)return h+empty;
 for(const ym of unique(dates.map(d=>d[0].slice(0,7)))){
  h+='<section class="month"><h3>'+ym.slice(0,4)+'<b>'+ym.slice(5)+'</b></h3><div>';
  for(const d of dates.filter(d=>d[0].startsWith(ym))){
   const [start,end,id,k,name,note,ref]=d;
   h+='<article class="when '+(k==='Review'?'review':'')+'"><div class="whenTime"><time datetime="'+start+'">'+day(d)+'</time><span class="micro">'+k+' / '+ptype[k]+'</span>'+bin(d)+'</div><div class="rtitle">'+link(idx[id])+'<span class="flag">'+esc(idx[id].place)+'</span></div><div class="whenTitle">'+esc(name)+'</div><p>'+esc(note)+'</p>'+ext(ref,k==='Review'?'参考資料':'日程・募集情報')+'</article>';
  }
  h+='</div></section>';
 }
 return h;
}
const isPerson=n=>n.types.some(t=>t==='Curator'||t==='Artist'||t==='Researcher');
const documented=n=>n.links.filter(e=>!e.suggested).sort((a,b)=>az(a.node.name,b.node.name));
let personQuery='';
function findPeople(){
 const results=$('#personMatches');
 if(!results)return;
 const q=norm(personQuery.trim());
 results.hidden=!q;
 if(!q){results.replaceChildren();return}
 const matches=names.filter(n=>isPerson(n)&&q.split(/\s+/).every(word=>norm(n.name+' '+(aliases[n.id]||'')).includes(word)));
 results.innerHTML=matches.map(n=>'<div class="personHit"><button data-id="'+n.id+'">'+esc(n.name)+' <small>'+esc(n.id==='rinko'?'岡倫子':n.types.join(' / '))+'</small></button>'+
  '<button data-pivot="'+n.id+'">起点</button><button data-pair="'+s.from+' '+n.id+'" '+(n.id===s.from?'disabled':'')+'>行き先</button>'+bin(n)+'</div>').join('')||'<p class="tiny">一致する人物がいません。</p>';
}
page.addEventListener('input',e=>{
 if(e.target.id==='personSearch'){personQuery=e.target.value;findPeople()}
});
page.addEventListener('keydown',e=>{
 if(e.target.id!=='personSearch'||e.isComposing)return;
 if(e.key==='Enter')$('#personMatches [data-id]')?.click();
 if(e.key==='Escape'&&personQuery){
  e.preventDefault();e.stopPropagation();personQuery=e.target.value='';findPeople();
 }
});
function selector(k,current,caption){
 const options=(nodes,label)=>'<optgroup label="'+label+'">'+nodes.map(n=>'<option value="'+n.id+'" '+(current===n.id?'selected':'')+'>'+esc(n.name)+'</option>').join('')+'</optgroup>';
 return '<label><span class="micro">'+caption+'</span><span class="select"><select id="'+k+'" aria-label="'+caption+'">'+(k==='to'?'<option value="">つながる人を一覧</option>':'')+options(names.filter(isPerson),'People')+options(names.filter(n=>!isPerson(n)),'Organisations & projects')+'</select></span></label>';
}
// Keep all predecessors at minimum depth. A suggested edge is never traversed.
function pathsFrom(start,end){
 const distance=new Map([[start,0]]),parents=new Map(),queue=[start],paths=[];
 for(const n of queue){
  const next=distance.get(n)+1;
  if(distance.has(end)&&next>distance.get(end))break;
  for(const e of documented(n)){
   if(!distance.has(e.node)){queue.push(e.node);distance.set(e.node,next);parents.set(e.node,[])}
   if(distance.get(e.node)===next)parents.get(e.node).push({prior:n,via:e});
  }
 }
 function backtrack(n,tail){
  if(paths.length>=5)return;
  if(n===start){paths.push(tail);return}
  for(const e of parents.get(n)||[])backtrack(e.prior,[e.via,...tail]);
 }
 backtrack(end,[]);return paths;
}
function pivot(n){
 return '<button data-pivot="'+n.id+'" class="pivot" aria-label="'+esc(n.name)+' を起点にする" title="ここを起点にする">◎</button>';
}
function personButton(n){
 return '<div class="pname">'+link(n)+pivot(n)+bin(n)+'</div>';
}
function proof(e){
 return '<button class="proof" data-rel="'+e.from.id+' '+e.node.id+'">'+esc(e.label)+'　→</button>';
}
function peopleView(nodes){
 if(!items.length)return header('People',0)+'<p class="nothing">表示できる項目がありません。<button data-trash-open>Trashを開く</button></p>';
 const a=idx[s.from],b=idx[s.to],direct=documented(a);
 const seen=new Set(direct.map(e=>e.node));seen.add(a);
 const indirect=direct.map(e=>({via:e,ends:documented(e.node).filter(t=>!seen.has(t.node)&&isPerson(t.node)&&nodes.includes(t.node))})).filter(x=>x.ends.length);
 const connected=direct.filter(e=>nodes.includes(e.node));
 const total=unique([...connected.map(e=>e.node),...indirect.flatMap(x=>x.ends.map(e=>e.node))]).length;
 const paths=b?pathsFrom(a,b):[];
 let h=header('People',b?(paths.length?paths[0].length+(paths[0].length===1?' step':' steps'):'—'):total,'<button class="share">Copy link</button>')+
 '<p class="tiny">公開された出演・企画・制作・研究の記録をたどります。線は記録上の接点を示し、面識や紹介の可否は推定しません。</p>'+
 '<div class="personFind"><label><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="8" cy="8" r="5.8"/><path d="M12.2 12.2 18 18"/></svg><input type="search" id="personSearch" value="'+esc(personQuery)+'" autocomplete="off" spellcheck="false" placeholder="名前・活動名で検索" aria-label="People 名前・活動名で検索" aria-controls="personMatches"></label><div id="personMatches" aria-live="polite" hidden></div></div>'+
 '<div class="fromto">'+selector('from',a.id,'From · 起点')+'<button id="swap" title="起点と行き先を入れ替える" aria-label="入れ替え" '+(!b?'disabled':'')+'>⇄</button>'+selector('to',s.to,'To · 行き先')+'</div>'+
 '<div class="hints"><span>◎ で起点を変更　線・説明で関係の詳細へ</span>'+(b?'<button data-pivot="'+a.id+'">一覧に戻る ↺</button>':!alive(idx.car)||!alive(idx['180'])?'':'<button data-pair="car 180">例　Carin Abdulá → 180 Studios</button>')+'</div>';
 if(b){
  if(filtersOn())h+='<p class="tiny">2点間の検索では全件の記録を使用します。</p>';
  if(a===b)return h+'<p class="nothing">別の行き先を選んでください。</p>';
  if(!paths.length)return h+'<p class="nothing">この2点を結ぶ公開記録は、現在の収録範囲にはありません。</p>';
  return h+paths.map((path,i)=>'<section class="journey"><h3 class="micro">Route 0'+(i+1)+'　/　最短経路'+(paths.length===5?'（最大5件）':'')+'</h3><div class="pathline">'+personButton(a)+path.map(e=>'<div class="step"><button class="stepLine" aria-label="接点を表示" data-rel="'+e.from.id+' '+e.node.id+'"></button>'+proof(e)+personButton(e.node)+'</div>').join('')+'</div></section>').join('');
 }
 if(!total)return h+'<div class="nothing">この条件で表示できる接点がありません。'+(filtersOn()?'<button data-reset>絞り込みを解除 ↺</button>':'')+'</div>';
 const channel=e=>'<div class="arm"><button class="armLine" aria-label="接点を表示" data-rel="'+e.from.id+' '+e.node.id+'"></button>'+personButton(e.node)+proof(e)+'</div>';
 const branch=(v,end)=>'<div class="branch"><div class="via">'+v+'</div><div class="arms">'+end+'</div></div>';
 return h+(connected.length?'<section class="journey"><h3 class="micro">01　/　直接の記録</h3>'+branch(personButton(a),connected.map(channel).join(''))+'</section>':'')+
 (indirect.length?'<section class="journey"><h3 class="micro">02　/　1つの接点を介してつながる人</h3>'+indirect.map(x=>branch('<div>'+personButton(x.via.node)+proof(x.via)+'</div>',x.ends.map(channel).join(''))).join('')+'</section>':'');
}
const fundTypes=['作家・研究者向け','給与・雇用','運営支援','制作・協働','窓口・条件','外部制度'];
function fundCard(f,compact=false){
 const [ids,kind,year,who,amount,note,refs]=f,external=kind==='外部制度';
 const members=ids.split(' ').map(k=>idx[k]).filter(alive);
 return '<article class="route grant"><div class="micro grantType">'+bin(f)+esc(kind)+'　/　'+esc(year)+'</div><h4>'+esc(who)+'</h4><div class="money">'+esc(amount)+'</div><p>'+esc(note)+'</p>'+
 (compact?'':'<div class="benefits"><span>'+(external?'関連候補':'関連項目')+'</span>'+members.map(n=>link(n)).join('')+'</div>')+
 '<div class="dlinks">'+refs.split(' ').map(k=>ext(k)).join('')+'</div></article>';
}
function fundingView(nodes){
 const available=FUNDS.filter(f=>alive(f)&&f[0].split(' ').some(k=>nodes.includes(idx[k])));
 const shown=available.filter(f=>!s.fund||f[1]===s.fund);
 if(s.fsort==='name')shown.sort((a,b)=>az(a[3],b[3]));
 if(s.fsort==='entry')shown.sort((a,b)=>az(idx[a[0].split(' ')[0]].name,idx[b[0].split(' ')[0]].name));
 if(s.fsort==='kind')shown.sort((a,b)=>fundTypes.indexOf(a[1])-fundTypes.indexOf(b[1]));
 let h=header('Funding',shown.length,'<label class="select"><select aria-label="支援情報の並べ替え" id="fsort"><option value="kind">種別順</option><option value="name" '+(s.fsort==='name'?'selected':'')+'>支援元・制度名順</option><option value="entry" '+(s.fsort==='entry'?'selected':'')+'>関連項目順</option></select></label>')+
 '<p class="tiny">年度ごとの助成・協賛、委嘱、費用負担を掲載。外部制度は活動地域や目的に応じた候補で、交付実績には含めていません。応募前に各年度の要項をご確認ください。</p>'+
 '<div class="pills granttypes">'+['',...fundTypes].map(k=>'<button data-fund="'+k+'" aria-pressed="'+(s.fund===k)+'">'+(k||'All')+' <small>'+available.filter(f=>!k||f[1]===k).length+'</small></button>').join('')+'</div>';
 return h+(shown.map(f=>fundCard(f)).join('')||empty);
}

function between(a,b){
 return edges.find(e=>(e.a===a&&e.b===b)||(e.b===a&&e.a===b));
}
function openPair(e,anchor){
 if(!e)return;
 const a=anchor===e.b?e.b:e.a,b=a===e.a?e.b:e.a;
 s.pin=s.arc='';s.id=a.id;s.peer=b.id;mobile(false);render(false,true);
 panel.querySelector('h2').focus({preventScroll:true});
}
function relationship(a,b,e){
 const contexts={
 'stms colmus':'演奏時の知覚・運動制御と身体感覚を扱う2026年度の研究で、STMSのFrédéric Bevilacquaが共同指導に入った。博士登録先はED3C。2027年度の受入研究室は3月19日の採択課題で確認する。',
 'stms ed3c':'Armand SchwarzはED3Cに在籍し、STMSで補聴時の聴覚的注意や時間処理を研究した。Patrick SusiniとEmmanuel Ponsotが指導した。2027年度の課題は4月1日に公開予定。',
 'stms edite':'Maximino Linaresはソルボンヌ大学EDITEに在籍し、STMSでニューラルネットによる楽器音合成を研究した。博士契約にはSCAIが資金を提供した。',
 'ccbt shikata':'2026年度は公募の選考後、メンターが企画の具体化を支援する。年度全体の担当として公表されており、特定の作家との個別の担当関係は示していない。',
 'mari rinko':'2026年、東京・代官山のFILで開かれた《Dot Area》の制作支援を担当。IRCAM Forumの展示記録には、2人の名前が同じ制作クレジットに並ぶ。',
 'ky rinko':'《liberated frequencies》は脳波の変化に応じて音が変わる作品。IRCAM Forumの記録では吉田慧悟と岡倫子を共同作家として掲載し、《Dot Area》全体では岡の制作支援も記している。',
 'ky mari':'Mari Tomitaは吉田慧悟による《Dot Area》に制作支援として参加。IRCAM Forumの展示記録から、会場のFILやほかの制作メンバーもたどれる。',
 'aes fitch':'フランクフルトでの美学会議の招待者から、ウィーンのリズム研究と脳波のポスドク公募に進める。会議への応募と研究職の応募はそれぞれ別に行う。',
 'harrison pearce':'計算モデルで和声の知覚理論を検証した共著者。ケンブリッジのMusic AIとロンドンの音楽知覚の募集で、各人の指導テーマと資金条件を比較できる。',
 'lg ir':'2025年のパリでの発表記録。Kieran McAuliffeは2027年の滞在制作でライブ立体音響の課題に関わっている。',
 'jsps riken':'学振経由の受入制度と、理研が独自に募集する研究員職は選考窓口が異なる。',
 'outer cat':'Caterina Barbieriの作品と公演歴をOuterの作家紹介で確認できる。出演依頼の経路を調べる際は最新の担当と対象地域を照合する。',
 'outer ato':'設立時の人的なつながり。現在の出演交渉とフェスティバルのプログラム選定は別々に確認する。',
 '180 ike':'180 Studiosのために制作されたData-Cosm。会場に合わせた作品の委嘱、制作、展示を一つの記録から追える。',
 'ir ky':'2026年のIRCAM Forum Workshops Tokyoの関連企画Dot Area。FILでの2作品と企画・技術・協力のクレジットが公開されている。',
 'nime pasq':'仮想の音楽パートナーを扱うNIMEの論文から、著者が共同議長を務めるExpanded 2027の作品論文へたどれる。',
 'exp ars':'学会は9月8〜10日、フェスは9月8〜12日。作品論文を発表する場合とGalleryで作品を展示する場合で、現地対応の日数が異なる。',
 'sys icm':'両方の締切は2月7日。通常のSysMus要旨に加え、翌週のシンポジウムに応募するには別のフォームも提出する。',
 'mu ava':'ケベック市での滞在とモントリオールでの公演を結ぶ企画。通常のMUTEK出演公募とは受付先、制作費の扱い、対象者が異なる。'
 };
 const notes=contexts[e.a.id+' '+e.b.id]||contexts[e.b.id+' '+e.a.id];
 const context=n=>'<article class="sideNote"><div class="meta">'+esc(n.place)+' · '+n.types.join(' / ')+'</div>'+link(n,n.name+' →')+'<p>'+esc(n.body)+'</p>'+ext(n.refs[0])+'</article>';
 const both=a.funds.filter(f=>b.funds.includes(f)&&f[1]!=='外部制度');
 return '<div class="topLine"><button data-id="'+a.id+'">← '+esc(a.name)+'</button><button class="share">Copy link</button><button class="close" aria-label="詳細を閉じる">×</button></div>'+
 '<div class="micro relkind">'+(e.suggested?'Suggested　/　比較候補':'Documented　/　接点の記録')+'</div>'+
 '<h2 class="pairTitle" tabindex="-1">'+esc(a.name)+'<i class="'+(e.suggested?'dash':'')+'"></i>'+esc(b.name)+'</h2>'+
 '<p class="pairNote">'+esc(e.label)+'</p>'+(notes?'<p>'+esc(notes)+'</p>':'')+
 (e.suggested?'<p class="tiny">活動内容から選んだ比較候補です。契約、共演、共同制作などの実績を示すものではありません。</p>':'<div class="dlinks">'+ext(e.ref)+'</div>')+
 '<div class="pills"><button data-pivot="'+a.id+'">People　起点にする</button><button data-maplink="'+a.id+' '+b.id+'">Network ◎</button></div>'+
 (both.length?'<h3>Funding & Support</h3>'+both.map(f=>fundCard(f,true)).join(''):'')+
 '<h3>Profiles</h3>'+context(a)+context(b);
}
const locations=n=>n.loc.filter(k=>Object.hasOwn(PLACES,k));
const placeLabel=k=>{const p=PLACES[k];return p[4]?p[2]+'　/　'+p[3]:k+'　/　'+p[2]+' · '+p[3]};
const placeQuery=k=>{const p=PLACES[k];return p[4]?p[2]:k+', '+p[2]};
function showArea(m){
 if(m.nodes.length===1){choose(m.nodes[0].id);return}
 s.id='';s.peer='';s.pin=m.key;s.arc='';mobile(false);render();
}
function showArc(g){
 if(g.links.length===1){openPair(g.links[0]);return}
 s.id='';s.peer='';s.pin='';s.arc=g.key;mobile(false);render();
}
function mapsLink(place,label='Google Maps'){
 return '<a class="gm" href="https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(place)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
}
function mapPreview(place,level){
 return '<details class="preview" data-address="'+esc(place)+'" data-level="'+level+'"><summary>Google マップで位置を表示</summary><div class="iframe"></div></details>';
}
document.addEventListener('toggle',e=>{
 const a=e.target;
 if(!a.matches?.('details.preview')||!a.open||a.querySelector('iframe'))return;
 const f=document.createElement('iframe');f.title='Google Maps · '+a.dataset.address;f.loading='lazy';f.referrerPolicy='strict-origin-when-cross-origin';f.allowFullscreen=true;
 f.src='https://maps.google.com/maps?q='+encodeURIComponent(a.dataset.address)+'&z='+a.dataset.level+'&output=embed';
 a.querySelector('.iframe').append(f);
},true);
function geography(n){
 const keys=locations(n),v=VENUES[n.id];
 if(!keys.length)return '<div class="micro">Online　/　固定の所在地なし</div>';
 const k=keys[0],p=PLACES[k];
 const text=v?v[1]:placeQuery(k),scope=v?'Venue':p[4]?'Country':'City';
 const detail=v?'<div class="vaddr">'+esc(v[0])+'<small>'+esc(v[1])+'</small></div>':'';
 return '<section class="geoInfo"><div class="meta">'+scope+'　/　'+esc(p[3])+(v?'':' · 活動地域の目安')+'</div>'+detail+
 '<div class="placelinks">'+mapsLink(text)+(v?ext(v[4],'会場情報'):'')+
 keys.map(key=>'<button data-pin="'+esc(key)+'">'+esc(key)+' 一覧 →</button>').join('')+'</div>'+mapPreview(text,v?16:p[4]?5:11)+'</section>';
}
function areaPanel(nodes){
 const pin=s.pin,route=s.arc;
 const [a,b]=route.split('|');
 const head='<div class="topLine"><button data-homeworld>← World</button><button class="share">Copy link</button><button class="close" aria-label="詳細を閉じる">×</button></div>';
 const geoEdge=e=>[e.a,e.b].map(n=>locations(n)[0]).sort().join('|');
 const links=edges.filter(e=>nodes.includes(e.a)&&nodes.includes(e.b)&&(e.suggested?s.sug:s.doc)&&(route?geoEdge(e)===route:[e.a,e.b].some(n=>n.loc.includes(pin))));
 const wire=e=>'<button class="areaRow" data-rel="'+e.a.id+' '+e.b.id+'">'+esc(e.a.name)+' — '+esc(e.b.name)+'<small>'+(e.suggested?'比較候補　':'')+esc(e.label)+' →</small></button>';
 if(route)return head+'<div class="micro relkind">Connections　/　'+links.length+'</div><h2 class="pairTitle" tabindex="-1">'+esc(a)+'<i></i>'+esc(b)+'</h2><div class="pills">'+[a,b].map(k=>'<button data-pin="'+esc(k)+'">'+esc(k)+'</button>').join('')+'</div><p class="tiny">この2地点の活動を結ぶ記録です。線は移動経路を示すものではありません。</p>'+links.map(wire).join('');
 const p=PLACES[pin],members=nodes.filter(n=>n.loc.includes(pin)).sort((a,b)=>Number(!!VENUES[b.id])-Number(!!VENUES[a.id])||az(a.name,b.name));
 const entry=n=>{
  const v=VENUES[n.id];
  return '<div class="pinEntry"><button class="areaRow" data-id="'+n.id+'">'+esc(n.name)+'<small>'+esc(v?v[0]+' · '+v[1]:n.types.join(' / ')+' · 活動地域')+'</small></button>'+(v?mapsLink(v[1],'地図'):'')+bin(n)+'</div>';
 };
 return head+'<h2 tabindex="-1">'+esc(pin)+'</h2><div class="meta">'+esc(p[2])+' · '+esc(p[3])+'　/　'+members.length+' entries</div><div class="placelinks">'+mapsLink(placeQuery(pin))+'<button data-citylist="'+esc(pin)+'">Index →</button></div>'+mapPreview(placeQuery(pin),p[4]?5:11)+
 '<h3>Places & People　/　'+members.length+'</h3>'+members.map(entry).join('')+
 (links.length?'<h3>Connections　/　'+links.length+'</h3>'+links.map(wire).join(''):'');
}

function detail(n){
 const nb=(sugg)=>n.links.filter(e=>e.suggested===sugg).sort((a,b)=>Number(b.node.primary)-Number(a.node.primary)||az(a.node.name,b.node.name)).map(e=>
  '<div class="nrow '+(sugg?'sugg':'')+'"><div class="nbName">'+link(e.node)+'<button data-rel="'+n.id+' '+e.node.id+'"><small>'+esc(e.label)+'　→</small></button></div>'+
  (sugg?'':'<a target="_blank" rel="noopener noreferrer" href="'+esc(SOURCES[e.ref][1])+'" title="'+esc(SOURCES[e.ref][0])+'" aria-label="'+esc(e.node.name)+' の出典を開く">↗</a>')+'</div>').join('');
 const doc=nb(false),sug=nb(true);
 const sources=n.refs.map(k=>ext(k)).join('');
 return '<div class="topLine"><button id="focusNode">'+(s.view==='map'?(s.mode==='globe'?'Network ◎':'Map ◎'):'View on map →')+'</button><button class="share">Copy link</button><button class="close" aria-label="詳細を閉じる">×</button></div>'+
 '<h2 tabindex="-1">'+esc(n.name)+'</h2><div class="meta">'+n.types.join(' + ')+'　/　'+esc(n.place)+'</div>'+
 '<div class="taglist">'+n.tags.map(t=>tag(t,s.tags.includes(t))).join('')+'</div>'+
 '<p>'+esc(n.body)+'</p>'+relatedProgramme(n)+'<div class="dlinks">'+sources+'</div>'+geography(n)+
 '<h3>Connections &nbsp; '+n.degree+'<button data-pivot="'+n.id+'">People　ここからたどる →</button></h3>'+doc+
 '<h3>'+({rinko:'Background',mari:'Activity'}[n.id]||'Access')+' '+(n.access.length?'<button data-goto="access">窓口一覧 →</button>':'')+'</h3><p>'+esc(n.note)+'</p>'+
 n.access.map(r=>act(r,true)).join('')+
 (n.funds.length?'<h3>Funding & Support<button data-goto="funding">支援一覧 →</button></h3>'+n.funds.map(f=>fundCard(f,true)).join(''):'')+
 (n.dates.length?'<h3>2027 — 2028 <button data-goto="timeline">年表 →</button></h3>'+n.dates.map(d=>'<div class="datesmall"><div class="micro">'+bin(d)+day(d)+' · '+ptype[d[3]]+'</div>'+ext(d[6],d[4])+'</div>').join(''):'')+
 (sug?'<h3>Suggested &nbsp; / &nbsp; 比較候補</h3>'+sug:'');
}
function fold(yes){
 const bar=$('#folded');
 document.body.classList.toggle('compact',yes);bar.hidden=!yes;
 if(yes){
  const title=panel.querySelector('h2');
  $('#unfold span').textContent=[...title.childNodes].map(t=>t.textContent).filter(Boolean).join(' — ');
  $('#unfold').focus({preventScroll:true});
 }else if(!panel.hidden)panel.querySelector('h2')?.focus({preventScroll:true});
}
function render(replace=false,preserve=false,silent=false){
 if(!alive(idx[s.id]))s.id=s.offer=s.peer='';
 if(!alive(idx[s.from]))s.from=(alive(idx.ky)?idx.ky:items.find(isPerson)||items[0])?.id||'';
 if(!alive(idx[s.to]))s.to='';
 if(s.view!=='people')personQuery='';
 const nodes=filtered(),n=idx[s.id],isMap=s.view==='map';
 if(n||!isMap||s.mode==='network'){s.pin=s.arc=''}
 const area=isMap&&!!(s.pin||s.arc);
 const chosen=n&&s.peer?between(n,idx[s.peer]):null;
 if(!chosen)s.peer='';
 const offer=s.view==='calls'&&n&&s.offer?n.access.find(r=>offerKey(r)===s.offer&&Object.hasOwn(tracks,trackOf(r))):null;
 if(!offer)s.offer='';
 if(!silent)save(replace);
 const old=preserve?page.scrollTop:0,railscroll=$('#filterStack').scrollTop,tagscroll=$('#tags').scrollTop;
 for(const a of $$('nav a')){a.removeAttribute('aria-current');if(a.dataset.view===s.view)a.setAttribute('aria-current','page')}
 drawFilters(nodes);$('#filterStack').scrollTop=railscroll;$('#tags').scrollTop=tagscroll;
 const wasOpen=!panel.hidden;
 document.body.classList.toggle('mapview',isMap);
 document.body.classList.remove('compact');$('#folded').hidden=true;
 panel.hidden=!n&&!area;document.body.classList.toggle('inspecting',!!n||area);
 if(n){panel.innerHTML=offer?callPopup(n,offer):chosen?relationship(n,idx[s.peer],chosen):detail(n);panel.scrollTop=0}
 else if(area){panel.innerHTML=areaPanel(nodes);panel.scrollTop=0}
 else panel.replaceChildren();
 if(!panel.hidden){
  if(n)panel.querySelector('.share').insertAdjacentHTML('afterend',bin(offer||chosen||n));
  panel.querySelector('.close').insertAdjacentHTML('beforebegin','<button id="fold" aria-label="詳細をたたむ" title="たたむ">−</button>');
  panel.querySelector('h2').id='detail-title';panel.setAttribute('aria-labelledby','detail-title');
  if(area)panel.querySelector('h2').focus({preventScroll:true});
 }else panel.removeAttribute('aria-labelledby');
 page.hidden=isMap;$('#map').hidden=!isMap;
 if(flowObserver)flowObserver.disconnect();
 if(!isMap){
   page.innerHTML=({index:indexView,calls:callsView,funding:fundingView,people:peopleView,access:accessView,timeline:timelineView})[s.view](nodes);
   if(s.view==='people')findPeople();
   page.scrollTop=old;
   if(s.view==='access'){
    flowObserver=new ResizeObserver(drawFlow);flowObserver.observe($('.routeDiagram'));drawFlow();
    if(!preserve&&!s.id&&s.format==='Open Call')page.scrollTop=0;
   }
 }else page.replaceChildren();
 $('#noMap').hidden=nodes.length!==0;
 if(!nodes.length)$('#noMap').innerHTML=empty;
 const earth=s.mode==='globe';
 $('#world').hidden=!earth;$('#sky').hidden=earth;
 document.body.classList.toggle('earth',earth);
 $('#switchMap').textContent=earth?'Network':'← Map';
 chart.set(nodes,n,s.doc,s.sug,isMap&&!earth,chosen,edges);
 globe.set(nodes,edges,n,chosen,s.pin,s.arc,s.doc,s.sug,isMap&&earth,s.city);
 if(wasOpen&&panel.hidden&&!filtersOn()&&document.activeElement===document.body){
  if(isMap)$(earth?'#world':'#sky').focus({preventScroll:true});
 }
 const all=edges.filter(e=>nodes.includes(e.a)&&nodes.includes(e.b)),solid=all.filter(e=>!e.suggested).length;
 $('#stats').innerHTML='<b>'+nodes.length+'</b>'+(nodes.length!==items.length?'<em>/</em>'+items.length:'')+' entries';
 $('#status').textContent=(s.doc||!isMap?solid:0)+' documented　 /　 '+(s.sug||!isMap?all.length-solid:0)+' suggested';
}
document.addEventListener('click',async ev=>{
 const el=ev.target.closest('button,a,[data-jump]');if(!el)return;
 const d=el.dataset;
 if(el.id==='home'){ev.preventDefault();reset(true)}
 else if(el.id==='fold')fold(true);
 else if(el.id==='unfold')fold(false);
 else if(d.track!==undefined){s.track=d.track;s.id='';render()}
 else if(d.geo){s.mode='globe';s.view='map';s.pin=s.arc=s.peer='';choose(d.geo)}
 else if(d.view){ev.preventDefault();change(d.view)}
 else if(el.id==='switchMap'){s.mode=s.mode==='network'?'globe':'network';s.pin=s.arc='';render()}
 else if(d.region){s.id=s.pin=s.arc='';render();globe.region(d.region)}
 else if(d.homeworld!==undefined){s.id=s.pin=s.arc='';globe.reset();render()}
 else if(d.citylist){Object.assign(s,zero(),{view:'index',id:'',city:d.citylist,only:false});render()}
 else if(d.pin){Object.assign(s,zero(),{view:'map',mode:'globe',id:'',pin:d.pin,arc:'',only:false});render()}
 else if(d.rel||d.maplink){
   const [a,b]=(d.rel||d.maplink).split(' ').map(i=>idx[i]);
   if(d.maplink){Object.assign(s,zero(),{view:'map',mode:'network',only:false,doc:true,sug:true})}
   openPair(between(a,b),a);
 }
 else if(d.id){choose(d.id,d.offer||'')}
 else if(d.cat!==undefined){
   s.cats=d.cat?(s.cats.includes(d.cat)?s.cats.filter(t=>t!==d.cat):[...s.cats,d.cat]):[];
   changeFilter();
 }else if(d.tag){
   if(el.closest('#details')){Object.assign(s,zero(),{view:'map',tags:[d.tag]})}
   else s.tags=s.tags.includes(d.tag)?s.tags.filter(t=>t!==d.tag):[...s.tags,d.tag];
   changeFilter();
 }else if(el.id==='operator'){s.and=!s.and;changeFilter()}
 else if(el.id==='clear'||d.reset!==undefined)reset();
 else if(el.id==='openFilter')mobile(!rail.classList.contains('open'));
 else if(['mask','apply'].includes(el.id))mobile(false);
 else if(el.id==='about')$('#guide').showModal();
 else if(el.classList.contains('close')){if(el.closest('dialog'))$('#guide').close();else choose('')}
 else if(el.id==='focusNode'){
   if(!match(idx[s.id]))Object.assign(s,zero(),{only:false});s.mode=s.view==='map'&&s.mode==='globe'?'network':'globe';s.view='map';render();if(s.mode==='network')chart.focus();
 }else if(d.pivot||d.pair){
   personQuery='';
   const [from,to='']=(d.pair||d.pivot).split(' ');
   Object.assign(s,zero(),{view:'people',from,to,id:'',only:false});mobile(false);render();
 }else if(d.fund!==undefined){s.fund=d.fund;s.id='';render()}
 else if(el.id==='swap'&&s.to){[s.from,s.to]=[s.to,s.from];s.id='';render()}
 else if(d.topic){
   Object.assign(s,zero(),{tags:[d.topic],view:d.section,track:d.topic==='IRCAM PhD'?'PhD':'',phase:'',go:'',fund:'',kind:'All',year:'All',format:d.topic==='IRCAM PhD'?'PhD':'Open Call',only:false,id:'',pin:'',arc:''});
   mobile(false);render();
 }
 else if(d.goto){
   const n=idx[s.id];Object.assign(s,zero(),{view:d.goto,q:n.name,fund:'',format:n.access[0]?.[0]||formats[0],kind:'All',year:'All',go:'',id:'',only:false});render();
 }else if(el.classList.contains('share')){
   try{await navigator.clipboard.writeText(location.href);el.textContent='Copied';setTimeout(()=>el.textContent='Copy link',1450)}
   catch{window.prompt('共有リンク',location.href)}
 }else if(d.sort){s.sort=d.sort;render()}
 else if(d.year){s.year=d.year;s.id='';render()}
 else if(d.format){s.format=d.format;s.id='';render(false,true)}
 else if(d.jump!==undefined){const card=$$('#page .route')[Number(d.jump)];if(card){$$('#page .route').forEach(el=>el.classList.toggle('arrived',el===card));page.scrollTo({top:card.offsetTop-12,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});card.querySelector('button').focus({preventScroll:true})}}
 else if(el.id==='solid'||el.id==='dotted'){
  if(el.id==='solid')s.doc=!s.doc;else s.sug=!s.sug;
  render(true,true)
 }
});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#hits,.field'))hits.hidden=true});
$('#guide').onclick=e=>{if(e.target===$('#guide')){const b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}};
document.addEventListener('change',e=>{
 const k={phase:'phase',csort:'csort',from:'from',to:'to',fsort:'fsort',city:'city',sort:'sort',rsort:'rsort',scope:'go',kind:'kind'}[e.target.id];
 if(!k)return;
 if(k==='from'||k==='to')personQuery='';
 s[k]=e.target.value;if(k==='from'&&s.from===s.to)s.to='';s.id='';if(k==='city')changeFilter();else render();
});
search.addEventListener('input',()=>{s.q=search.value;s.pin=s.arc='';s.id='';chart.reset();globe.reset();render(true);showHits()});
search.addEventListener('focus',showHits);
search.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 const top=hits.querySelector('button');
 if(e.key==='Enter'&&top&&!hits.hidden){e.preventDefault();top.click()}
 if(e.key==='ArrowDown'&&top&&!hits.hidden){e.preventDefault();top.focus()}
});
document.addEventListener('keydown',e=>{
 if($('dialog[open]')||e.target.id==='personSearch'||e.isComposing)return;
 if(e.key==='Escape'){
  if(!hits.hidden){hits.hidden=true;search.blur()}
  else if(rail.classList.contains('open'))mobile(false);
  else if(s.id||s.pin||s.arc)choose('');
  else if(filtersOn())reset();
 }
 if(e.key==='/'&&document.activeElement!==search&&!e.metaKey&&!e.ctrlKey){
  e.preventDefault();if(innerWidth<=760)mobile(true);search.focus();search.select();
 }
});
addEventListener('popstate',()=>{read();mobile(false);render(false,false,true)});
addEventListener('resize',()=>{if(innerWidth>760)mobile(false)});
read();render(true,false,true);trash.draw();
if(location.hash==='#trash'){history.replaceState(null,'',address());trash.open()}
})();
