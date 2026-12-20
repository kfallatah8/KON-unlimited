/* وسم — one icon set. 24 grid, 1.6 stroke, round caps and joins. */
window.WI=(function(){const P={
road:'M5 16.5h14M6.5 16.5 8 10.6A2 2 0 0 1 9.9 9h4.2a2 2 0 0 1 1.9 1.6l1.5 5.9M8 16.5V19M16 16.5V19',
work:'M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M5 20v-1a7 7 0 0 1 14 0v1',
gold:'M4 7.5h16v9H4zM12 14.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4M7 10v4M17 10v4',
grid:'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
co:'M5 20V8a4 4 0 0 1 8 0v12M13 12h6v8M3 20h18M9 9v.01M9 13v.01M9 17v.01M16 16v.01',
phone:'M8 3.5h8A1.5 1.5 0 0 1 17.5 5v14a1.5 1.5 0 0 1-1.5 1.5H8A1.5 1.5 0 0 1 6.5 19V5A1.5 1.5 0 0 1 8 3.5M11 17.5h2',
check:'M6 20v-9a6 6 0 0 1 12 0v9zM9.2 13.4l2 2 3.6-3.8',
warn:'M12 4.5 20.5 19h-17zM12 10v4M12 16.6v.01',
x:'M6 6l12 12M18 6 6 18',arrow:'M14 6l-6 6 6 6',menu:'M4 7h16M4 12h16M4 17h16',
card:'M3.5 6.5h17v11h-17zM7 14.5v-2a2 2 0 0 1 4 0v2M14 10.5h3.5M14 13.5h2.5',
learn:'M3 9.5 12 5l9 4.5-9 4.5zM7 12v4c1.5 1.3 3.2 2 5 2s3.5-.7 5-2v-4',
home:'M4 11.5 12 5l8 6.5M6.5 10v9h11v-9M10 19v-4a2 2 0 0 1 4 0v4',
plan:'M7 3.5h10v17l-5-3.2-5 3.2z',
search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-3.6-3.6',
renew:'M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1M17.5 3.5v3.4h-3.4M6.5 20.5v-3.4h3.4',
scan:'M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16',
award:'M12 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11M8.8 13.6 7.5 20.5l4.5-2.4 4.5 2.4-1.3-6.9',
flag:'M6 20.5V4M6 5h11l-2.2 3.5L17 12H6',
code:'M8.5 8l-4 4 4 4M15.5 8l4 4-4 4M13.2 5.5l-2.4 13',
bank:'M4 9.5 12 4.5l8 5M5.5 10v7M10 10v7M14 10v7M18.5 10v7M4 19.5h16',
scale:'M12 4v16M7.5 20h9M5 7h14M5 7l-2.5 6a2.8 2.8 0 0 0 5 0zM19 7l-2.5 6a2.8 2.8 0 0 0 5 0z',
spark:'M12 4l1.7 5.3L19 11l-5.3 1.7L12 18l-1.7-5.3L5 11l5.3-1.7zM18.5 16.5v3M17 18h3',
play:'M8 5.5v13l10-6.5z'};
const svg=k=>`<svg class="wi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[k]}"/></svg>`;
/* the arch gauge: the mark itself used as a meter */
const arch=(v,c,size=120,track='#1E4A3C')=>{const L=46+Math.PI*36+46;return `<svg class="arch" width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true"><path d="M24 106V58a36 36 0 0 1 72 0v48" fill="none" stroke="${track}" stroke-width="9" stroke-linecap="round"/><path d="M24 106V58a36 36 0 0 1 72 0v48" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(L*v/100).toFixed(1)} ${L+20}"/><path d="M60 92v5M60 101v5" stroke="${track}" stroke-width="4" stroke-linecap="round"/></svg>`};
return {P,svg,arch}})();
