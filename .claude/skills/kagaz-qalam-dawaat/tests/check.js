const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
// usage: node check.js <track>   (examples may carry an optional Hindi source: x[4], stepEx[3])   (track = content|story|novel|film|radio|creative|poetry|copy|reels|viral|old)
const D=APP; global.window=global; const t=process.argv[2];
const req=f=>{delete require.cache[require.resolve(D+f)];require(D+f)};
try{ req("data.js"); req("data-modules.js");
 if(t==="old"){ req("data-hi.js"); const bad=[];
  for(const id of ["indian"]){const en=KK.tracks.find(x=>x.id===id).lessons, hi=KK.hi.tracks[id].lessons;
   const want={tv:8,doc:7,short:6,standup:8,indian:8}[id];
   if(en.length!==want)bad.push(id+" en lessons "+en.length+"≠"+want); if(hi.length!==en.length)bad.push(id+" hi lessons "+hi.length);
   en.forEach((l,i)=>["t","core","in","gl","ex"].forEach(k=>{if(typeof l[k]!=="string"||!l[k].trim())bad.push(`${id}[${i}].${k} en`); const H=hi[i], hv=Array.isArray(H)?H[["t","core","in","gl","ex"].indexOf(k)]:H&&H[k]; if(typeof hv!=="string"||!hv.trim())bad.push(`${id}[${i}].${k} hi`)}));}
  console.log(bad.length?"FAIL\n"+bad.join("\n"):"OK old tracks"); process.exit(bad.length?1:0);}
 req("data-mod-"+t+".js"); req("ex-"+t+".js"); const M=KK.mods[t], E=KK.stepEx[t], bad=[];
 if(M.length!==15)bad.push("modules "+M.length+"≠15"); if(!E||E.length!==M.length)bad.push("stepEx length");
 const lv={b:0,a:0,p:0};
 M.forEach((m,i)=>{lv[m.lv]++; const s=v=>typeof v==="string"&&v.trim().length>0;
  if(!(m.t&&m.t.length===2&&m.t.every(s)))bad.push(i+" t"); if(!(m.w&&m.w.length===2&&m.w.every(s)))bad.push(i+" w"); if(!(m.y&&m.y.length===2&&m.y.every(s)))bad.push(i+" y");
  if(!(m.f&&m.f.length===6&&m.f.every(s)))bad.push(i+" f"); if(!(m.l&&m.l[0].length===5&&m.l[1].length===5&&m.l.flat().every(s)))bad.push(i+" l (need 5 en + 5 hi steps)");
  if(!(m.c&&m.c[0].length===m.c[1].length&&m.c.flat().every(s)))bad.push(i+" c"); if(!(m.q&&m.q[2].length===m.q[3].length&&m.q[4]<m.q[2].length&&s(m.q[0])&&s(m.q[1])))bad.push(i+" q");
  if(!(m.x&&m.x.length>=3&&m.x.every(e=>(e.length===4||e.length===5)&&["in","gl","lo"].includes(e[0])&&e.slice(1).every(s))))bad.push(i+" x");
  if(!(m.r&&m.r.length>=2&&m.r.every(r=>r.length===3&&s(r[0])&&["free","paid"].includes(r[1])&&/^(https?:\/\/|#)/.test(r[2]))))bad.push(i+" r");
  if(E&&E[i]){ if(E[i].length!==5)bad.push(i+" stepEx count "+E[i].length); E[i].forEach((x,j)=>{if(!((x.length===3||x.length===4)&&x.every(s)))bad.push(`${i}.${j} stepEx`)});}});
 if(lv.b!==5||lv.a!==5||lv.p!==5)bad.push("levels "+JSON.stringify(lv));
 /* data-index.js (what Home and the menu use before a track's file loads) must match the modules: run `node build_index.js` after editing */
 req("data-index.js"); const ix=(KK.idx.mods||{})[t];
 if(!ix)bad.push("data-index.js has no entry: run node build_index.js"); else if(JSON.stringify(ix)!==JSON.stringify(M.map(m=>[m.lv,m.m,m.t[0],m.t[1]])))bad.push("data-index.js is out of date: run node build_index.js");
 console.log(bad.length?"FAIL\n"+bad.join("\n"):"OK "+t); process.exit(bad.length?1:0);
}catch(e){console.log("FAIL (syntax/load): "+e.message);process.exit(1)}
