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
KK.icon = `<img class="kq-icon" src="img/icon-192.jpg" alt="" aria-hidden="true">`;
})();
