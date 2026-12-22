const APP=process.env.APP_DIR||require("path").resolve(__dirname,"../../../../kathakaar")+"/"; const SHOTS=process.env.SHOTS||require("os").tmpdir()+"/kqd-shots/"; require("fs").mkdirSync(SHOTS,{recursive:true});
global.window=global;for(const f of ["data.js","data-modules.js","data-mod-"+process.argv[2]+".js"]) require(APP+f);
KK.mods[process.argv[2]].forEach((m,i)=>{console.log(`#${i} [${m.lv}] ${m.t[0]}`);m.l[0].forEach((s,j)=>console.log(` ${j}. ${s.slice(0,110)}`))});
