/* Kagaz Qalam Dawaat — the emblem (the official logo artwork) with live layers on top:
   a star glow at the nib, a gold shine, and twinkling stars (one more for each day of the streak). */
window.KK = window.KK || {};
(function(){
const SPARKS = [[30,40],[36,30],[42,22],[58,24],[64,32],[70,42],[33,50],[67,52],[40,36],[61,38],[38,44],[62,46]];
KK.emblemStars = SPARKS.length;
KK.emblem = function(o){
  o = o || {};
  const n = o.stars == null ? SPARKS.length : o.stars;
  return `<div class="kq-emblem ${o.cls||""}"><img src="img/logo-emblem.jpg" alt="Kagaz Qalam Dawaat emblem: a gold pen nib rising from an open book under a night sky" draggable="false">
  <i class="kq-glow"></i><i class="kq-shine"></i>${SPARKS.slice(0,n).map((s,i)=>`<i class="kq-sp" style="left:${s[0]}%;top:${s[1]}%;--d:${(i*.41)%2.6}s"></i>`).join("")}</div>`;
};
/* small in-app mark: a gold seal cut from the user's own logo (a = seal, b = tile, c = arch; chosen in Settings) */
KK.marks = {a:["Gold seal","सुनहरी मोहर"], b:["Royal tile","शाही टाइल"], c:["Arch window","मेहराब"]};
KK.markSrc = {a:"img/kqd-mark-a.png", b:"img/kqd-mark-b.png", c:"img/kqd-mark-c.png"}; /* literal paths so the offline build can inline them */
KK.iconOf = k => { k = KK.marks[k] ? k : "a"; return `<img class="kq-icon kq-mark-${k}" src="${KK.markSrc[k]}" alt="" aria-hidden="true">`; };
KK.icon = KK.iconOf("a");
})();
