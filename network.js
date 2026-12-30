'use strict';
// A perspective projection with a hand-composed opening view. The only
// relationships drawn between markers are those in the directory.
class Network {
 constructor(c,nodes,links,select,connect){
  const ctx=c.getContext('2d',{alpha:false}),el=id=>document.getElementById(id);
  const face=getComputedStyle(document.documentElement).getPropertyValue("--serif");
  const bounds={
   ccbt:[914,348,45],ccKato:[966,253,55],ccKomiya:[999,320,-48],cc05:[932,292,101],ccTaka:[879,389,-54],ccYang:[890,314,67],shikata:[950,372,74],
   stms:[703,106,-1],colmus:[634,57,27],ed3c:[678,20,-54],edite:[737,78,43],bevil:[591,86,-66],susini:[673,62,65],ponsot:[708,38,96],esling:[759,126,80],
   aes:[874,117,55],mpiea:[780,170,-35],nrc:[850,26,33],fitch:[923,90,71],metra:[959,54,19],cms:[543,27,-40],harrison:[493,25,70],pearce:[428,88,115],qmul:[479,129,-112],reiss:[539,130,45],adapt:[644,30,-57],nmh:[759,18,34],junt:[946,175,20],jam:[298,594,-44],riken:[967,130,3],aist:[470,69,61],usp:[727,11,30],ucph:[921,29,-29],lg:[717,191,64],hisai:[980,302,35],kog:[942,489,94],aiav:[953,378,-45],miy:[964,337,2],het:[568,541,21],frlab:[733,226,35],kake:[864,476,39],actok:[984,429,-12],jsps:[880,199,24],kao:[883,509,67],flem:[817,13,-36],xambo:[570,92,47],kieran:[688,195,-25],knoop:[858,85,75],
   // x, y, depth
   nime:[630,98,65],exp:[811,444,35],pcah:[658,62,58],eva:[593,46,16],sys:[748,46,85],aims:[521,88,18],dem:[879,74,0],icm:[837,61,49],tove:[672,135,-55],pasq:[779,363,-10],mir:[593,114,-62],gra:[555,20,-46],cesc:[785,22,18],nano:[482,55,105],dav:[914,39,10],jose:[699,25,23],
   on:[232,104,55],tri:[245,320,32],dis:[397,106,-99],lb:[663,480,23],om:[113,214,-86],sim:[82,114,-60],oct:[410,267,-125],sub:[463,554,88],
   ir:[719,150,70],we:[893,184,-110],son:[554,251,170],plus:[606,178,50],ars:[837,377,32],prix:[925,416,-120],ber:[146,394,106],tes:[273,434,132],mu:[754,282,-86],jp:[815,218,-24],ven:[529,469,60],mus:[565,398,-75],dk:[325,222,88],gar:[278,163,-141],cod:[99,496,-45],ga:[760,554,-54],outer:[452,355,70],fold:[191,231,-22],180:[610,522,150],
   vf:[536,558,91],uva:[608,597,-87],ctm:[314,536,0],listen:[380,573,55],ato:[387,424,-96],kr:[336,467,-98],af:[835,522,86],nu:[899,549,-50],fil:[766,94,-30],rhi:[900,302,84],spat:[674,110,5],ref:[228,51,-54],nts:[110,303,96],trip:[36,320,-126],img:[330,40,72],per:[387,68,-86],bul:[431,39,100],ekl:[480,91,-30],
   wata:[290,268,164],nobu:[210,283,-60],dash:[196,367,-134],jeff:[254,384,9],lau:[170,83,-28],poly:[241,200,182],azu:[386,165,33],aud:[148,164,-50],fdw:[334,126,17],dj:[151,259,-141],mell:[190,156,27],call:[117,125,61],dss:[366,261,-64],doz:[366,324,105],vftl:[422,300,-100],batu:[460,216,90],hau:[313,368,86],
   ike:[638,338,113],max:[716,518,85],aut:[701,422,-151],noto:[652,565,-69],cat:[516,362,56],km:[494,413,-56],bill:[425,457,114],em:[383,503,-49],im:[453,503,44],dm:[806,294,109],ky:[837,142,-82],mari:[801,47,-64],rinko:[895,90,-23],fra:[872,243,37],hek:[929,231,-67],spa:[146,549,-40],car:[394,382,147],mark:[455,137,130],ned:[745,464,-37],char:[60,183,9],nick:[51,68,63],nik:[406,612,1],cris:[523,151,-61],ant:[578,116,37],alan:[726,327,-63],mar:[687,244,120],vin:[807,598,19],ger:[901,340,-52],tad:[598,444,30],hoor:[518,614,-72],paola:[711,53,13],abe:[802,52,140],jin:[947,128,68],jan:[261,580,12],ele:[956,233,87],ava:[686,242,55],emap:[916,330,25],thib:[896,279,85],matt:[663,608,-20],shawn:[390,224,106]
  };
  const tiers=['dk','mu','son','ars','ir','outer','180','tes','ber','ato','we','fold','ven','ctm','lb','sub','tri','ga','on','oct','gar','dis','nime','nts','jp','plus','om','cod','sim','nu','prix','exp','ike','wata','cat','hau','spat','rhi','ref','fil','vf','mus','img','trip','km','nobu','poly','uva','fdw','dash','fra','jeff','dm','azu','bul','per','ky','dss','cris','listen'];
  const short={stms:'IRCAM · STMS',ed3c:'ED3C',edite:'EDITE',cc05:'05',aes:'Aesthetics in the Plural',mpiea:'MPIEA',qmul:'QMUL',cms:'Cambridge',ucph:'UCPH',nmh:'NMH',aist:'産総研',junt:'順天堂大学',flem:'Fleming Awards',metra:'METRA',exp:'Expanded',sys:'SysMus',aims:'AIMS',mu:'MUTEK',dk:'Dekmantel',tri:'Triangle Agency',ven:'Biennale di Venezia',we:'WeSA',om:'OMNI',cod:'Codex',dss:'Dekmantel Soundsystem',uva:'UVA',rhi:'Rhizomatiks',nts:'NTS',prix:'Prix Ars',noto:'Alva Noto',outer:'Outer Agency'};
  let seed=37;
  const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296};
  const tau=2*Math.PI,normal=()=>Math.sqrt(-2*Math.log(1-random()))*Math.sin(tau*random());
  const clamp=(a,l,h)=>Math.min(h,Math.max(l,a));
  const dot=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()};
  const ring=(x,y,r)=>{ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.stroke()};
  for(const n of nodes){
   let [x,y,z]=bounds[n.id]||[500+normal()*180,325+normal()*130,normal()*70];
   n.pos=[x-500,y-325,z];
   n.prio=tiers.includes(n.id)?tiers.indexOf(n.id):100+n.i;
   n.mass=n.prio<10?1:n.prio<27?.69:n.degree>=3?.45:.22;
   n.title=short[n.id]||n.name;
   // Fine, inclined clouds give the point an identifiable silhouette at all scales.
   const angle=random()*tau,cos=Math.cos(angle),sin=Math.sin(angle),flat=.33+random()*.63;
   n.dust=[];
   const spread=(10+n.mass*39);
   for(let j=0;j<Math.round(23+n.mass*n.mass*740);j++){
    const t=random()*tau,a=(random()**1.65)*(1.1+Math.abs(normal())*.8),rad=spread*a;
    const x=Math.cos(t)*rad,y=Math.sin(t)*rad*(flat+.14*normal())+Math.sin(t*2)*rad*.12;
    n.dust.push([x*cos-y*sin,x*sin+y*cos,(normal()*.28+Math.sin(t)*.45)*rad,.3+random()**3*1.05,(.15+random()**1.7*.82)*(1-Math.min(.68,a*.28))]);
   }
  }
  const order=nodes.slice().sort((a,b)=>a.prio-b.prio);
  for(const e of links){
   const strength=e.a.mass+e.b.mass;
   e.curve=(random()-.5)*.42;
   e.tendrils=[];e.grains=[];
   if(e.suggested)continue;
   for(let j=0;j<Math.floor(3+strength*5);j++)e.tendrils.push([normal()*8,normal()*7,normal()*.042,normal()*.075,random()*.13+.04]);
   for(let j=0;j<Math.round(14+strength*74);j++)e.grains.push([random(),normal()*random(),normal()*random(),random()*.8+.35,random()*.38+.08]);
  }
  let W=0,H=0,dpr=1,scale=1,rx=0,ry=0,panX=0,panY=0,showDoc=true,showSug=true;
  let spin=false,active=true,dirty=true,live=nodes,focus=null,over=null,inspected=false,cache=new Map(),neighbours=new Set(),visualEdges=[],hoverItems=[],curves=[],selectedPair=null,filtered=false;
  let prev=0,frame=0;
  const paint=()=>{dirty=true;if(!frame&&active)frame=requestAnimationFrame(draw)};
  const zoom=(s,x=W/2,y=H/2)=>{
   const old=scale;scale=clamp(s,.55,4.8);
   panX=(panX+W/2-x)*scale/old+x-W/2;panY=(panY+H/2-y)*scale/old+y-H/2;
   el('scale').textContent=Math.round(scale*100)+'%';paint();
  };
  const setSpin=v=>{spin=v;el('spin').setAttribute('aria-pressed',v);paint()};
  function reset(){setSpin(false);rx=ry=panX=panY=0;scale=1;el('scale').textContent='100%';paint()}
  function measure(){
   const box=c.getBoundingClientRect();W=box.width;H=box.height;
   if(!W||!H)return;
   dpr=Math.min(2,window.devicePixelRatio||1);
   c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);paint();
  }
  new ResizeObserver(measure).observe(c);
  function compose(){
   cache.clear();neighbours.clear();
   let groups=live;
   visualEdges=links.filter(e=>(e.suggested?showSug:showDoc)&&live.includes(e.a)&&live.includes(e.b));
   if(focus){
    neighbours=new Set(visualEdges.filter(e=>e.a===focus||e.b===focus).map(e=>e.a===focus?e.b:e.a));
    groups=[focus,...neighbours];
   }
   filtered=live.length!==nodes.length;
   if(inspected&&focus){
    cache.set(focus,[0,0,0]);
    let ring=[...neighbours].sort((a,b)=>a.prio-b.prio);
    ring.forEach((n,i)=>{
     const a=i/Math.max(1,ring.length)*tau-Math.PI/2+.19;
     cache.set(n,[Math.cos(a)*350,Math.sin(a)*244,Math.sin(a*3)*75]);
    });
   }else if(filtered&&live.length<24){
    const sorted=order.filter(n=>live.includes(n));
    sorted.forEach((n,i)=>{
      const a=i*2.39996-.25;
      const r=live.length>1?Math.sqrt(i/(live.length-1)):0;
      cache.set(n,[365*r*Math.cos(a),248*r*Math.sin(a),n.pos[2]*.56]);
    });
   } else groups.forEach(n=>cache.set(n,n.pos));
   if(!inspected)live.forEach(n=>{if(!cache.has(n))cache.set(n,n.pos)});
   paint();
  }
  this.set=(group,n,doc,sug,visible,pair,available)=>{
   links=available;
   selectedPair=pair;
   active=visible;live=group;showDoc=doc;showSug=sug;
   if(focus!==n){reset();inspected=!!n}
   focus=n;over=null;el('tooltip').hidden=true;
   compose();if(visible)measure();
  };
  this.reset=reset;this.focus=()=>{inspected=true;reset();compose()};
  function draw(now){
   frame=0;if(!active||W<2||H<2)return;
   if(spin&&!over&&!pointers.size){ry+=Math.min(42,now-prev)*.000075;dirty=true}
   prev=now;if(spin&&!over)frame=requestAnimationFrame(draw);
   if(!dirty)return;dirty=false;
   ctx.globalAlpha=1;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
   const phone=W<590, small=H<365, tight=W/H<1;
   const vpad=inspected&&small?18:phone?47:50;
   const sx=(W-(phone?28:49))/1000,sy=Math.max(90,H-vpad*2)/650;
   const xf=clamp(sx,sy*(tight?.1:.6),sy*(small?2.5:1.35))*scale;
   const yf=clamp(sy,sx*.35,sx*3.2)*scale;
   const cx=W/2+panX-(phone?0:5),cy=H/2+panY;
   const cosY=Math.cos(ry),sinY=Math.sin(ry),cosX=Math.cos(rx),sinX=Math.sin(rx);
   const trace=over?.a?over:(!over?selectedPair:null);
   const light=trace?null:(over||focus);
   const adjacent=trace?new Set([trace.a,trace.b]):light?new Set([light,...visualEdges.filter(e=>e.a===light||e.b===light).map(e=>e.a===light?e.b:e.a)]):null;
   const hd=inspected&&focus;
   const layer=order.filter(n=>cache.has(n));
   for(let n of layer){
    const [x,y,z]=cache.get(n),x1=x*cosY-z*sinY,z1=z*cosY+x*sinY,y1=y*cosX-z1*sinX;
    const depth=z1*cosX+y*sinX,pers=1800/(1800-depth);
    n.x=cx+xf*x1*pers;n.y=cy+yf*y1*pers;n.z=depth;n.p=pers;
    n.r=(1.25+n.mass*1.18)*pers*(phone?.83:1)*Math.pow(scale,.3);
   }
   const textureScale=clamp(Math.sqrt(xf*yf),.52,2.4);
   const visible=e=>cache.has(e.a)&&cache.has(e.b);
   ctx.lineCap='round';ctx.strokeStyle='#c5c5c5';ctx.fillStyle='#fff';
   // Cubic wisps share their endpoints and direction with one real connection.
   curves=[];
   for(let e of visualEdges){
    if(!visible(e))continue;
    const a=e.a,b=e.b,x=a.x,y=a.y,dx=b.x-x,dy=b.y-y,dist=Math.hypot(dx,dy),strong=trace?e===trace:light&&(a===light||b===light);
    const amp=trace?(strong?2.6:.28):light?(strong?1.75:.16):1;
    const bend=e.curve*(hd?.38:1),u=x+dx*.31-dy*bend,v=y+dy*.31+dx*bend,h=x+dx*.7-dy*bend*.86,k=y+dy*.7+dx*bend*.86;
    curves.push({e,x,y,u,v,h,k,endX:b.x,endY:b.y});
    ctx.lineWidth=trace&&strong?1.95:strong?1.12:.68;
    ctx.globalAlpha=Math.min(.88,(e.suggested?.33:.49)*amp*(strong?1:clamp(285/dist,.45,1)));
    if(e.suggested)ctx.setLineDash([3.5,5.5]);
    ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(u,v,h,k,b.x,b.y);ctx.stroke();
    if(e.suggested){ctx.setLineDash([]);continue}
    ctx.lineWidth=.45;
    for(let [ax,ay,da,db,alpha] of e.tendrils){
     ctx.globalAlpha=alpha*amp;
     ctx.beginPath();ctx.moveTo(x,y);
     ctx.bezierCurveTo(u+ax*textureScale+dy*da,v+ay*textureScale-dx*da,h+dy*db,k-dx*db,b.x,b.y);ctx.stroke();
    }
    const width=textureScale*(6+Math.min(dist,410)*.029);
    for(let [t,jx,jy,r,alpha] of e.grains){
     let s=1-t;
     const px=x*s*s*s+3*u*s*s*t+3*h*s*t*t+b.x*t*t*t,py=y*s*s*s+3*v*s*s*t+3*k*s*t*t+b.y*t*t*t;
     ctx.globalAlpha=alpha*amp;ctx.fillRect(px+jx*width,py+jy*width,r,r);
    }
   }
   for(let n of layer){
    const bright=adjacent?(adjacent.has(n)?1:.22):1;
    const g=textureScale*(hd&&n===focus?1.36:1)*n.p;
    for(let [x,y,z,r,alpha] of n.dust){
     const dx=x*cosY-z*sinY,dy=y*cosX-(x*sinY+z*cosY)*sinX;
     ctx.globalAlpha=alpha*bright;
     ctx.fillRect(n.x+dx*g,n.y+dy*g,r,r);
    }
   }
   hoverItems=[];const taken=[];
   for(let n of layer){
    const pick=n===light||!!trace&&adjacent.has(n),bright=!adjacent||adjacent.has(n),x=n.x,y=n.y;
    if(x<-20||y<-20||x>W+20||y>H+20)continue;
    const r=pick?Math.max(3.3,n.r+.9):n.r;
    ctx.globalAlpha=bright?1:.36;ctx.fillStyle='#000';dot(x,y,r+1.5);
    ctx.fillStyle='#fff';dot(x,y,r);
    if(pick){
     ctx.strokeStyle=pick?'#fff':'#aaa';ctx.lineWidth=pick?.95:.55;
     ring(x,y,r+(pick?6:3.3));
    }
    if(bright||over){taken.push([x-r-3,y-r-4,r*2+6,r*2+8])}
    hoverItems.push({n,x,y,r:phone?15:10});
   }
   ctx.globalAlpha=1;
   const boxes=[...taken,[0,0,phone?233:280,hd&&small?0:46],[W-46,H-240,46,240],[0,H-(hd&&small?0:42),250,44]];
   const overlaps=(x,y,w,h)=>boxes.some(([u,v,a,b])=>x<u+a&&u<x+w&&y<v+b&&v<y+h);
   let drawn=0;
   const list=layer.slice().sort((a,b)=>(b===focus)-(a===focus)||a.prio-b.prio);
   for(let n of list){
    const important=!!focus&&(n===focus||neighbours.has(n));
    if(focus&&!important)continue;
    if(!el('names').checked&&n!==focus&&n!==light&&n!==trace?.a&&n!==trace?.b)continue;
    if(!important&&!filtered&&n.prio>(phone?29:60)+(scale-1)*65&&n!==light)continue;
    if(!important&&drawn>(phone?22:48)*scale&&!filtered)continue;
    if(n.x<0||n.x>W||n.y<0||n.y>H)continue;
    const primary=n.prio<11,minor=n.prio>=27;
    const fs=(phone?11:primary?12.5:11)+(n===focus?2:0)+(W>1500?1:0);
    ctx.font=fs+'px '+face;
    let title=important||filtered?n.name:n.title;
    if(ctx.measureText(title).width>W*.54)title=n.title;
    const w=ctx.measureText(title).width,h=fs+3,margin=phone?7:10,gap=n.r+7+(n===focus?5:0);
    let options=[[gap,-h*.5],[-gap-w,-h*.5],[-w*.5,-h-gap],[-w*.5,gap],[gap,-h-6],[-gap-w,-h-6],[gap,6],[-gap-w,6]];
    if(n.x>W*.68&&n!==focus)options=[options[1],options[0],...options.slice(2)];
    let position=options.map(([x,y])=>[n.x+x,n.y+y]).find(([x,y])=>x>=margin&&x+w<W-margin&&y>5&&y+h<H-5&&!overlaps(x-2,y-2,w+4,h+4));
    if(!position&&n===focus)position=[clamp(n.x-w*.5,margin,W-margin-w),n.y>H*.55?n.y-gap-h:n.y+gap];
    if(!position)continue;
    drawn++;
    const [x,y]=position;
    ctx.fillStyle='#000c';ctx.fillRect(x-3,y-1,w+6,h+2);
    boxes.push([x-4,y-3,w+8,h+6]);hoverItems.push({n,x:x-2,y:y-4,w:w+4,h:h+8});
    ctx.textAlign='left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=3.6;ctx.strokeStyle='#000e';
    ctx.globalAlpha=(over||trace)&&!adjacent.has(n)?.4:1;ctx.strokeText(title,x,y+h*.5);
    ctx.fillStyle=important||primary||filtered?'#fff':minor?'#bdbdbd':'#e2e2e2';
    ctx.fillText(title,x,y+h*.5);ctx.globalAlpha=1;
   }
  }
  const pointers=new Map();let pressed,lastX,lastY,startX,startY,moved=false,pinch=0,pan=false;
  const pos=e=>{let b=c.getBoundingClientRect();return [e.clientX-b.x,e.clientY-b.y]};
  // Use distances to sampled cubic segments so a finger can hit a thin line.
  function lineAt(x,y,wide){
    let found=null,best=(wide?13:6)**2;
    for(const c of curves){
      const {e,x:x0,y:y0,u,v,h,k,endX:x1,endY:y1}=c;
      if(x<Math.min(x0,u,h,x1)-14||x>Math.max(x0,u,h,x1)+14||y<Math.min(y0,v,k,y1)-14||y>Math.max(y0,v,k,y1)+14)continue;
      let ax=x0,ay=y0;
      const resolution=Math.max(12,Math.min(70,Math.ceil(Math.hypot(x1-x0,y1-y0)/14)));
      for(let i=1;i<=resolution;i++){
        const t=i/resolution,s=1-t,tx=s*s*s*x0+3*s*s*t*u+3*s*t*t*h+t*t*t*x1,ty=s*s*s*y0+3*s*s*t*v+3*s*t*t*k+t*t*t*y1;
        const dx=tx-ax,dy=ty-ay,len=dx*dx+dy*dy;
        const w=len?clamp(((x-ax)*dx+(y-ay)*dy)/len,0,1):0;
        const dist=(x-ax-w*dx)**2+(y-ay-w*dy)**2;
        if(dist<best){best=dist;found=e}ax=tx;ay=ty;
      }
    }
    return found;
  }
  const hit=(x,y,wide=false)=>{
    let nearest=null,min=1e9;
    for(let it of hoverItems){
     if(it.w){if(x>=it.x&&x<=it.x+it.w&&y>=it.y&&y<=it.y+it.h)return it.n}
     else{let d=Math.hypot(x-it.x,y-it.y);if(d<it.r&&d<min){min=d;nearest=it.n}}
    }return nearest||lineAt(x,y,wide);
  };
  function hide(){over=null;el('tooltip').hidden=true;paint()}
  el('names').addEventListener('change',paint);
  c.onpointerdown=e=>{
   if(e.button>1)return;
   const [x,y]=pos(e);pressed=hit(x,y,e.pointerType!=='mouse');pointers.set(e.pointerId,[x,y]);c.setPointerCapture(e.pointerId);
   lastX=startX=x;lastY=startY=y;pan=e.shiftKey||e.button===1;
   moved=pointers.size>1;pinch=0;hide();c.style.cursor='grabbing';
  };
  c.onpointermove=e=>{
   const [x,y]=pos(e);
   if(pointers.has(e.pointerId)){
    pointers.set(e.pointerId,[x,y]);
    if(pointers.size>1){
     const [a,b]=[...pointers.values()],len=Math.hypot(a[0]-b[0],a[1]-b[1]);
     if(pinch&&len)zoom(scale*len/pinch,(a[0]+b[0])/2,(a[1]+b[1])/2);
     pinch=len;moved=true;
    }else if(moved||Math.hypot(x-startX,y-startY)>4){
     moved=true;setSpin(false);
     if(pan){panX+=x-lastX;panY+=y-lastY}
     else{ry-=(x-lastX)*.005;rx+=(y-lastY)*.005}
     paint();
    }
    lastX=x;lastY=y;return;
   }
   if(e.pointerType==='touch')return;
   const n=hit(x,y),tip=el('tooltip');
   if(over!==n){over=n;paint()}
   c.style.cursor=n?'pointer':'grab';
   tip.hidden=!n||(!n.a&&hoverItems.some(it=>it.w&&it.n===n));
   if(!tip.hidden){
    tip.textContent=n.a?n.a.name+' — '+n.b.name:n.name;
    tip.style.left=clamp(x+14,5,W-tip.offsetWidth-6)+'px';tip.style.top=(y>tip.offsetHeight+18?y-tip.offsetHeight-13:y+16)+'px';
   }
  };
  c.onpointerup=e=>{
   if(!pointers.has(e.pointerId))return;
   let [x,y]=pos(e);pointers.delete(e.pointerId);
   if(pointers.size){[lastX,lastY]=[...pointers.values()][0];return}
   c.style.cursor='grab';
   if(!moved){if(pressed?.a)connect(pressed,focus);else select(pressed?.id||'')}pressed=null;
  };
  c.onpointercancel=e=>{pointers.delete(e.pointerId);hide()};
  c.onpointerleave=hide;
  c.onwheel=e=>{e.preventDefault();hide();zoom(scale*Math.exp(-e.deltaY*(e.deltaMode?.04:e.ctrlKey?.008:.0015)),...pos(e))};
  c.onkeydown=e=>{
   if(e.key.startsWith('Arrow')){
    e.preventDefault();ry+=e.key==='ArrowLeft'?.14:e.key==='ArrowRight'?-.14:0;rx+=e.key==='ArrowUp'?-.14:e.key==='ArrowDown'?.14:0;paint()
   }else if(['+','='].includes(e.key))zoom(scale*1.2);else if(e.key==='-')zoom(scale/1.2);else if(e.key==='0')reset()
  };
  el('zoomIn').onclick=()=>zoom(scale*1.23);
  el('zoomOut').onclick=()=>zoom(scale/1.23);
  el('spin').onclick=()=>setSpin(!spin);
  el('recenter').onclick=()=>{reset();if(focus)select('')};
 }
}
