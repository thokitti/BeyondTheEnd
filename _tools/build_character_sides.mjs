// Builds the Enemy, Friend and Neutral character frames (5 tiers, front and back).
// Paintings: art/approved/character-sides. Output: demo/public/art/frame/character-side-*.png
// Run: node _tools/build_character_sides.mjs [enemy|friend|neutral]   (needs playwright-core and Chrome)
// Sizes are fixed in design/frames.md. Check them afterwards with measure_character_sides.mjs.
import { chromium } from "playwright-core";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../", import.meta.url));
const V=ROOT+"art/approved/character-sides/",M=JSON.parse(fs.readFileSync(V+"cuts.json"));
// key: [picture, ring centre+radius or null, cord y range, clasp x + half width or null, clean cord x range, cord picture if another]
const X=[190,950];
const S={
"enemy-crude":["enemy-crude-2",null,[812,920],null,X],"enemy-plain":["enemy-plain-2",null,[893,947],null,X],"enemy-good":["enemy-good-2",null,[866,914],null,X],"enemy-superior":["enemy-superior-2",null,[779,827],null,X],"enemy-pristine":["enemy-flux-1",[953,155],[742,850],[723,115],[230,590]],
"friend-crude":["friend-crude-2",null,[832,916],null,[190,940]],"friend-plain":["friend-plain-1",null,[878,942],null,X],"friend-good":["friend-good-1",null,[870,920],null,X],"friend-superior":["friend-superior-2",null,[792,838],null,[230,930]],"friend-pristine":["steel-1",[931,175,100],[783,864],[576,52],[230,500]],
"neutral-crude":["neutral-crude-1",null,[790,896],null,X],"neutral-plain":["neutral-plain-2",null,[843,895],null,X],"neutral-good":["neutral-good-1",null,[898,958],null,X,"neutral-plain-1"],"neutral-superior":["neutral-superior-1",null,[782,830],null,[210,930]],"neutral-pristine":["neutral-flux-1",[986,170],[752,870],[571,62],[190,490]]};
const b=await chromium.launch({channel:"chrome",headless:true});const p=await b.newPage();
const METAL={crude:{metal:"#5b4a3c",edge:"#8a5f40",dark:"#241c17"},plain:{metal:"#6f7174",edge:"#a4a6a8",dark:"#2a2b2d"},good:{metal:"#7a6538",edge:"#b89a58",dark:"#2f2719"},superior:{metal:"#9da1a6",edge:"#eceff1",dark:"#3a3d42"}};
const GLOW={enemy:"#ff2a1c",friend:"#3f9dff",neutral:"#f4ead2"},PAINT={enemy:"#d8342a",friend:"#2b4a7d",neutral:"#8d7e5e"};
// Enemy paintings are black with a little red. The build lacquers the black red and leaves bright metal and gold alone.
// [brightness where bare metal starts, where it is fully kept, strength of the red, how much cool gray stays (tape, steel), how yellow brass is]
const LACQUER={crude:[.5,.7,1.7,1,.25],plain:[.5,.7,2.1,0,.25],good:[.5,.7,2.3,0,.14],superior:[.3,.42,2.1,0,.25],pristine:[.5,.7,2.2,0,.25]};
// Corner hardware that stays as painted: [left, top, right, bottom] in the painting.
const HARDWARE={plain:[[60,1226,134,1500],[60,1412,290,1500],[1018,1226,1100,1500],[850,1412,1100,1500]],good:[[50,30,134,182],[50,30,186,82],[1026,30,1110,182],[974,30,1110,82],[50,1354,134,1505],[50,1452,186,1505],[1026,1354,1110,1505],[974,1452,1110,1505]]};
const PRI={enemy:{metal:"#5a5450",edge:"#c9a25a",dark:"#1d1b1c"},friend:{metal:"#a9adb3",edge:"#e2e4e6",dark:"#3c4148"},neutral:{metal:"#8b8780",edge:"#cdbb8c",dark:"#2c2b2a"}};
const file=id=>V+id+".webp",url=f=>`data:image/${f.endsWith("webp")?"webp":"png"};base64,`+fs.readFileSync(f).toString("base64");
const F=(process.env.OUT||ROOT+"demo/public/art/frame")+"/",IN=ROOT+"demo/public/art/frame/",XP={enemy:["#ff2417","#ffb3a6"],friend:["#2f93ff","#c4e4ff"],neutral:["#e9d3a0","#fffaf0"]};
for(const key in S){if(process.argv[2]&&!key.startsWith(process.argv[2]))continue;const [k,tier]=key.split("-"),[id,ring,cord,clasp,clean,cordId]=S[key];const top=tier==="pristine",lit=top||tier==="superior";const T={...(top?PRI[k]:METAL[tier]),light:lit?GLOW[k]:PAINT[k],glow:top?9:lit?5:0};const res=await p.evaluate(async({k,lacquer,hardware,xp,pap,src,cordSrc,top,zone,m,ring,cord,T,clasp,clean})=>{const im=async s=>{const i=new Image();i.src=s;await i.decode();return i};const mk=()=>{const c=document.createElement("canvas");c.width=1152;c.height=1536;return [c,c.getContext("2d")]};const raw=await im(src),ci=cordSrc?await im(cordSrc):raw;let i=raw;
 if(lacquer){const [lo,hi,gain,cool,brass]=lacquer,[c0,q0]=mk();c0.width=raw.width;c0.height=raw.height;q0.drawImage(raw,0,0);const im0=q0.getImageData(0,0,c0.width,c0.height),d=im0.data,ss=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t);};
  const ramp=[[0,8,3,4],[.12,48,6,7],[.35,128,16,14],[.65,196,34,26],[1,255,128,104]];
  for(let n=0;n<d.length;n+=4){const r=d[n],g=d[n+1],b=d[n+2],l=(r*.3+g*.59+b*.11)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=mx?(mx-mn)/mx:0;
   const gold=g>b*1.18&&g>r*.58?ss(brass,brass+.17,sat)*ss(.16,.3,l):0,keep=Math.max(gold,cool*ss(-.06,.06,(b-r)/(mx+8)),ss(lo,hi,l)*(1-ss(.3,.5,sat)));if(keep>.995)continue;const X0=(n/4)%c0.width,Y0=(n/4/c0.width)|0;if(hardware.some(h=>X0>=h[0]&&X0<=h[2]&&Y0>=h[1]&&Y0<=h[3]))continue;
   const v=Math.min(1,Math.max(l,mx/255*.55)*gain);let a=0;while(a<ramp.length-2&&v>ramp[a+1][0])a++;const A=ramp[a],B=ramp[a+1],f=(v-A[0])/(B[0]-A[0]);
   for(let e=0;e<3;e++)d[n+e]=(A[e+1]+(B[e+1]-A[e+1])*f)*(1-keep)+d[n+e]*keep;}
  q0.putImageData(im0,0,0);i=c0;}const K=1.5,c=document.createElement("canvas");c.width=1152;c.height=1536;const x=c.getContext("2d");x.imageSmoothingQuality="high";x.scale(K,K);
 const L0=m.card,w0=L0[2]-L0[0]+1,h0=L0[3]-L0[1]+1,H=979,ox=17,oy=22;
 // zone: fold a wider band of the painting into the thin rail, corners scaled evenly, long sides kept
 let ri=i,l=L0[0],t=L0[1],w=w0,h=h0;
 if(zone){const c9=document.createElement("canvas"),D=1.5,W9=734*D,H9=979*D,e=50*D;c9.width=W9;c9.height=H9;const q=c9.getContext("2d");q.imageSmoothingQuality="high";const sx=[l,l+zone,l+w-zone],sw=[zone,w-2*zone,zone],sy=[t,t+zone,t+h-zone],sh=[zone,h-2*zone,zone],dx=[0,e,W9-e],dw=[e,W9-2*e,e],dy=[0,e,H9-e],dh=[e,H9-2*e,e];
  for(let a=0;a<3;a++)for(let b=0;b<3;b++)if(a!==1||b!==1)q.drawImage(i,sx[a],sy[b],sw[a],sh[b],dx[a],dy[b],dw[a],dh[b]);ri=c9;l=0;t=0;w=W9;h=H9;}
 const bt=t+h-1,s=734/w;
 // outer parts at true scale: top half from the top, bottom half from the bottom
 const tint=k==="neutral"&&top?"sepia(.45) brightness(.82)":"none";
 const rails=(x,mirror)=>{const [n,q]=mk();q.scale(K,K);q.imageSmoothingQuality="high";q.filter=tint;const cut=Math.round(H*.5),f=30;q.drawImage(ri,l,bt+1-(H-cut+f)/s,w,(H-cut+f)/s,ox,oy+cut-f,734,H-cut+f);q.filter="none";q.globalCompositeOperation="destination-in";const g=q.createLinearGradient(0,oy+cut-f,0,oy+cut);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"#000");q.fillStyle=g;q.fillRect(0,0,768,1024);
  x.filter=tint;x.drawImage(ri,l,t,w,cut/s,ox,oy,734,cut);x.filter="none";x.drawImage(n,0,0,768,1024);
  if(mirror){const [e,y]=mk();y.drawImage(x.canvas,0,0,576,1536,0,0,576,1536);x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(576,0,576,1536);x.translate(1152,0);x.scale(-1,1);x.drawImage(e,0,0);x.restore();}};
 rails(x,false);
 x.fillStyle="#0c0c0e";x.fillRect(54,164,660,28);x.drawImage(ri,l+w*.2,t,w*.6,26/s,56,164,656,26);x.fillRect(54,546,660,46);
 
 const path=(a,b,c,d,q)=>{x.beginPath();for(const [X,Y] of [[a+q,b],[c-q,b],[c,b+q],[c,d-q],[c-q,d],[a+q,d],[a,d-q],[a,b+q]])x.lineTo(X,Y);x.closePath();};
 const wins=[[56,66,604,164],[56,190,712,546],[56,592,712,968]];
 const lips=(x,wins)=>{const path=(a,b,c,d,q)=>{x.beginPath();for(const [X,Y] of [[a+q,b],[c-q,b],[c,b+q],[c,d-q],[c-q,d],[a+q,d],[a,d-q],[a,b+q]])x.lineTo(X,Y);x.closePath();};for(const [a,b,c,d] of wins){const ln=(o,w,st,bl)=>{path(a-o,b-o,c+o,d+o,11+o*.4);x.lineWidth=w;x.strokeStyle=st;x.shadowColor=bl||"transparent";x.shadowBlur=bl?T.glow:0;x.stroke();x.shadowBlur=0;};
  ln(4,10,"rgba(4,4,6,.92)");ln(7.2,1.6,T.light,T.glow?T.light:"");const g=x.createLinearGradient(a,b,c,d);g.addColorStop(0,T.edge);g.addColorStop(.35,T.metal);g.addColorStop(.7,T.dark);g.addColorStop(1,T.edge);ln(2.6,3.4,g);ln(1,1.2,"rgba(0,0,0,.8)");}};lips(x,wins);
 {const y0=549,ch=40,k=ch/(cord[1]-cord[0]),cw=(clean[1]-clean[0])*k;x.save();x.beginPath();x.roundRect(14,y0,740,ch,5);x.clip();x.fillStyle="#060607";x.fillRect(14,y0,740,ch);if(k==="enemy"&&top)x.filter="brightness(1.45) saturate(1.15)";
  for(let n=0,X=384;X<760;n++,X+=cw)for(const side of [1,-1]){x.save();x.translate(384+side*(n*cw+(n%2?cw:0)),y0);x.scale(side*(n%2?-1:1),1);x.drawImage(ci,clean[0],cord[0],clean[1]-clean[0],cord[1]-cord[0],0,0,cw+.6,ch);x.restore();}
  x.filter="none";if(clasp)x.drawImage(raw,clasp[0]-clasp[1],cord[0],clasp[1]*2,cord[1]-cord[0],384-clasp[1]*k,y0,clasp[1]*2*k,ch);
  const g=x.createLinearGradient(14,0,754,0);g.addColorStop(0,"rgba(0,0,0,.75)");g.addColorStop(.03,"rgba(0,0,0,0)");g.addColorStop(.97,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(0,0,0,.75)");x.fillStyle=g;x.fillRect(14,y0,740,ch);x.restore();}
 x.globalCompositeOperation="destination-out";x.fillStyle="#000";for(const [a,b,c,d] of wins){path(a,b,c,d,11);x.fill();}x.globalCompositeOperation="source-over";
 x.filter="none";const R=72,sr=ring?.[2]||95;x.save();x.beginPath();x.arc(668,102,R,0,7);x.clip();x.fillStyle="#0c0c0e";x.fillRect(590,20,160,170);if(ring)x.drawImage(i,ring[0]-sr,ring[1]-sr,sr*2,sr*2,668-R,102-R,R*2,R*2);else{const q=70;for(let a=0;a<4;a++)x.drawImage(ri,l+w*.3,t+4,150,40,668-R,102-R+a*36,R*2,37);const g=x.createLinearGradient(668-R,102-R,668+R,102+R);g.addColorStop(0,"rgba(255,255,255,.28)");g.addColorStop(.45,"rgba(0,0,0,.05)");g.addColorStop(1,"rgba(0,0,0,.6)");x.fillStyle=g;x.fillRect(596,30,144,144);}x.restore();
 
 // XP ring: painted housing outside, clean lips, an open groove the game fills
 const C=[668,102],disc=(x,r,st)=>{x.beginPath();x.arc(C[0],C[1],r,0,7);x.fillStyle=st;x.fill();},circ=(x,r,w,st)=>{x.beginPath();x.arc(C[0],C[1],r,0,7);x.lineWidth=w;x.strokeStyle=st;x.stroke();};
 const met=x=>{const g=x.createConicGradient(-.9,C[0],C[1]);[[0,T.edge],[.14,T.metal],[.3,T.dark],[.5,T.metal],[.62,T.edge],[.8,T.dark],[1,T.edge]].forEach(q=>g.addColorStop(...q));return g;};
 disc(x,66,"#0a0a0c");circ(x,71,2,"rgba(0,0,0,.7)");circ(x,63.5,4,met(x));circ(x,60.8,1.4,"rgba(0,0,0,.85)");
 x.globalCompositeOperation="destination-out";circ(x,54,11.5,"#000");x.globalCompositeOperation="source-over";
 const wg=x.createRadialGradient(C[0],C[1]-14,4,C[0],C[1],46);wg.addColorStop(0,"#1b1c20");wg.addColorStop(1,"#060608");disc(x,47,wg);circ(x,46.6,2.6,met(x));
 const [tr,q1]=mk();q1.scale(K,K);circ(q1,54,16,"#0c0c0f");circ(q1,58,3,"rgba(0,0,0,.9)");circ(q1,50.5,1.5,"rgba(255,255,255,.10)");
 const [ov,q2]=mk();q2.scale(K,K);circ(q2,54,14,xp[0]);q2.shadowColor=xp[1];q2.shadowBlur=9;circ(q2,54,3.4,xp[1]);q2.shadowBlur=0;
 // back: same rails, mirrored so no ring corner, one open field
 const [bk,y]=mk();y.scale(K,K);y.imageSmoothingQuality="high";rails(y,true);const bw=[[56,66,712,968]];lips(y,bw);y.globalCompositeOperation="destination-out";y.fillStyle="#000";y.beginPath();for(const [X,Y] of [[67,66],[701,66],[712,77],[712,957],[701,968],[67,968],[56,957],[56,77]])y.lineTo(X,Y);y.fill();
 const P=await im(pap),paper=()=>{const [e,z]=mk();z.scale(K,K);z.beginPath();for(const [X,Y] of [[60,34],[708,34],[738,64],[738,960],[708,990],[60,990],[30,960],[30,64]])z.lineTo(X,Y);z.clip();z.fillStyle="#d5c6a5";z.fillRect(0,0,768,1024);z.drawImage(P,0,0,768,1024);return e;};
 const small=c=>{const e=document.createElement("canvas");e.width=768;e.height=1024;const z=e.getContext("2d");z.imageSmoothingQuality="high";z.drawImage(c,0,0,768,1024);return e.toDataURL("image/png")};
 return {"xp-cut":small(c),"xp-track":small(tr),"xp-overlay":small(ov),paper:small(paper()),back:small(bk)};},{src:url(file(id)),cordSrc:cordId?url(file(cordId)):null,top,zone:({plain:112,good:112,superior:k==="friend"?80:0})[tier]||0,k,lacquer:k==="enemy"?LACQUER[tier]:null,hardware:HARDWARE[tier]||[],xp:XP[k],pap:"data:image/png;base64,"+fs.readFileSync(IN+"character-armor-pristine-back-paper.png").toString("base64"),m:M[id],ring,cord,T,clasp,clean});// Paper and ring groove are the same for every card, the ring light only differs by side.
 for(const n in res){const name=n==="paper"||n==="xp-track"?n:n==="xp-overlay"?`${k}-${n}`:`${k}-${tier}-${n}`;fs.writeFileSync(F+`character-side-${name}.png`,Buffer.from(res[n].split(",")[1],"base64"));}}
await b.close();
