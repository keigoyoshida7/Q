'use strict';
/* Orthographic projection. Only public cities and country anchors are drawn.
   Cross-city arcs group cited credits. Each constituent record stays selectable. */
class Globe {
 constructor(canvas,openPlace,openArc,clear){
  const ctx=canvas.getContext('2d',{alpha:false}),el=id=>document.getElementById(id);
  const D=Math.PI/180,P=Math.PI,TAU=2*P,limit=(v,a,b)=>Math.max(a,Math.min(b,v));
  const unit=(lat,lon,h=1)=>[h*Math.cos(lat*D)*Math.sin(lon*D),h*Math.sin(lat*D),h*Math.cos(lat*D)*Math.cos(lon*D)];
  const norm=v=>Math.hypot(...v);
  const direction=([x,y,z])=>[Math.asin(y/norm([x,y,z]))/D,Math.atan2(x,z)/D];
  const lines=(a,b)=>{
   const out=[];let cos=limit(a.reduce((s,k,i)=>s+k*b[i],0),-1,1),angle=Math.acos(cos);
   for(let i=0;i<=42;i++){
    const t=i/42,c=Math.sin((1-t)*angle),d=Math.sin(t*angle);
    const v=a.map((x,j)=>c*x+d*b[j]),size=(1+Math.min(.22,angle*.18)*Math.sin(t*P))/(norm(v)||1);
    out.push(v.map(x=>x*size));
   }return out;
  };
  const base=EARTH.map(([name,jp,lng,lat,rank,rings])=>({name,jp,rank,p:unit(lat,lng),rings:rings.map(r=>{
   const a=[];for(let i=0;i<r.length;i+=2)a.push(unit(r[i+1]/100,r[i]/100));return a;
  })}));
  const grid=[];
  for(let lat=-75;lat<=75;lat+=15)grid.push(Array.from({length:181},(_,i)=>unit(lat,i*2)));
  for(let lng=0;lng<360;lng+=15)grid.push(Array.from({length:91},(_,i)=>unit(i*2-90,lng)));
  let W=0,H=0,cx=0,cy=0,R=0,scale=1,lng=16,lat=32,active=false,frame=0,spin=false,prev=0,drag=false;
  let places=[],arcs=[],points=[],strokes=[],hot=null,focus='',peer='',old='',spot='',route='',pair=null;
  const paint=()=>{if(active&&!frame)frame=requestAnimationFrame(draw)};
  function resize(){
   if(!active)return;
   const b=canvas.getBoundingClientRect(),dp=Math.min(devicePixelRatio||1,2);
   W=b.width;H=b.height;if(!W||!H)return;
   canvas.width=Math.round(W*dp);canvas.height=Math.round(H*dp);ctx.setTransform(dp,0,0,dp,0,0);paint();
  }
  new ResizeObserver(resize).observe(canvas);
  function status(){el('scale').textContent=Math.round(scale*100)+'%';el('spin').setAttribute('aria-pressed',String(spin))}
  function restore(){spin=false;lng=16;lat=32;scale=1;hot=null;if(active)status();paint()}
  this.reset=restore;
  const presets={world:[32,16,1],europe:[50,9,3.05],asia:[35,122,2.1],america:[44,-91,1.9],south:[-21,139,1.65]};
  this.region=k=>{if(!presets[k])return;[lat,lng,scale]=presets[k];spin=false;status();paint()};
  this.set=(nodes,links,person,edge,area,join,doc,sug,show,city)=>{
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
   if(k!==old||entering){
    spin=false;
    if(route||main&&peer&&main!==peer){
     const [a,b]=route?route.split('|'):[main,peer];
     if(PLACES[a]&&PLACES[b]){
      const u=unit(...PLACES[a].slice(0,2)),v=unit(...PLACES[b].slice(0,2));
      [lat,lng]=direction(u.map((x,i)=>x+v[i]));
      scale=limit(1.28/Math.max(.12,norm(u.map((x,i)=>x-v[i]))),1,4.2);
     }
    }else if(PLACES[main]){[lat,lng]=PLACES[main];scale=person||spot?2.6:2.1}
    else if(entering||!places.length)restore();
    else if(places.length&&!places.some(m=>Math.abs(m.lng-lng)<72)){lat=places[0].lat;lng=places[0].lng;scale=1}
   }
   old=k;status();resize();
  };
  function draw(now){
   frame=0;if(!active||!W||!H)return;
   if(spin&&!hot&&!touches.size){lng+=Math.min(45,now-prev)*.003;paint()}
   prev=now;
   const tiny=H<345,phone=W<570,pad=tiny?10:phone?65:52;
   cx=W/2;cy=H/2+(tiny?0:phone?9:4);
   R=Math.max(50,Math.min(W*(phone?.456:.393),(H-pad*2)/2))*scale;
   const sl=Math.sin(lng*D),cl=Math.cos(lng*D),sf=Math.sin(lat*D),cf=Math.cos(lat*D);
   function project([x,y,z]){let u=x*sl+z*cl;return [cx+R*(x*cl-z*sl),cy-R*(y*cf-u*sf),y*sf+u*cf]}
   const disc=(x,y,r,fill,stroke,w=1)=>{ctx.beginPath();ctx.arc(x,y,r,0,TAU);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}};
   ctx.fillStyle='black';ctx.fillRect(0,0,W,H);
   const ocean=ctx.createRadialGradient(cx-R*.18,cy-R*.22,R*.2,cx,cy,R);
   ocean.addColorStop(0,'#0a0a0a');ocean.addColorStop(.83,'#070707');ocean.addColorStop(1,'#151515');
   disc(cx,cy,R,ocean,'#797979',.85);
   if(scale<1.2)disc(cx,cy,R+3,null,'#333',.45);
   ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,TAU);ctx.clip();
   // When a ring passes behind the globe, follow the limb to its next visible vertex.
   const countries=new Set(places.map(m=>m.c));
   for(const land of base){
    ctx.fillStyle=countries.has(land.name)?'#242424':'#171717';ctx.strokeStyle='#686868';ctx.lineWidth=.55;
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
       else{ctx.arc(cx,cy,R,theta,ang,Math.sin(ang-theta)<0)}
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
   ctx.restore();
   const visible=places.map(m=>{const [x,y,z]=project(m.p);return {...m,x,y,z}}).filter(m=>m.z>0&&m.x>=1&&m.x<W-1&&m.y>18&&m.y<H-18);
   const boxes=[],overlap=(x,y,w,h)=>boxes.some(([a,b,c,d])=>x<a+c&&x+w>a&&y<b+d&&y+h>b);
   const margin=phone?15:17;
   const highlighted=g=>hot?(hot.links?hot.key===g.key:[g.a,g.b].includes(hot.key)):g.special;
   const strong=m=>m.key===spot||m.key===focus||m.key===peer||m.key===hot?.key||route.split('|').includes(m.key)||hot?.a===m.key||hot?.b===m.key;
   strokes=[];points=[];
   for(const g of arcs.slice().sort((a,b)=>Number(highlighted(a))-Number(highlighted(b)))){
    const lit=highlighted(g),dim=!!(spot||focus||route||hot)&&!lit;
    ctx.strokeStyle=lit?'#fff':dim?'#ffffff22':g.suggested?'#ffffff52':'#ffffff86';
    ctx.lineWidth=lit?1.75:Math.min(1.4,.6+g.links.length*.12);
    ctx.setLineDash(g.suggested?[3,4]:[]);ctx.beginPath();let last=null;
    for(const pt of g.geo){
     const [x,y,z]=project(pt);
     if(z<0&&Math.hypot(x-cx,y-cy)<R){last=null;continue}
     if(last){ctx.lineTo(x,y);strokes.push([last[0],last[1],x,y,g])}else ctx.moveTo(x,y);
     last=[x,y];
    }
    ctx.stroke();ctx.setLineDash([]);
   }
   const label=m=>m.key;
   const order=visible.sort((a,b)=>Number(strong(b))-Number(strong(a))||b.names.length-a.names.length||a.key.localeCompare(b.key));
   for(const m of order){
    const r=strong(m)?5:Math.min(4.3,1.75+Math.sqrt(m.names.length)*.67);
    disc(m.x,m.y,r+1.1,'#000');disc(m.x,m.y,r,m.coarse?'#171717':'#fff',m.coarse?'#ddd':null,.8);
    if(strong(m)||m.names.length>=6)disc(m.x,m.y,r+2.8,null,strong(m)?'white':'#aaa',.65);
    points.push({m,x:m.x,y:m.y,r:phone?14:8});boxes.push([m.x-r-3,m.y-r-3,r*2+6,r*2+6]);
   }
   const top=tiny?25:phone?73:55,bot=H-(tiny?16:phone?75:61);
   const outside=scale<=1.24&&!tiny;
   if(outside){
    const count=Math.max(2,Math.min(7,Math.floor((bot-top)/(phone?42:48))));
    const chosen=order.filter(m=>!m.coarse||strong(m)||order.length<5).slice(0,count*2);
    chosen.sort((a,b)=>a.x-b.x);
    const split=limit(chosen.filter(m=>m.x<cx).length,Math.max(0,chosen.length-count),count);
    for(const side of [-1,1]){
     const ms=(side===-1?chosen.slice(0,split):chosen.slice(split)).sort((a,b)=>a.y-b.y);
     const dx=Math.max(margin,Math.min(65,(W-2*R)*.09)),anchor=side===-1?dx:W-dx;
     for(let i=0;i<ms.length;i++){
      const m=ms[i],y=top+(bot-top)*(i+.5)/ms.length;
      const title=label(m),sub=m.c.toUpperCase()+'  ·  '+m.names.length;
      ctx.textAlign=side===-1?'left':'right';ctx.textBaseline='alphabetic';
      const fs=phone?13.5:W<750?15:18;
      ctx.font=fs+'px "Times New Roman",serif';const wi=Math.max(ctx.measureText(title).width,Math.min(115,sub.length*(phone?4.8:5.55)));
      const tx=side===-1?anchor:anchor-wi;const end=anchor-side*(wi+8);
      if(!phone||Math.abs(m.y-y)>12||Math.abs(m.x-end)>15){
       ctx.beginPath();ctx.moveTo(m.x,m.y);ctx.lineTo(end-side*10,y);ctx.lineTo(end,y);
       ctx.strokeStyle=strong(m)?'#fff':'#999b';ctx.lineWidth=strong(m)?1:.5;ctx.stroke();
      }
      ctx.shadowColor='#000';ctx.shadowBlur=5;ctx.lineWidth=3;ctx.strokeStyle='#000c';ctx.strokeText(title,anchor,y-2);
      ctx.fillStyle='#fff';ctx.fillText(title,anchor,y-2);
      ctx.font=(phone?8:9.5)+'px Menlo,monospace';ctx.strokeText(sub,anchor,y+11);ctx.fillStyle='#c3c3c3';ctx.fillText(sub,anchor,y+11);
      ctx.shadowBlur=0;
      points.push({m,x:tx-5,y:y-23,w:wi+12,h:40});boxes.push([tx-5,y-21,wi+12,39]);
     }
    }
   }else{
    for(const m of order){
     const title=label(m),fs=phone?14:16;
     ctx.font=fs+'px "Times New Roman",serif';ctx.textBaseline='middle';ctx.textAlign='left';
     const wi=ctx.measureText(title).width,h=fs+5,g=9;
     const options=[[g,0],[-wi-g,0],[-wi/2,-h],[-wi/2,h],[g,-h],[-g-wi,h],[g,h],[-wi-g,-h]];
     let option=options.find(([x,y])=>m.x+x>margin&&m.x+x+wi<W-margin&&m.y+y>top-12&&m.y+y<bot+14&&(!overlap(m.x+x-1,m.y+y-h/2,wi+2,h)||strong(m)));
     if(!option)continue;
     let x=m.x+option[0],y=m.y+option[1];ctx.lineWidth=3.5;ctx.strokeStyle='#000';ctx.strokeText(title,x,y);
     ctx.fillStyle=strong(m)?'#fff':'#ddd';ctx.fillText(title,x,y);
     points.push({m,x:x-3,y:y-h*.5,w:wi+6,h});boxes.push([x-4,y-h*.5,wi+8,h]);
    }
   }
   ctx.font=(phone?8:10)+'px Menlo,monospace';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#acacac';
   for(const a of base){
    const [x,y,z]=project(a.p);
    if(z<.31||x<10||x>W-10||y<top||y>bot||a.rank>(scale>1.7?3.6:1.7))continue;
    const name=a.name.toUpperCase(),w=ctx.measureText(name).width;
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
   canvas.style.cursor=m?'pointer':'grab';tip.hidden=!m;
   if(!m)return;
   tip.replaceChildren(m.links?m.a+' — '+m.b:m.key+'　/　'+m.j);
   const line=document.createElement('small');
   line.textContent=m.links?(m.links[0].a.name+' × '+m.links[0].b.name+'　'+m.links[0].label+(m.links.length>1?'　ほか'+(m.links.length-1)+'件':'')):m.names.slice(0,4).join(' · ')+(m.names.length>4?'　ほか'+(m.names.length-4)+'件':'');
   tip.append(line);tip.style.left=limit(x+15,5,W-tip.offsetWidth-6)+'px';tip.style.top=(y>tip.offsetHeight+28?y-tip.offsetHeight-14:y+15)+'px';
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
  canvas.onpointercancel=e=>{touches.delete(e.pointerId);hide()};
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
