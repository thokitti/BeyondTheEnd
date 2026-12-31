// Checks every character side frame against the size limits in design/frames.md.
// Run: node _tools/measure_character_sides.mjs   (needs playwright-core and Chrome)
import { chromium } from "playwright-core";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
const F=fileURLToPath(new URL("../demo/public/art/frame/", import.meta.url));const b=await chromium.launch({channel:"chrome",headless:true});const p=await b.newPage();let bad=0;
for(const s of ["enemy","friend","neutral"])for(const t of ["crude","plain","good","superior","pristine"]){const r=await p.evaluate(async u=>{const i=new Image();i.src=u;await i.decode();const c=document.createElement("canvas");c.width=768;c.height=1024;const x=c.getContext("2d");x.drawImage(i,0,0);const a=x.getImageData(0,0,768,1024).data,s=(X,Y)=>a[(Y*768+X)*4+3]>128;const med=v=>v.sort((a,b)=>a-b)[v.length>>1];const L=[],R=[],Li=[],Ri=[],T=[],B=[];
 for(let Y=230;Y<500;Y+=9){let q=0;while(!s(q,Y))q++;L.push(q);let z=767;while(!s(z,Y))z--;R.push(z);let m=384;while(!s(m,Y))m--;Li.push(m);m=384;while(!s(m,Y))m++;Ri.push(m);}
 for(let X=150;X<560;X+=9){let q=0;while(!s(X,q))q++;T.push(q);let z=1023;while(!s(X,z))z--;B.push(z);}
 const l=med(L),r=med(R),w=r-l+1,h=med(B)-med(T)+1;return {rails:[med(Li)-l+1,r-med(Ri)+1],pic:(med(Ri)-med(Li)-1)/w,ratio:w/h};},"data:image/png;base64,"+fs.readFileSync(F+`character-side-${s}-${t}-xp-cut.png`).toString("base64"));const ok=r.pic>.885&&Math.abs(r.ratio-.75)<.012;if(!ok)bad++;console.log(s,t,r.rails.join("/"),(r.pic*100).toFixed(1)+"%",r.ratio.toFixed(3),ok?"ok":"FAIL");}
console.log("failed:",bad);await b.close();process.exitCode=bad?1:0;
