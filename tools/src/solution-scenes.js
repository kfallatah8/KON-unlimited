// Line-art camera scenes for each sector. viewBox 0 0 300 620.
// World = what the camera sees (ivory hairlines that draw in). AR = what KON adds (brass, appears after the scan).
const W = (d, cls = 'w') => `<path class="${cls}" pathLength="1" d="${d}"/>`;
const T = (x, y, s, cls = 'lbl') => `<text class="${cls}" x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
const table = W('M0 470 L300 470') + W('M0 470 L-40 620 M300 470 L340 620');
const box = (x, y, w, h) => `M${x} ${y}h${w}v${h}h${-w}Z`;

export const SCENES = {
  realestate: {
    target: [70, 380, 160, 70],
    world: table + W('M66 452 L84 384 L234 384 L216 452 Z') + W('M94 440 L104 398 L160 398 L150 440 Z M168 398 L222 398 L214 432 L160 432') + W('M110 420 h30 M176 412 h30'),
    ar: `<g class="rise" style="--d:0s">${W('M110 420 v-150 l40 -18 v150 Z M150 402 l34 14 v-150 l-34 -14', 'a draw')}</g>
         <g class="rise" style="--d:.25s"><path class="a" d="M184 416 v-96 l30 -12 v96 Z M184 320 l-34 -14"/></g>
         <g class="rise" style="--d:.5s"><path class="a" d="M88 430 v-60 l22 -8 v60"/></g>
         <g class="a fl">${[300, 330, 360, 390].map(y => `<path class="a thin" d="M116 ${y} l28 -12"/>`).join('')}</g>
         <g class="tag" style="--d:1.1s"><rect x="160" y="228" width="120" height="30" rx="15"/>${T(220, 248, 'الواجهة الشمالية', 'tl')}</g>`
  },
  food: {
    target: [55, 420, 190, 80],
    world: table + W('M60 478 a90 26 0 1 0 180 0 a90 26 0 1 0 -180 0') + W(box(222, 420, 52, 40)) + W('M230 432h36M230 442h28'),
    ar: `<image class="pop" href="/demo/cake.webp" x="62" y="318" width="176" height="176"/>
         <g class="steam">${W('M120 330 c-10 -16 10 -24 0 -40 M150 322 c-10 -16 10 -24 0 -40 M180 330 c-10 -16 10 -24 0 -40', 'a draw')}</g>
         <g class="tag" style="--d:1s"><rect x="92" y="262" width="116" height="30" rx="15"/>${T(150, 282, 'بحجمه الحقيقي', 'tl')}</g>`
  },
  furniture: {
    target: [70, 360, 160, 160],
    world: W('M0 400 L150 330 L300 400') + W('M150 330 V60') + W('M196 352 V150 L262 120 V322') + W('M196 236 L262 206') + W('M20 560 L150 480 L280 560'),
    ar: `<path class="a dash" d="M70 520 L150 556 L246 512 L166 478 Z"/>
         <image class="pop" href="/demo/chair.webp" x="58" y="318" width="190" height="190"/>
         <g class="tag" style="--d:1s"><path class="a thin" d="M246 512 L166 478"/>${T(232, 470, '82 سم', 'tl2')}</g>`
  },
  jewellery: {
    target: [80, 260, 140, 240],
    world: W('M110 620 C112 540 104 470 108 420 C110 380 98 330 104 290 C108 262 124 262 126 290 L130 360 L134 250 C136 224 156 224 156 250 L156 352 L160 236 C162 212 182 212 182 238 L180 356 L188 262 C190 240 208 242 206 266 L200 380 L214 330 C220 312 240 318 234 340 L214 430 C206 470 196 500 196 540 L196 620'),
    ar: `<g class="pop"><ellipse class="a gold" cx="153" cy="500" rx="52" ry="14"/><ellipse class="a thin" cx="153" cy="492" rx="50" ry="14"/></g>
         <g class="spark" style="--d:.9s"><path class="a" d="M108 474 l4 -12 4 12 -12 -4 12 -4 Z"/></g>
         <g class="spark" style="--d:1.3s"><path class="a" d="M200 512 l3 -9 3 9 -9 -3 9 -3 Z"/></g>
         <g class="tag" style="--d:1.2s"><rect x="90" y="150" width="124" height="30" rx="15"/>${T(152, 170, 'مقاس يدك الحقيقي', 'tl')}</g>`
  },
  eyewear: {
    target: [70, 160, 160, 260],
    world: W('M150 140 C80 140 70 220 74 280 C78 360 110 420 150 420 C190 420 222 360 226 280 C230 220 220 140 150 140 Z') + W('M110 270 q14 -8 28 0 M162 270 q14 -8 28 0') + W('M150 290 v38 q-6 6 -12 4 M132 364 q18 10 36 0') + W('M150 420 v200 M80 620 q70 -40 140 0'),
    ar: `<image class="slide" href="/demo/glasses.png" x="58" y="240" width="184" height="64"/>
         <g class="tag" style="--d:1.1s"><rect x="92" y="100" width="116" height="30" rx="15"/>${T(150, 120, 'الإطار الذهبي', 'tl')}</g>`
  },
  perfume: {
    target: [80, 300, 140, 200],
    world: table + W(box(92, 330, 116, 140)) + W('M92 330 l20 -16 h116 l-20 16 M208 470 l20 -16 v-140') + W('M132 360 h36 v80 h-36 Z M140 352 h20 v8') + W('M120 452h60'),
    ar: [['عود', 104, 250, 0], ['ورد', 196, 220, .3], ['عنبر', 150, 170, .6], ['مسك', 226, 290, .9]].map(([s, x, y, d]) =>
         `<g class="note" style="--d:${d}s"><circle class="a" cx="${x}" cy="${y}" r="26"/>${T(x, y + 5, s, 'tl2')}</g>`).join('') +
         `<g class="wave" style="--d:1.2s">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect class="eqb" x="${118 + i * 10}" y="120" width="4" height="22" rx="2" style="--i:${i}"/>`).join('')}</g>`
  },
  events: {
    target: [60, 300, 180, 220],
    world: table + W('M70 330 L230 330 L230 500 L70 500 Z') + W('M70 330 L150 400 L230 330') + W('M100 450 h100 M116 470 h68'),
    ar: `<g class="pop"><circle class="a thin" cx="150" cy="220" r="58"/><circle class="a gold ringdraw" pathLength="1" cx="150" cy="220" r="58"/>${T(150, 216, '12', 'big')}${T(150, 246, 'يوم', 'tl2')}</g>
         <g class="tag" style="--d:.9s"><path class="a" d="M60 380 c0 -14 22 -14 22 0 c0 10 -11 22 -11 22 s-11 -12 -11 -22 Z"/></g>
         <g class="tag" style="--d:1.2s"><rect x="160" y="300" width="108" height="30" rx="15"/>${T(214, 320, 'أضف للتقويم', 'tl')}</g>`
  },
  education: {
    target: [40, 380, 220, 110],
    world: table + W('M150 400 C120 384 70 384 44 396 L44 476 C70 464 120 464 150 480 C180 464 230 464 256 476 L256 396 C230 384 180 384 150 400 Z M150 400 V480') + W('M62 416 h66 M62 430 h58 M172 416 h66 M172 430 h52'),
    ar: `<g class="pop"><circle class="a" cx="150" cy="250" r="64"/><ellipse class="a thin" cx="150" cy="250" rx="64" ry="22"/><path class="a thin" d="M150 186 C120 220 120 280 150 314 C180 280 180 220 150 186"/>
         <g class="orbit"><ellipse class="a dash" cx="150" cy="250" rx="104" ry="34"/><circle class="a fill" cx="254" cy="250" r="7"/></g></g>
         <g class="wave" style="--d:1.1s">${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect class="eqb" x="${118 + i * 10}" y="120" width="4" height="22" rx="2" style="--i:${i}"/>`).join('')}</g>`
  },
  hospitality: {
    target: [86, 380, 128, 84],
    world: table + W(box(92, 388, 116, 72)) + W('M108 404 h40 M108 444 h20') + W('M190 410 a8 8 0 1 0 0.1 0'),
    ar: `<g class="pop"><rect class="a panel" x="56" y="150" width="188" height="200" rx="18"/>
         ${T(150, 186, 'أهلا بك', 'tl2')}
         ${['الإفطار', 'السبا', 'جولة المدينة'].map((s, i) => `<g class="row" style="--i:${i}"><path class="a thin" d="M78 ${214 + i * 42} h144"/>${T(150, 240 + i * 42, s, 'tl')}</g>`).join('')}</g>`
  },
  auto: {
    target: [30, 380, 240, 140],
    world: W('M0 360 H300') + W('M0 360 L-60 620 M300 360 L360 620') + W('M40 300 V360 M260 300 V360 M40 300 H260'),
    ar: `<g class="drive"><path class="a body" d="M34 476 C34 452 52 444 70 440 L104 410 C112 402 124 398 138 398 L196 398 C210 398 220 404 228 414 L250 440 C264 442 272 452 272 466 L272 480 L34 480 Z"/>
         <path class="a thin" d="M112 440 L134 412 H170 V440 Z M178 440 V412 H206 L226 440 Z"/>
         <circle class="a" cx="86" cy="482" r="20"/><circle class="a" cx="224" cy="482" r="20"/></g>
         <g class="tag" style="--d:1.2s">${['#c5ab7a', '#ece7dc', '#5f7f7a', '#7a2f2a'].map((c, i) => `<circle cx="${114 + i * 24}" cy="560" r="8" fill="${c}" stroke="rgba(236,231,220,.4)"/>`).join('')}</g>`
  },
  retail: {
    target: [96, 340, 108, 150],
    world: table + W(box(104, 350, 92, 120)) + W('M104 350 l14 -12 h92 l-14 12 M196 470 l14 -12 v-120') + W('M118 380 h64 M118 394 h48 M118 450 h30'),
    ar: [0, 1, 2].map(i => `<g class="stp" style="--i:${i}"><circle class="a" cx="${70 + i * 80}" cy="228" r="24"/>${T(70 + i * 80, 236, String(i + 1), 'big2')}</g>`).join('') +
        `<path class="a dash" d="M94 228 h32 M174 228 h32"/><g class="tag" style="--d:1.3s"><rect x="84" y="276" width="132" height="30" rx="15"/>${T(150, 296, 'ثلاث خطوات', 'tl')}</g>`
  },
  health: {
    target: [80, 380, 140, 100],
    world: table + W(box(86, 392, 128, 80)) + W('M100 410 h60 M100 424 h40 M100 450 h90'),
    ar: `<g class="pop"><g class="spin"><path class="a gold" d="M118 200 C118 172 140 168 150 178 C160 168 182 172 182 200 C182 230 174 250 170 290 C168 304 160 304 158 290 L150 250 L142 290 C140 304 132 304 130 290 C126 250 118 230 118 200 Z"/></g>
         <ellipse class="a dash" cx="150" cy="320" rx="70" ry="14"/></g>
         <g class="tag" style="--d:1s"><path class="a thin" d="M184 200 L236 170"/>${T(246, 162, 'التاج', 'tl2')}</g>
         <g class="tag" style="--d:1.3s"><path class="a thin" d="M128 270 L70 300"/>${T(58, 316, 'الجذر', 'tl2')}</g>`
  },
  charity: {
    target: [70, 150, 160, 330],
    world: W(box(76, 160, 148, 310)) + W('M96 200 h108 M96 216 h80') + W('M110 300 l40 -40 40 40 v70 h-80 Z'),
    ar: `<g class="pop"><path class="a" d="M112 300 h76 l-8 120 h-60 Z"/><clipPath id="cg"><path d="M112 300 h76 l-8 120 h-60 Z"/></clipPath>
         <rect class="fillup" clip-path="url(#cg)" x="100" y="300" width="100" height="120"/></g>
         ${[0, 1, 2].map(i => `<path class="a dropf" style="--i:${i}" d="M${132 + i * 18} 240 c0 -10 7 -18 7 -18 s7 8 7 18 a7 7 0 0 1 -14 0 Z"/>`).join('')}
         <g class="tag" style="--d:1.4s"><rect x="84" y="488" width="132" height="30" rx="15"/>${T(150, 508, 'وش يصنع ريالك', 'tl')}</g>`
  },
  cards: {
    target: [40, 250, 220, 122],
    world: `<image class="wimg" href="/demo/card.jpg" x="40" y="250" width="220" height="122"/>`,
    ar: '', html: '<div class="vcard"><video src="/demo/card.mp4" muted playsinline loop preload="none"></video></div>'
  }
};

export function sceneSVG(id) {
  const s = SCENES[id]; const [x, y, w, h] = s.target; const c = 18;
  const ret = `<g class="ret"><path d="M${x} ${y + c}V${y}H${x + c} M${x + w - c} ${y}H${x + w}V${y + c} M${x + w} ${y + h - c}V${y + h}H${x + w - c} M${x + c} ${y + h}H${x}V${y + h - c}"/></g>`;
  return (s.html || '') + `<svg viewBox="0 0 300 620" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="world">${s.world}</g>${ret}<g class="ar">${s.ar}</g></svg>`;
}
