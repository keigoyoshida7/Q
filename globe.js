'use strict';
/* Orthographic projection. Only public cities and country anchors are drawn.
   Cross-city arcs group cited credits. Each constituent record stays selectable. */
class Globe {
 constructor(canvas,openPlace,openArc,clear){
  const ctx=canvas.getContext('2d',{alpha:false}),el=id=>document.getElementById(id);
  const D=Math.PI/180,P=Math.PI,TAU=2*P,limit=(v,a,b)=>Math.max(a,Math.min(b,v));
  const face=getComputedStyle(document.documentElement).getPropertyValue('--serif');
  const {a:earthRadius,e2,height,smooth}=QGeoid;
  let amplified=false;
  // Geodetic coordinates: the geoid height is a distance along the ellipsoid normal.
  function unit(phi,lambda){
   const s=Math.sin(phi*D),c=Math.cos(phi*D),N=1/Math.sqrt(1-e2*s*s);
   const h=(amplified?5000*smooth(phi,lambda):height(phi,lambda))/earthRadius;
   const r=(N+h)*c;
   return [r*Math.sin(lambda*D),(N*(1-e2)+h)*s,r*Math.cos(lambda*D)];
  }
  const norm=v=>Math.hypot(...v);
  const direction=([x,y,z])=>[Math.asin(y/norm([x,y,z]))/D,Math.atan2(x,z)/D];
  const lines=(a,b)=>{
   const out=[];let cos=limit(a.reduce((s,k,i)=>s+k*b[i],0)/(norm(a)*norm(b)),-1,1),angle=Math.acos(cos);
   for(let i=0;i<=42;i++){
    const t=i/42,c=Math.sin((1-t)*angle),d=Math.sin(t*angle);
    const v=a.map((x,j)=>c*x+d*b[j]),size=((1-t)*norm(a)+t*norm(b)+Math.min(.22,angle*.18)*Math.sin(t*P))/(norm(v)||1);
    out.push(v.map(x=>x*size));
   }return out;
  };
  let base,grid;
  function makeLand(){
  base=EARTH.map(([name,jp,lng,lat,rank,rings])=>({name,jp,rank,p:unit(lat,lng),rings:rings.map(r=>{
   const a=[];for(let i=0;i<r.length;i+=2)a.push(unit(r[i+1]/100,r[i]/100));return a;
  })}));
  grid=[];
  for(let lat=-75;lat<=75;lat+=15)grid.push(Array.from({length:181},(_,i)=>unit(lat,i*2)));
  for(let lng=0;lng<360;lng+=15)grid.push(Array.from({length:91},(_,i)=>unit(i*2-90,lng)));
  }
  makeLand();
  // Trace the projected outer edge as a function of screen angle. In relief mode
  // sample surrounding rays too: elevated portions can extend past the horizon.
  const count=720,inc=TAU/count,limb=new Float64Array(count);
  const angX=limb.map((_,i)=>Math.cos(i*inc)),angY=limb.map((_,i)=>Math.sin(i*inc));
  const offsets=Array.from({length:27},(_,i)=>[Math.cos((i-13)*2*D),Math.sin((i-13)*2*D)]);
  let lastShape='';
  function traceLimb(sf,cf){
   const key=lat+'/'+lng+'/'+amplified;
   if(lastShape===key)return;
   lastShape=key;
   const ratio=e2/(1-e2);
   for(let i=0;i<count;i++){
    const u=angX[i],v=-angY[i];
    if(!amplified){
     const b2=1-e2*cf*cf;
     const r=1/Math.sqrt(u*u+v*v/b2);
     const phi=Math.asin(limit(r*v*cf/b2,-1,1))/D;
     limb[i]=r+height(phi,lng+Math.atan2(u,-v*sf/b2)/D)/earthRadius;
     continue;
    }
    let peak=0;
    for(const [c,s] of offsets){
     const y=limit(v*c*cf+s*sf,-1,1);
     const phi=Math.atan2(y,Math.sqrt(1-y*y)*(1-e2))/D;
     const lambda=lng+Math.atan2(u*c,s*cf-v*c*sf)/D;
     const r=1/Math.sqrt(1+ratio*y*y)+5000*smooth(phi,lambda)/earthRadius;
     peak=Math.max(peak,r*c);
    }
    limb[i]=peak;
   }
  }
  function horizon(a){
   const t=(a/ inc+count)%count,i=Math.floor(t),f=t-i;
   return limb[i]*(1-f)+limb[(i+1)%count]*f;
  }
  function edgePath(){
   ctx.beginPath();
   for(let i=0;i<count;i++){
    const r=R*limb[i];ctx.lineTo(cx+r*angX[i],cy+r*angY[i]);
   }ctx.closePath();
  }
  function alongLimb(start,end){
   const arc=Math.atan2(Math.sin(end-start),Math.cos(end-start));
   const n=Math.max(1,Math.ceil(Math.abs(arc)/inc));
   for(let i=0;i<=n;i++){
    const a=start+arc*i/n,r=R*horizon(a);
    ctx.lineTo(cx+r*Math.cos(a),cy+r*Math.sin(a));
   }
  }
  let W=0,H=0,cx=0,cy=0,R=0,scale=1,lng=29,lat=58,active=false,frame=0,spin=false,prev=0,drag=false;
  let before=null,places=[],arcs=[],points=[],strokes=[],hot=null,focus='',peer='',old='',spot='',route='',pair=null;
  const paint=()=>{if(active&&!frame)frame=requestAnimationFrame(draw)};
  function resize(){
   if(!active)return;
   const b=canvas.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2);
   W=b.width;H=b.height;if(!W||!H)return;
   canvas.width=Math.round(W*dp);canvas.height=Math.round(H*dp);ctx.setTransform(dp,0,0,dp,0,0);paint();
  }
  new ResizeObserver(resize).observe(canvas);
  function status(){el('scale').textContent=Math.round(scale*100)+'%';el('spin').setAttribute('aria-pressed',String(spin))}
  function restore(){before=null;spin=false;lng=29;lat=58;scale=1;hot=null;if(active)status();paint()}
  this.reset=restore;
  const presets={world:[58,29,1],europe:[50,9,3.05],asia:[35,122,2.1],america:[17,-75,1.25],south:[-21,139,1.65]};
  this.region=k=>{if(!presets[k])return;[lat,lng,scale]=presets[k];spin=false;status();paint()};
  this.set=(nodes,links,person,edge,area,join,doc,sug,show,city,relief)=>{
   if(amplified!==relief){amplified=relief;makeLand()}
   const entering=show&&!active;active=show;hot=null;
   if(!show){spin=false;return}
   el('tooltip').hidden=true;
   spot=area;route=join;pair=edge;
   const markers=new Map(),group=new Map();
   const primary=n=>n.loc.find(k=>k===city&&Object.hasOwn(PLACES,k))||n.loc.find(k=>Object.hasOwn(PLACES,k));
   focus=person?primary(person):'';peer=edge?primary(person===edge.a?edge.b:edge.a):'';
   for(const n of nodes)for(const k of n.loc){
    if(!Object.hasOwn(PLACES,k)||(city&&city!==k))continue;
    const [x,y,c,j,coarse]=PLACES[k];
    if(!markers.has(k))markers.set(k,{key:k,p:unit(x,y),lat:x,lng:y,c,j,coarse,names:[],nodes:[]});
    const m=markers.get(k);m.names.push(n.name);m.nodes.push(n);
   }
   const ids=new Set(nodes);
   for(const e of links){
    if((e.suggested?!sug:!doc)||!ids.has(e.a)||!ids.has(e.b))continue;
    const a=primary(e.a),b=primary(e.b);if(!a||!b||a===b||!markers.has(a)||!markers.has(b))continue;
    const key=[a,b].sort().join('|');
    if(!group.has(key))group.set(key,{key,a,b,geo:lines(markers.get(a).p,markers.get(b).p),links:[],special:false});
    const g=group.get(key);g.links.push(e);if(e===edge||(!edge&&person&&(e.a===person||e.b===person)))g.special=true;
   }
   places=[...markers.values()];arcs=[...group.values()];
   for(const g of arcs){
    g.suggested=g.links.every(e=>e.suggested);
    if(!focus&&((spot&&(g.a===spot||g.b===spot))||g.key===route))g.special=true;
   }
   const main=spot||focus||city||(!route&&places.length===1?places[0]?.key:'');
   const k=main+'_'+peer+'_'+route;
   // Keep the visitor's view, including a manual rotation, when the card closes.
   if(entering)before=null;
   if(!entering&&(person||spot||route)&&!before)before=[lat,lng,scale];
   if(!entering&&before&&!person&&!spot&&!route){
    [lat,lng,scale]=before;before=null;spin=false;
   }else if(k!==old||entering){
    spin=false;
    if(route||main&&peer&&main!==peer){
     const [a,b]=route?route.split('|'):[main,peer];
     if(PLACES[a]&&PLACES[b]){
      const u=unit(...PLACES[a].slice(0,2)),v=unit(...PLACES[b].slice(0,2));
      [lat,lng]=direction(u.map((x,i)=>x+v[i]));
      scale=limit(1.28/Math.max(.12,norm(u.map((x,i)=>x-v[i]))),1,4.2);
     }
    }else if(PLACES[main]){[lat,lng]=PLACES[main];scale=person||spot?Math.max(1.55,Math.min(4,scale)):2.1}
    else if(entering||!places.length)restore();
    else if(places.length&&!places.some(m=>Math.abs(m.lng-lng)<72)){lat=places[0].lat;lng=places[0].lng;scale=1}
   }
   old=k;status();resize();
  };
  function draw(now){
   frame=0;if(!active||!W||!H)return;
   if(spin&&!hot&&!touches.size){lng+=Math.min(45,now-prev)*.003;paint()}
   prev=now;
   const tiny=H<355,phone=W<570,pad=tiny?35:phone?76:63;
   cx=W/2;cy=H/2+(tiny?0:phone?-4:0);
   R=Math.max(50,Math.min(W*(phone?.441:.426),(H-pad*2)/2))*scale;
   const sl=Math.sin(lng*D),cl=Math.cos(lng*D),sf=Math.sin(lat*D),cf=Math.cos(lat*D);
   traceLimb(sf,cf);
   function project([x,y,z]){let u=x*sl+z*cl;return [cx+R*(x*cl-z*sl),cy-R*(y*cf-u*sf),y*sf/(1-e2)+u*cf]}
   const disc=(x,y,r,fill,stroke,w=1)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}};
   ctx.fillStyle='black';ctx.fillRect(0,0,W,H);
   const ocean=ctx.createRadialGradient(cx-R*.18,cy-R*.22,R*.2,cx,cy,R);
   ocean.addColorStop(0,'#0a0a0a');ocean.addColorStop(.82,'#070707');ocean.addColorStop(1,'#121212');
   ctx.save();edgePath();ctx.fillStyle=ocean;ctx.fill();ctx.clip();
   // When a ring passes behind the globe, follow the limb to its next visible vertex.
   const countries=new Set(places.map(m=>m.c));
   for(const land of base){
    ctx.fillStyle=countries.has(land.name)?'#222':'#141414';ctx.strokeStyle='#6b6b6b';ctx.lineWidth=.48;
    for(const ring of land.rings){
     const v=ring.map(project),i0=v.findIndex(p=>p[2]>=0);if(i0<0)continue;
     let hidden=false,theta=0;
     ctx.beginPath();ctx.moveTo(v[i0][0],v[i0][1]);
     for(let i=1;i<=v.length;i++){
      let p=v[(i+i0)%v.length],a=v[(i+i0-1)%v.length];
      if((p[2]<0)!==(a[2]<0)){
       const t=a[2]/(a[2]-p[2]),x=a[0]+(p[0]-a[0])*t,y=a[1]+(p[1]-a[1])*t;
       const ang=Math.atan2(y-cy,x-cx);
       if(!hidden){theta=ang;ctx.lineTo(x,y)}
       else{alongLimb(theta,ang)}
       hidden=!hidden;
      }
      if(p[2]>=0)ctx.lineTo(p[0],p[1]);
     }
     ctx.closePath();ctx.fill();ctx.stroke();
    }
   }
   ctx.strokeStyle='#ffffff20';ctx.lineWidth=.55;
   for(const seg of grid){
    ctx.beginPath();let open=false;
    for(const pt of seg){const [x,y,z]=project(pt);if(z<0){open=false;continue}if(!open)ctx.moveTo(x,y);else ctx.lineTo(x,y);open=true}
    ctx.stroke();
   }
   ctx.restore();edgePath();ctx.strokeStyle="#8c8c8c";ctx.lineWidth=.68;ctx.stroke();
   const visible=places.map(m=>{const [x,y,z]=project(m.p);return {...m,x,y,z}}).filter(m=>m.z>0&&m.x>=1&&m.x<W-1&&m.y>18&&m.y<H-18);
   const boxes=[[W-(phone?53:44),H-235,56,188]],overlap=(x,y,w,h)=>boxes.some(([a,b,c,d])=>x<a+c&&x+w>a&&y<b+d&&y+h>b);
   const highlighted=g=>hot?(hot.links?hot.key===g.key:[g.a,g.b].includes(hot.key)):g.special;
   const strong=m=>m.key===spot||m.key===focus||m.key===peer||m.key===hot?.key||route.split('|').includes(m.key)||hot?.a===m.key||hot?.b===m.key;
   strokes=[];points=[];
   for(const g of arcs.slice().sort((a,b)=>Number(highlighted(a))-Number(highlighted(b)))){
    const lit=highlighted(g),dim=!!(spot||focus||route||hot)&&!lit;
    ctx.strokeStyle=lit?'#fff':dim?'#ffffff18':g.suggested?'#ffffff3d':'#ffffff90';
    ctx.lineWidth=lit?1.45:Math.min(1,.48+g.links.length*.09);
    ctx.setLineDash(g.suggested?[3,4]:[]);ctx.beginPath();let last=null;
    for(const pt of g.geo){
     const [x,y,z]=project(pt);
     if(z<0&&Math.hypot(x-cx,y-cy)<R*horizon(Math.atan2(y-cy,x-cx))){last=null;continue}
     if(last){ctx.lineTo(x,y);strokes.push([last[0],last[1],x,y,g])}else ctx.moveTo(x,y);
     last=[x,y];
    }
    ctx.stroke();ctx.setLineDash([]);
   }
   const chosen=m=>m.key===spot||m.key===focus||m.key===peer||route.split('|').includes(m.key);
   const overview=scale<1.42&&places.length>18;
   const featured=['Tokyo','Berlin','London','Paris','Montréal','Seoul','Amsterdam','Barcelona','Linz','Helsinki','Venice','Sharjah','Frankfurt','Oslo','Bauru','Toronto','Vienna','Shanghai','Detroit'];
   const priority=m=>chosen(m)?500:featured.includes(m.key)?100-featured.indexOf(m.key):m.coarse?-5:m.names.length;
   const order=visible.sort((a,b)=>priority(b)-priority(a)||a.key.localeCompare(b.key));
   const dotRadius=m=>chosen(m)?3.5:Math.min(3.15,1.45+Math.sqrt(m.names.length)*.41);
   for(const m of order){
    const r=dotRadius(m);
    points.push({m,x:m.x,y:m.y,r:phone?13:8});
    boxes.push([m.x-r-2,m.y-r-2,r*2+4,r*2+4]);
   }
   const top=tiny?38:phone?75:61,bot=H-(tiny?15:phone?72:58);
   if(W<=785&&!tiny)boxes.push([0,0,190,83]);
   const connected=new Set(arcs.filter(g=>g.special).flatMap(g=>[g.a,g.b]));
   const faceOf=fs=>fs+'px '+face;
   const room=(x,y,w,h)=>x>=8&&x+w<W-8&&y>top&&y+h<bot&&!overlap(x-3,y-2,w+6,h+4);
   const labels=[];
   for(const m of order){
    if(!chosen(m)&&!el('names').checked)continue;
    if(!chosen(m)&&(spot||focus||route)&&!connected.has(m.key))continue;
    if(!chosen(m)&&overview&&(m.coarse||labels.length>=(phone?10:15)))continue;
    if(!chosen(m)&&tiny&&labels.length>=7)continue;
    const k=m.nodes.slice().sort((a,b)=>a.prio-b.prio)[0];
    const fs=chosen(m)?13:phone?11:12;
    const name=m.nodes.length===1&&!overview&&k.title.length<24?k.title:m.key;
    const count=m.nodes.length>1?String(m.nodes.length):'';
    const second=overview&&phone&&m.nodes.length<6?'':!m.coarse&&name!==m.key?m.key:!m.coarse&&k.title!==name&&k.title.length<=18?k.title:'';
    ctx.font=faceOf(fs);const w1=ctx.measureText(name).width;
    ctx.font=faceOf(9);const w2=count?ctx.measureText(count).width+5:0;
    let slot=null;
    const right=m.x>cx;
    for(const subtitle of second&&!tiny?[second,'']:['']){
     const w=Math.ceil(Math.max(w1+w2,ctx.measureText(subtitle).width)),h=fs+2+(subtitle?12:0);
     const g=dotRadius(m)+5,dirs=right?[1,-1]:[-1,1];
     const opts=[];
     for(const d of [g,g+13,g+27,g+43,g+62]){
      for(const s of dirs)opts.push([s===1?d:-d-w,-h/2]);
      opts.push([-w/2,-d-h],[-w/2,d]);
      for(const s of dirs)for(const t of [-1,1])opts.push([s>0?d*.78:-d*.78-w,t>0?d*.78:-d*.78-h]);
      if(d>g+12&&subtitle&&!chosen(m)&&m.names.length<3)break;
      if(d>g+25&&!chosen(m)&&(m.names.length<3||phone))break;
     }
     for(const [u,v] of opts){
      const x=m.x+u,y=m.y+v;
      if(!room(x,y,w,h))continue;
      slot={x,y,w,h,subtitle};break;
     }
     if(slot)break;
    }
    if(!slot)continue;
    const {x,y,w,h}=slot;
    boxes.push([x-3,y-2,w+6,h+4]);points.push({m,x:x-4,y:y-3,w:w+8,h:h+6});
    labels.push({...slot,m,name,count,fs,w1});
   }
   for(const {x,y,w,h,m} of labels){
    const ex=limit(m.x,x-3,x+w+3),ey=limit(m.y,y,y+h);
    if(Math.hypot(ex-m.x,ey-m.y)<8)continue;
    ctx.strokeStyle=strong(m)?'#eee':'#aaa';ctx.lineWidth=.48;
    ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(ex,ey);ctx.stroke();
   }
   for(const m of order.slice().reverse()){
    const r=strong(m)?3.5:dotRadius(m);
    disc(m.x,m.y,r+1,'#000');disc(m.x,m.y,r,m.coarse?'#171717':'#fff',m.coarse?'#eee':null,.85);
    if(strong(m))disc(m.x,m.y,r+3.7,null,'#fff',.7);
   }
   ctx.textAlign='left';ctx.textBaseline='middle';
   for(const {x,y,w,h,m,name,subtitle,count,fs,w1} of labels){
    const line=y+fs/2+1;
    ctx.fillStyle=strong(m)?'#000e':'#000c';ctx.fillRect(x-3,y-1,w+6,h+2);
    ctx.font=faceOf(fs);ctx.fillStyle=hot&&!strong(m)?'#a7a7a7':'#fff';ctx.fillText(name,x,line);
    ctx.font=faceOf(9);ctx.fillStyle=strong(m)?'#fff':'#b7b7b7';
    if(count)ctx.fillText(count,x+w1+4,line-2);
    if(subtitle)ctx.fillText(subtitle,x,line+12);
   }
   ctx.font=faceOf(phone?8.5:9.5);ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#9b9b9b';
   for(const a of base){
    if(tiny)break;
    const [x,y,z]=project(a.p);
    if(z<.31||x<10||x>W-10||y<top||y>bot||a.rank>(scale>1.7?3.6:1.7))continue;
    const name=({"People's Republic of China":"CHINA","United States of America":"USA"}[a.name]||a.name.toUpperCase()),w=ctx.measureText(name).width;
    if(x<w/2+6||x>W-w/2-6||overlap(x-w/2-6,y-9,w+12,18))continue;
    boxes.push([x-w/2-6,y-9,w+12,18]);ctx.fillText(name,x,y);
   }
   if(!places.length){ctx.font='14px serif';ctx.fillStyle='white';ctx.fillText('Online　/　地理情報なし',cx,cy)}
  }

  function hit(x,y,touch=false){
   let near=null,best=1e9;
   for(const p of points){
    if(p.w){if(x>p.x&&x<p.x+p.w&&y>p.y&&y<p.y+p.h)return p.m}
    else{const d=Math.hypot(p.x-x,p.y-y);if(d<p.r&&d<best){best=d;near=p.m}}
   }
   if(near)return near;
   best=(touch?12:6)**2;
   for(const [x1,y1,x2,y2,g] of strokes){
    const dx=x2-x1,dy=y2-y1;
    const t=limit(((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy||1),0,1);
    const d=(x-x1-dx*t)**2+(y-y1-dy*t)**2;
    if(d<best){best=d;near=g}
   }
   return near;
  }
  function zoom(k){scale=limit(scale*k,.8,13);status();paint()}
  const pos=e=>{const b=canvas.getBoundingClientRect();return [e.clientX-b.x,e.clientY-b.y]};
  const touches=new Map();let start,pressed,dist=0,oldPos;
  const hide=()=>{hot=null;el('tooltip').hidden=true;paint()};
  el('names').addEventListener('change',paint);
  canvas.onpointerdown=e=>{
   if(e.button>0)return;
   const xy=pos(e);touches.set(e.pointerId,xy);canvas.setPointerCapture(e.pointerId);
   drag=touches.size>1;dist=0;oldPos=start=xy;pressed=hit(...xy,e.pointerType==='touch');hide();
   canvas.style.cursor='grabbing';
  };
  canvas.onpointermove=e=>{
   const [x,y]=pos(e);
   if(touches.has(e.pointerId)){
    touches.set(e.pointerId,[x,y]);
    if(touches.size===2){
     const [a,b]=[...touches.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);
     if(dist>0&&d>0)zoom(d/dist);dist=d;drag=true;
    }else if(drag||Math.hypot(x-start[0],y-start[1])>4){
     const u=1/(Math.max(R,40)*D);drag=true;lng-=(x-oldPos[0])*u;lat=limit(lat+(y-oldPos[1])*u,-89.9,89.9);paint();
    }
    oldPos=[x,y];if(spin){spin=false;status()}return;
   }
   if(e.pointerType==='touch')return;
   const m=hit(x,y),tip=el('tooltip');
   if(hot?.key!==m?.key){hot=m;paint()}
   canvas.style.cursor=m?'pointer':'grab';
   tip.hidden=!m||(!m.links&&points.some(it=>it.w&&it.m.key===m.key));
   if(tip.hidden)return;
   tip.textContent=m.links?m.a+' — '+m.b:m.key+' · '+m.j;
   tip.style.left=limit(x+15,5,W-tip.offsetWidth-6)+'px';tip.style.top=(y>tip.offsetHeight+28?y-tip.offsetHeight-14:y+15)+'px';
  };
  canvas.onpointerup=e=>{
   if(!touches.has(e.pointerId))return;
   touches.delete(e.pointerId);
   if(touches.size){oldPos=[...touches.values()][0];drag=true;return}
   canvas.style.cursor='grab';hide();
   if(!drag){
    if(pressed?.links)openArc(pressed);
    else if(pressed)openPlace(pressed);
    else clear();
   }
   pressed=null;
  };
  canvas.onpointercancel=e=>{touches.delete(e.pointerId);drag=true;pressed=null;hide()};
  canvas.onpointerleave=hide;
  canvas.onwheel=e=>{e.preventDefault();hide();zoom(Math.exp(-e.deltaY*(e.ctrlKey?.009:.0016)))};
  canvas.onkeydown=e=>{
   if(e.key.startsWith('Arrow')){
    e.preventDefault();lng+=(e.key==='ArrowRight'?9:e.key==='ArrowLeft'?-9:0)/scale;
    lat=limit(lat+(e.key==='ArrowUp'?8:e.key==='ArrowDown'?-8:0)/scale,-89,89);paint();
   }else if(['+','='].includes(e.key))zoom(1.35);else if(e.key==='-')zoom(1/1.35);else if(e.key==='0')restore()
  };
  for(const [key,fn] of Object.entries({zoomIn:()=>zoom(1.38),zoomOut:()=>zoom(1/1.38),spin:()=>{spin=!spin;status();paint()},recenter:()=>{clear();restore()}})){
   const button=el(key),network=button.onclick;
   button.onclick=()=>active?fn():network();
  }
 }
}
