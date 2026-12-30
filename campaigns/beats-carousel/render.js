// Turns cards.json into ready-to-upload carousel images.
// Run: node render.js   (needs Node and Playwright: npm i playwright && npx playwright install chromium)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'cards.json'), 'utf8'));
const font = f => 'data:font/woff2;base64,' + fs.readFileSync(path.join(__dirname, 'fonts', f)).toString('base64');
const SIZES = {
  '4x5': { w: 1080, h: 1350, top: 90, bottom: 90, side: 80 },
  '1x1': { w: 1080, h: 1080, top: 70, bottom: 70, side: 80 },
  // Taller margins keep words clear of the buttons and captions apps draw on top.
  '9x16': { w: 1080, h: 1920, top: 270, bottom: 480, side: 120 },
};

// One waveform runs through every card, so each swipe continues the last.
function wave(index, w, h, mid, amp) {
  const step = 27;
  let bars = '';
  for (let x = 0; x < w; x += step) {
    const t = (index * w + x) / 1080;
    const beat = Math.pow(Math.abs(Math.sin(t * Math.PI * 2)), 3);
    const detail = 0.35 + 0.65 * Math.abs(Math.sin(t * 23.7) * Math.cos(t * 9.1));
    const len = Math.max(14, amp * (0.18 + 0.82 * beat) * detail);
    bars += `<rect x="${x + 7}" y="${mid - len}" width="13" height="${len * 2}" rx="6.5"/>`;
  }
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${w}" y2="0"><stop offset="0" stop-color="#FC0111"/><stop offset=".5" stop-color="#FB046E"/><stop offset="1" stop-color="#FC0111"/></linearGradient></defs><g fill="url(#g)">${bars}</g></svg>`;
}

function html(card, i, s) {
  const lines = t => t.split('\n').map(l => `<div>${l}</div>`).join('');
  const foot = card.type === 'cta'
    ? `<div class="btn">${data.price}</div><div class="url">${data.url}</div>`
    : card.type === 'beat'
      ? `<div class="price">${data.price}</div><div class="url">${data.url}</div>`
      : `<div class="price">Swipe</div><div class="url">Beats by YeahMel</div>`;
  const head = card.type === 'beat'
    ? `<div class="name">${card.name}</div><div class="meta">${card.bpm} BPM, ${card.key}</div><div class="tags">${card.tags.map(t => `<span>${t}</span>`).join('')}</div>`
    : `<div class="small">${card.small}</div><div class="big">${lines(card.big)}</div>`;
  const mid = s.top + (s.h - s.top - s.bottom) * 0.66;
  const amp = (s.h - s.top - s.bottom) * 0.17;
  return `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:Archivo;src:url(${font('archivo-latin-standard-normal.woff2')});font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:DMSerif;src:url(${font('dm-serif-display-latin-400-italic.woff2')});font-style:italic}
*{box-sizing:border-box;margin:0}body{width:${s.w}px;height:${s.h}px;overflow:hidden;color:#fff3f6;font-family:Archivo;
background:linear-gradient(180deg,#050304 0%,#1c0510 62%,#2a0816 100%)}
svg{position:absolute;inset:0}main{position:absolute;inset:${s.top}px ${s.side}px ${s.bottom}px;display:flex;flex-direction:column;justify-content:space-between}
.small{font:italic 76px/1.1 DMSerif;color:#ff8cc0;margin-bottom:14px}
.big,.name{font-weight:900;font-stretch:125%;letter-spacing:-.025em;line-height:.98}.name{font-size:190px;width:max-content}.big{font-size:142px;white-space:nowrap}
.meta{font-size:50px;font-weight:600;margin-top:26px}.tags{display:flex;gap:16px;margin-top:26px;height:66px}
.tags span{border:3px solid #FB046E;border-radius:40px;padding:0 28px;font-size:36px;font-weight:600;line-height:58px;color:#ff8cc0}
footer{display:flex;justify-content:space-between;align-items:center;font-size:42px;font-weight:700}
.price{font-weight:900;font-stretch:125%}.url{color:#f3d3de}
.btn{background:linear-gradient(90deg,#FC0111,#FB046E);border-radius:60px;padding:24px 44px;font-weight:900;font-stretch:125%}
</style>${wave(i, s.w, s.h, mid, amp)}<main><header>${head}</header><footer>${foot}</footer></main>`;
}

(async () => {
  const browser = await chromium.launch();
  try {
    await Promise.all(Object.entries(SIZES).map(async ([name, s]) => {
      const dir = path.join(__dirname, 'images', name);
      fs.mkdirSync(dir, { recursive: true });
      const page = await browser.newPage({ viewport: { width: s.w, height: s.h } });
      for (const [i, card] of data.cards.entries()) {
        await page.setContent(html(card, i, s));
        await page.evaluate(() => document.fonts.ready);
        // Shrink a long beat name until it fits the card.
        await page.evaluate(() => {
          const n = document.querySelector('.name');
          if (!n) return;
          const room = document.querySelector('header').clientWidth;
          n.style.fontSize = Math.floor(190 * Math.min(1, room / n.offsetWidth)) + 'px';
        });
        const over = await page.evaluate(() => [...document.querySelectorAll('header *, footer *')]
          .filter(e => e.getBoundingClientRect().right > document.querySelector('main').getBoundingClientRect().right + 1).map(e => e.textContent));
        if (over.length) throw new Error(`Text too wide on ${name} card ${i + 1}: ${over[0]}`);
        await page.screenshot({ path: path.join(dir, `${i + 1}.jpg`), type: 'jpeg', quality: 90 });
      }
    }));
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e.message); process.exit(1); });
