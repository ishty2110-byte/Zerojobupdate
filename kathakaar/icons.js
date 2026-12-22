/* Kagaz Qalam Dawaat: hand-drawn line icons for the interface chrome.
   24×24, stroke = currentColor, so every icon takes the gold/ink colour of its place in both themes.
   Family traits: round caps, a calligraphic nib, ink drops, paper folds and a small Sitara (four-point star).
   KK.ico[name] = '<svg…>' · KK.icoFor(key, fallbackEmoji) → svg string, or the emoji if there is no icon. */
(function(){
  window.KK = window.KK || {};
  /* Sitara: concave four-point star, the only filled shape in the family */
  const st = (x, y, r) => `<path class="kq-st" fill="currentColor" stroke="none" d="M${x} ${y-r}Q${x} ${y} ${x+r} ${y}Q${x} ${y} ${x} ${y+r}Q${x} ${y} ${x-r} ${y}Q${x} ${y} ${x} ${y-r}Z"/>`;
  const dot = (x, y, r = .9) => `<circle fill="currentColor" stroke="none" cx="${x}" cy="${y}" r="${r}"/>`;
  /* upright fountain-pen nib (the logo's Qalam), tip at (x, y), height h */
  const nib = (x, y, h = 13) => { const k = h / 13;
    const P = (dx, dy) => `${+(x + dx * k).toFixed(2)} ${+(y + dy * k).toFixed(2)}`;
    return `<path d="M${P(0,0)}C${P(-2.6,3)} ${P(-4.2,5.6)} ${P(-4.2,8)}L${P(-3,13)}H${P(3,13)}L${P(4.2,8)}C${P(4.2,5.6)} ${P(2.6,3)} ${P(0,0)}Z"/><path d="M${P(0,0.4)}V${P(0,6.2)}"/><circle cx="${x}" cy="${+(y + 7.6 * k).toFixed(2)}" r="${+(1.1 * k).toFixed(2)}"/>`; };
  /* slanted pen writing, tip bottom-left */
  const pen = `<path d="M4.5 19.5 7 13l8-8a2.83 2.83 0 0 1 4 4l-8 8z"/><path d="m4.5 19.5 4.1-4.1"/><circle cx="9.6" cy="14.4" r="1"/><path d="m13.5 6.5 4 4"/>`;
  const book = (y = 0) => `<path d="M12 ${8.5+y}c-2-1.5-5-2-8.5-1.5v11c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V${7+y}c-3.5-.5-6.5 0-8.5 1.5z"/><path d="M12 ${8.5+y}v11"/>`;
  const coin = `<circle cx="12" cy="12" r="8.5"/><path d="M8.7 8h6.6M8.7 10.6h6.6M10.2 8c3.6 0 3.6 5.2 0 5.2H9l5 4.8"/>`;

  const I = {
    /* ---- Start ---- */
    home: `<path d="M3 20.5h18M5 20.5V11M19 20.5V11M4 11h16M5.2 11C5.6 7.4 9 6.2 12 3.6c3 2.6 6.4 3.8 6.8 7.4M12 3.6V2"/><path d="M10 20.5v-4a2 2 0 0 1 4 0v4"/>`,
    compass: `<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v1.6M12 18.9v1.6M3.5 12h1.6M18.9 12h1.6"/><path d="M15.6 8.4 13 13l-4.6 2.6L11 11z"/>${dot(12,12,.8)}`,
    planner: `<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 9.8h17"/>${st(12,15.2,3)}`,
    weekly: `<path d="M6 3h8.5L19 7.5V21H6z"/><path d="M14.5 3v4.5H19"/><path d="m8.8 13.6 2.2 2.2 4.4-5"/>`,
    /* ---- Learn / Practice ---- */
    genres: `<path d="M3.5 4.6c3-1 6-1 9 0v4.9c0 3-2 5.5-4.5 5.5s-4.5-2.5-4.5-5.5z"/><path d="M5.9 8h1.2M9 8h1.2M6.4 11c.9.9 2.4.9 3.3 0"/><path d="M14.5 9.6c2-.4 4-.2 6 .5v4.9c0 3-2 5.5-4.5 5.5-1.6 0-3-1-3.8-2.6"/><path d="M14.6 13.4h1.2M17.6 13.4h1.2M14.6 17.3c.9-.9 2.4-.9 3.3 0"/>`,
    desk: `${pen}<path d="M13 20.5c2-.8 4.5-.8 7 0"/>`,
    beats: `<path d="M2.5 5.5c6 2.6 13 2.6 19 0"/><rect x="4.4" y="8.6" width="6" height="8.4" rx="1" transform="rotate(-6 7.4 12.8)"/><rect x="13.6" y="8.6" width="6" height="8.4" rx="1" transform="rotate(6 16.6 12.8)"/><path d="M7 6.9v2.2M17 6.9v2.2"/>${st(12,20,1.8)}`,
    tests: `<path d="M7 3.5h10v5a5 5 0 0 1-10 0z"/><path d="M7 5.5H4.5a2.6 2.6 0 0 0 2.8 4M17 5.5h2.5a2.6 2.6 0 0 1-2.8 4M12 13.5V17M9.5 17h5v3.5h-5zM8 20.5h8"/>${st(12,8,1.9)}`,
    /* ---- Explore / Research ---- */
    library: `<path d="M4.5 4.5H8V20H4.5zM8 6.5h3.5V20H8zM13 7.1l3.3-.9L20.1 20l-3.3.9zM4.5 8H8M8 9.5h3.5M3 20.5h18"/>`,
    works: `${book(2)}${st(12,4.6,2.7)}`,
    methods: `<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>${st(12,11.5,2.3)}`,
    readroom: `<circle cx="6.8" cy="14.2" r="3.7"/><circle cx="17.2" cy="14.2" r="3.7"/><path d="M10.5 13.7c1-.8 2-.8 3 0M3.2 13.4 4.8 8M20.8 13.4 19.2 8"/>${st(12,5.5,2)}`,
    history: `<path d="M6.5 3.5h11M6.5 20.5h11M7.6 3.5c0 4 4.4 5.4 4.4 8.5s-4.4 4.5-4.4 8.5M16.4 3.5c0 4-4.4 5.4-4.4 8.5s4.4 4.5 4.4 8.5"/><path d="M12 14.4v1.8M9.6 19.2c1.4-1.4 3.4-1.4 4.8 0"/>`,
    writers: `<circle cx="11" cy="13" r="7.5"/><path d="M3.5 13h15M11 5.5c-2.4 2.1-3.4 4.6-3.4 7.5s1 5.4 3.4 7.5M11 5.5c2.4 2.1 3.4 4.6 3.4 7.5s-1 5.4-3.4 7.5"/>${st(19.3,4.7,2.4)}`,
    top100: `<path d="M7.4 19.5C4.4 17.6 3 14 4 9.5M16.6 19.5c3-1.9 4.4-5.5 3.4-10"/><path d="M4.1 12.6 2.6 11.6M4.9 15.6l-1.6.3M3.9 9.6 2.9 8M19.9 12.6l1.5-1M19.1 15.6l1.6.3M20.1 9.6l1-1.6"/>${st(12,11,4.2)}<path d="M9.5 20.8 12 18.6l2.5 2.2"/>`,
    arabic: `<path d="M14.8 4.2a8.2 8.2 0 1 0 5.3 12.7A6.6 6.6 0 0 1 14.8 4.2z"/>${st(17.6,8.8,2.3)}${dot(20.6,4.4,.7)}`,
    advice: `<path d="M9.2 17.5h5.6M9.8 20.5h4.4M12 3.5a6 6 0 0 0-3.5 10.9c.4.3.6.8.6 1.3v1.8h5.8v-1.8c0-.5.2-1 .6-1.3A6 6 0 0 0 12 3.5z"/>${st(12,9.6,2.3)}`,
    /* ---- Grow ---- */
    money: coin,
    forms: `<path d="M6 18V6a2.5 2.5 0 0 1 2.5-2.5H19a2 2 0 0 1 0 4h-2.5V18a2.5 2.5 0 0 1-2.5 2.5H5a2 2 0 0 1 0-4h9.5"/><path d="M9.5 9h4M9.5 12.5h4"/>`,
    guides: `<path d="M12 21V3M12 5h6.5l2 2-2 2H12M12 11H5.5l-2 2 2 2H12M9 21h6"/>`,
    talks: `<rect x="8.8" y="2.8" width="6.4" height="11" rx="3.2"/><path d="M8.8 7.5h2M8.8 10h2M5.5 10.8a6.5 6.5 0 0 0 13 0M12 17.3v3.2M8.8 20.5h6.4"/>`,
    /* ---- You ---- */
    sparks: `<path d="M11 3c.6 4.2 2.3 6 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5C8.7 9 10.4 7.2 11 3z"/>${st(18.4,16.6,2.3)}${st(6,18.6,1.4)}`,
    me: `<circle cx="12" cy="8" r="3.6"/><path d="M5 20.5c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>${st(18.6,4.6,1.6)}`,
    feedback: `<path d="M5 4.5h14a2 2 0 0 1 2 2V15a2 2 0 0 1-2 2h-7l-4.5 3.5V17H5a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2z"/>${dot(8.2,10.8)}${dot(12,10.8)}${dot(15.8,10.8)}`,
    /* ---- tracks ---- */
    story: `<path d="M12 4.6C10.2 7 7.2 9 7.2 11.2l1.4 3.3h6.8l1.4-3.3C16.8 9 13.8 7 12 4.6z"/><path d="M12 5.2v4.2"/><circle cx="12" cy="10.7" r="1.1"/><path d="M8.6 14.5h6.8M9.2 14.5v5.3a1.7 1.7 0 0 0 1.7 1.7h2.2a1.7 1.7 0 0 0 1.7-1.7v-5.3M9.2 16.6h5.6"/>${st(12,2.3,1.9)}`,
    novel: `<path d="M5 19.5V5.5a2 2 0 0 1 2-2h12v14H7a2 2 0 0 0-2 2 2 2 0 0 0 2 2h12v-4"/><path d="M13.5 3.5v6.2l1.9-1.4 1.9 1.4V3.5"/>`,
    creative: `<path d="M9 11.2V9.4h6v1.8c2.2.6 3.5 2.3 3.5 4.6 0 2.9-2.6 5-6.5 5s-6.5-2.1-6.5-5c0-2.3 1.3-4 3.5-4.6z"/><path d="M8.4 11.2h7.2"/>${st(12,4.4,2.8)}${st(17.8,6.6,1.2)}${st(6.4,6.4,1)}`,
    poetry: `<path d="M20.5 3.5c-7.6.2-12.9 5.4-13.4 13.6l.2 1C14.9 17.6 20 12 20.5 3.5z"/><path d="M20.5 3.5 4 20M10.6 13.3h3.8M13.4 10.4h4.3"/>`,
    film: `<rect x="3.5" y="9.5" width="17" height="11" rx="1.5"/><path d="m3.5 9.5-.7-3.2 15.6-3.6.8 3.2"/><path d="m7.2 5.4 2.6 3M12 4.3l2.6 3"/><path d="M3.5 13.5h17"/>`,
    tv: `<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M8.5 3 12 7.5 15.5 3"/><path d="M10.6 11.3v5.4l4.4-2.7z"/>`,
    radio: `<rect x="3" y="8.5" width="18" height="12" rx="2.5"/><path d="M7 8.5 18 3.5"/><circle cx="8.6" cy="14.5" r="2.8"/><path d="M14.5 12.5h3.5M14.5 15h3.5M14.5 17.5h3.5"/>`,
    micro: `<rect x="8" y="2.5" width="10.5" height="17" rx="2"/><path d="M5.5 5.5v14a2 2 0 0 0 2 2h8"/><path d="M11.8 8.4v5.2l4-2.6z"/><path d="M11.8 16.6h3"/>`,
    doc: `<rect x="2.5" y="9.5" width="12.5" height="9" rx="1.5"/><path d="m15 12.4 5.5-3v9l-5.5-3"/><circle cx="6" cy="6.2" r="2.4"/><circle cx="11.6" cy="6.2" r="2.4"/>`,
    short: `<rect x="5.5" y="2.5" width="13" height="19" rx="1.5"/><path d="M9 2.5v19M15 2.5v19M9 12h6M5.5 6h1.6M5.5 10h1.6M5.5 14h1.6M5.5 18h1.6M16.9 6h1.6M16.9 10h1.6M16.9 14h1.6M16.9 18h1.6"/>`,
    standup: `<circle cx="15.5" cy="8.5" r="3.6"/><path d="m13 11.1-7.6 9.4M12.6 6.3l5.8 5M11 14.4l1.5 1.4"/>${st(5.6,5.4,2.3)}${dot(9.3,3,.7)}`,
    indian: `<path d="M3.5 14.2c0 3.4 3.8 5.3 8.5 5.3s8.5-1.9 8.5-5.3c-2.5 1-5.5 1.5-8.5 1.5s-6-.5-8.5-1.5z"/><path d="M12 3.6c1.8 2.2 2.7 3.9 2.7 5.3a2.7 2.7 0 0 1-5.4 0c0-1.4.9-3.1 2.7-5.3z"/><path d="M12 9.2v1.2M9.5 21h5"/>`,
    copy: `<path d="M3.5 10v4a1 1 0 0 0 1 1h2l8 4.5v-15l-8 4.5h-2a1 1 0 0 0-1 1z"/><path d="m6.5 15 1.2 4.5H10L9 15.6M18 9a4 4 0 0 1 0 6"/>${st(20.5,5,1.5)}`,
    reels: `<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 5h3"/><path d="M12 16.4s-3.2-1.9-3.2-4a1.7 1.7 0 0 1 3.2-.8 1.7 1.7 0 0 1 3.2.8c0 2.1-3.2 4-3.2 4z"/>`,
    viral: `<path d="m3.5 17.5 5.5-5.5 3.5 3.5 7.5-7.5M14.5 8H20v5.5"/>${st(6.2,6,2.3)}`,
    content: `<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M3.5 8.2h17M7 12h10M7 15.6h6"/>${dot(6.2,6.1,.6)}${dot(8.4,6.1,.6)}`,
    lang: `<circle cx="10" cy="10" r="6.5"/><path d="m14.8 14.8 5.7 5.7"/><path d="m7.4 12.8 2.6-5.6 2.6 5.6M8.3 11h3.4"/>`,
    grammar: `<path d="M10 20.5V4h8M14.5 4v16.5M10 4a4.2 4.2 0 0 0 0 8.4"/>`,
    society: `<circle cx="12" cy="7.5" r="2.8"/><path d="M6.6 20c.6-3.8 2.8-6 5.4-6s4.8 2.2 5.4 6"/><circle cx="5.4" cy="10.2" r="2"/><circle cx="18.6" cy="10.2" r="2"/><path d="M2.5 18.4c.3-2 1.3-3.4 2.7-3.9M21.5 18.4c-.3-2-1.3-3.4-2.7-3.9"/>`,
    /* ---- guides ---- */
    "g-grammar": `<path d="M3 18.5c4 0 5-11.5 9-11.5s5 11.5 9 11.5"/>${dot(12,7,1.1)}<path d="M3 21h18"/>`,
    "g-approaches": `<path d="M12 21v-6.5M12 14.5C12 10 7 9 6 3.5M12 14.5c0-4.5 5-5.5 6-11M3.8 5.5 6 3.5l2.4 1.8M15.6 5.3 18 3.5l2.2 2"/>`,
    "g-challenges": `<path d="m2.5 20.5 6.5-11 4 6 2.5-3.5 6 8.5z"/><path d="M9 9.5V3.5l3.6 1.5L9 6.5"/>`,
    "g-earn": coin,
    "g-clients": `<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M9 7.5v-2A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2M3 12.5h18M11 12.5V14h2v-1.5"/>`,
    "g-copyright": `<path d="M12 3 19.5 6v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M14.3 10.2a2.9 2.9 0 1 0 0 3.6"/>`,
    "g-research": `<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5.5 5.5"/>${st(10.5,10.5,2.6)}`,
    "g-courses": `<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2V11M21.5 9v5"/>${dot(21.5,15.6,.9)}`,
    "g-psych": `<path d="M15 21v-3h2a2 2 0 0 0 2-2v-2.5l1.5-.5-1.6-3.2C18.4 6 15.6 3.5 11.5 3.5 7.4 3.5 4.5 6.6 4.5 10.5c0 2.4 1.1 4.4 2.8 5.7V21"/>${st(11.8,10.2,2.6)}`,
    /* ---- levels: seedling from the inkwell, flame from the nib, crown of the qalam ---- */
    "lv-b": `<path d="M12 15.5V9.8M12 12C12 8.6 9.6 6.6 5.6 6.6c0 3.4 2.4 5.4 6.4 5.4zM12 9.8c0-3.8 2.4-6.4 6.4-6.4 0 3.8-2.4 6.4-6.4 6.4z"/><path d="M8.6 15.5h6.8l1.6 2.3V20a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-2.2z"/>`,
    "lv-a": `<path d="M12 2.5c3.6 3.6 6.2 7 6.2 11a6.2 6.2 0 0 1-12.4 0c0-2.2 1-4.1 2.6-5.7.3 1.9 1.2 3 2.5 3.4-.3-3 .2-5.9 1.1-8.7z"/><path d="M12 15.4v4.3"/><circle cx="12" cy="13.9" r="1.2"/>`,
    "lv-p": `<path d="M4.2 17.5 3 7.6l5 4 4-6.4 4 6.4 5-4-1.2 9.9z"/><path d="M4.5 20.5h15"/>${st(12,13.4,2)}${dot(3,6.4,.8)}${dot(21,6.4,.8)}${dot(12,4,.8)}`,
    /* ---- small marks ---- */
    flame: `<path d="M12 3c3 3 4.8 5.7 4.8 8.4a4.8 4.8 0 0 1-9.6 0c0-1.6.7-3 1.8-4.2.3 1.5 1.1 2.3 2.1 2.6-.2-2.2.2-4.5.9-6.8z"/><path d="M10 18.5c.5 1 1.2 1.5 2 1.5s1.5-.5 2-1.5"/>`,
    xp: `${st(12,12,7)}`,
    drop: `<path d="M12 3.5c3 4 5 6.8 5 9.5a5 5 0 0 1-10 0c0-2.7 2-5.5 5-9.5z"/>`
  };
  const svg = b => `<svg class="kq-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${b}</svg>`;
  KK.ico = {}; for (const k in I) KK.ico[k] = svg(I[k]);
  /* accepts route ids ("track/poetry", "guides?earn", "#/home"), track ids, "lv-b", "g-earn" */
  KK.icoFor = (key, fb) => { let k = String(key == null ? "" : key).replace(/^#?\/?/, "");
    if (k.startsWith("track/")) k = k.slice(6);
    else if (k.startsWith("guides?")) k = "g-" + k.slice(7);
    k = k.split("?")[0];
    return KK.ico[k] || (fb == null ? "" : fb); };
})();
