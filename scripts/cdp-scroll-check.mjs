// CDP 기반 스크롤 씬 검증 스크립트
// 사용:
//   1) npm run build && npm run preview -- --host 127.0.0.1 --port 5201
//   2) 헤드리스 Chrome 기동:
//        chrome --headless=new --remote-debugging-port=9333 --remote-allow-origins=* \
//          --user-data-dir=<tmp> --window-size=1920,1080 --hide-scrollbars \
//          --no-first-run --autoplay-policy=no-user-gesture-required about:blank
//   3) node scripts/cdp-scroll-check.mjs            (BASE_URL 환경변수로 대상 변경 가능)
//      SCREENSHOT_DIR=... 를 주면 주요 상태 스크린샷도 저장한다.
import fs from 'fs';

const BASE_URL = process.env.BASE_URL || 'http://127.0.0.1:5201/';
const CDP = `http://127.0.0.1:${process.env.CDP_PORT || 9333}`;
const SHOT_DIR = process.env.SCREENSHOT_DIR || '';

const list = await (await fetch(`${CDP}/json/list`)).json();
const page = list.find((t) => t.type === 'page');
if (!page) throw new Error('CDP page target not found');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });

let id = 0;
const pending = new Map();
const runtimeErrors = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) {
    const { resolve, reject } = pending.get(m.id);
    pending.delete(m.id);
    m.error ? reject(new Error(JSON.stringify(m.error))) : resolve(m.result);
    return;
  }
  if (m.method === 'Runtime.exceptionThrown') {
    runtimeErrors.push((m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text || '').slice(0, 240));
  }
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const i = ++id;
  pending.set(i, { resolve, reject });
  ws.send(JSON.stringify({ id: i, method, params }));
});
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = async (name) => {
  if (!SHOT_DIR) return;
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  const r = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(`${SHOT_DIR}/${name}.png`, Buffer.from(r.data, 'base64'));
};
const results = [];
const check = (name, pass, detail) => {
  results.push({ name, pass });
  console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}  ${detail ?? ''}`);
};

await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: BASE_URL });

// 프리로더 완료 대기
let ready = false;
for (let i = 0; i < 60; i += 1) {
  await sleep(500);
  const st = await ev(`(() => { const p=document.querySelector('.arte-preloader'); const b=document.querySelector('.arte-landing__cta'); return { pre: p ? p.dataset.exiting : null, disabled: b?.disabled }; })()`).catch(() => null);
  if (st && st.pre !== 'false' && st.pre !== null && st.disabled === false) { ready = true; break; }
  if (st && st.pre === null && st.disabled === false) { ready = true; break; }
}
check('preloader→landing ready', ready);

// 시작 전 스크롤 잠금 (실제 wheel 이벤트)
await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 960, y: 540, deltaX: 0, deltaY: 1200 });
await sleep(700);
const lockedY = await ev(`Math.round(scrollY)`);
check('scroll locked before start', lockedY === 0, `scrollY=${lockedY}`);

await ev(`window.scrollTo(0, 0)`);
await ev(`document.querySelector('.arte-landing__cta')?.click()`);
await sleep(3400);
check('landing overlay hidden after start', await ev(`document.querySelector('.arte-landing')?.dataset.show === 'false'`));
await ev(`window.scrollTo(0, 0)`);
await sleep(400);

const metrics = await ev(`(() => {
  const sec = (sel, i = 0) => { const el = document.querySelectorAll(sel)[i]; if (!el) return null; const s = el.closest('section') || el; const r = s.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), h: Math.round(r.height) }; };
  return { iw: innerWidth, ih: innerHeight, sh: document.documentElement.scrollHeight,
    waveA: sec('.arte-wave-section[data-tone="entry"]'), waveB: sec('.arte-wave-section[data-tone="exit"]'),
    gallery: sec('.arte-hgallery'), grow: sec('.arte-grow-grid'), split: sec('.arte-split__wrapper'), rows: sec('.arte-rows'),
    growClip: sec('.arte-another'), foot: sec('.arte-foot'), isefe: sec('.arte-isefe'), singles: sec('.arte-singles'),
    blurry: sec('.arte-blurry'), voice: sec('.arte-voice'), mono: [...document.querySelectorAll('.arte-mono')].map((el) => { const s = el.closest('section') || el; const r = s.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), h: Math.round(r.height) }; }),
    grids: [...document.querySelectorAll('.arte-gridscene')].map((el) => { const r = el.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), h: Math.round(r.height) }; }),
    memory: sec('.arte-memory'), finale: sec('.arte-finale'), ending: sec('.arte-ending'),
  };
})()`);
const vh = metrics.ih;
// default offset ['start center','end end'] 진행률 p 지점의 scrollY
const pY = (s, p) => Math.round(s.top - vh / 2 + p * (s.h - vh / 2));
const go = async (y, wait = 900) => { await ev(`window.scrollTo(0, ${y})`); await sleep(wait); };
console.log('METRICS', JSON.stringify({ sh: metrics.sh, galleryH: metrics.gallery.h }));

// 1) Wave 모놀로그 스크럽 (traverse offset: p=.5 → 섹션 top이 뷰포트 상단)
await go(metrics.waveA.top + 50, 700);
const waveMid = await ev(`[...document.querySelectorAll('.arte-wave-section[data-tone="entry"] .arte-wave-text p')].map((p) => ({ op: getComputedStyle(p).opacity, tf: getComputedStyle(p).transform }))`);
check('wave lines visible at center', waveMid.every((x) => Number(x.op) > 0.9), JSON.stringify(waveMid.map((x) => x.op)));
await shot('wave-entry');
await go(metrics.waveA.top - vh + 240, 500);
const waveEarly = await ev(`[...document.querySelectorAll('.arte-wave-section[data-tone="entry"] .arte-wave-text p')].map((p) => Number(getComputedStyle(p).opacity))`);
check('wave lines start faded in', waveEarly.every((o) => o < 0.5), JSON.stringify(waveEarly));

// 2) Gallery
await go(pY(metrics.gallery, 0.5), 1300);
const gHalf = await ev(`(() => ({ tf: getComputedStyle(document.querySelector('[data-gallery-track]')).transform, color: getComputedStyle(document.querySelector('.arte-hgallery__wrapper')).color, h: document.querySelector('.arte-hgallery').style.height }))()`);
check('gallery height/track measured', gHalf.h === '5572px' && gHalf.tf.startsWith('matrix('), JSON.stringify(gHalf));
await go(pY(metrics.gallery, 0.92), 1300);
const gEnd = await ev(`(() => ({ color: getComputedStyle(document.querySelector('.arte-hgallery__wrapper')).color, bg: getComputedStyle(document.querySelector('.arte-hgallery__bg')).opacity }))()`);
check('gallery active bg/white text swap', gEnd.color === 'rgb(255, 255, 255)' && gEnd.bg === '1', JSON.stringify(gEnd));

// 3) Grow grid
await go(pY(metrics.grow, 0.55));
check('grow grid scale', await ev(`getComputedStyle(document.querySelector('.arte-grow-grid')).transform.includes('1.75')`));
await go(pY(metrics.grow, 0.95));
const growEnd = await ev(`(() => ({ full: getComputedStyle(document.querySelector('.arte-grow-full')).opacity, bottom: getComputedStyle(document.querySelector('.arte-grow-bottom')).opacity }))()`);
check('grow full opacity 1 / bottom 0', growEnd.full === '1' && growEnd.bottom === '0', JSON.stringify(growEnd));

// 4) Split slide
await go(pY(metrics.split, 0.9));
const splitTf = await ev(`getComputedStyle(document.querySelector('.arte-split__track')).transform`);
check('split slide translateX', splitTf.includes('matrix') && splitTf !== 'none', splitTf);

// 5) Rows (Reveal)
await go(pY(metrics.rows, 0.5), 1600);
const rowsState = await ev(`[...document.querySelectorAll('.arte-rows__row')].map((r) => ({ h: Math.round(r.getBoundingClientRect().height), op: Number(getComputedStyle(r).opacity) }))`);
check('rows compact + revealed', rowsState.every((r) => r.h === 300) && rowsState.some((r) => r.op > 0.9), JSON.stringify(rowsState));

// 6) Grow clip
await go(pY(metrics.growClip, 0.4));
const growClipState = await ev(`(() => { const cs = getComputedStyle(document.querySelector('.arte-another__full')); return { tf: cs.transform, clip: cs.clipPath }; })()`);
check('grow clip scale .6 + inset 20%', growClipState.tf.includes('0.6') && growClipState.clip.includes('20%'), JSON.stringify(growClipState));

// 7) Timeline
await go(pY(metrics.foot, 0.5));
const footHalf = await ev(`(() => ({ clip: getComputedStyle(document.querySelector('.arte-foot__line')).clipPath, beats: [...document.querySelectorAll('.arte-foot__beat')].map((b) => Number(getComputedStyle(b).opacity)) }))()`);
check('timeline line 50% + beats 1,1,0', footHalf.clip.includes('50%') && footHalf.beats[0] > 0.9 && footHalf.beats[1] > 0.9 && footHalf.beats[2] < 0.1, JSON.stringify(footHalf));

// 8) Isefe (enhanced entry)
await go(pY(metrics.isefe, 0.5));
const isefe = await ev(`(() => { const img = document.querySelector('.arte-isefe__bg img'); const cap = document.querySelector('.arte-isefe__caption'); return { tf: getComputedStyle(img).transform, capOp: Number(getComputedStyle(cap).opacity) }; })()`);
check('isefe zoom drift + caption fade-in', isefe.tf.includes('1.04') && isefe.capOp > 0.5 && isefe.capOp < 0.7, JSON.stringify(isefe));

// 9) Singles hover
await go(metrics.singles.top + 0.3 * metrics.singles.h, 1100);
const box = await ev(`(() => { const c = document.querySelectorAll('.arte-singles__col')[1]; const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y, button: 'none' });
await sleep(900);
check('singles hover clip reveal', (await ev(`getComputedStyle(document.querySelectorAll('.arte-singles__bg img')[1]).clipPath`)).includes('inset(0'), '');

// 10) Blurry
await go(Math.round(metrics.blurry.top - vh + 0.75 * metrics.blurry.h), 1100);
const blurry = await ev(`(() => { const f = document.querySelector('.arte-float[data-index="0"]'); return { tf: getComputedStyle(f).transform, blur: Number(getComputedStyle(f.querySelector('.arte-float__blur')).opacity) }; })()`);
check('blurry parallax + blur release', blurry.tf.includes('matrix') && blurry.blur > 0.7 && blurry.blur < 1, JSON.stringify(blurry));

// 11) Voice (enhanced bg zoom)
await go(pY(metrics.voice, 0.5), 900);
const voice = await ev(`(() => { const img = document.querySelector('.arte-voice .arte-mono__bg img'); return { tf: getComputedStyle(img).transform }; })()`);
check('voice bg zoom drift', voice.tf.includes('1.04'), voice.tf);

// 12) Monologue backgrounds (enhanced)
await go(pY(metrics.mono[0], 0.7), 900);
const mono = await ev(`(() => { const s = document.querySelectorAll('.arte-mono')[0]; const img = s.querySelector('.arte-mono__bg img'); const p = s.querySelector('.arte-mono__text p'); const cs = getComputedStyle(p); return { tf: getComputedStyle(img).transform, op: Number(cs.opacity) }; })()`);
check('monologue bg zoom + text reveal', mono.tf.includes('matrix') && mono.tf !== 'none' && mono.op > 0.97, JSON.stringify(mono));
await shot('monologue');

// 13) Grid scenes (enhanced cols)
await go(pY(metrics.grids[0], 0.9), 1100);
const grid = await ev(`[...document.querySelectorAll('.arte-gridscene')[0].querySelectorAll('.arte-gridscene__col')].map((c) => ({ op: Number(getComputedStyle(c).opacity), tf: getComputedStyle(c).transform }))`);
check('grid column reveal', grid.every((c) => c.op > 0.9), JSON.stringify(grid.map((c) => c.op)));

// 14) Memory (Reveal)
await go(metrics.memory.top + 250, 1600);
const mem = await ev(`(() => { const photos = [...document.querySelectorAll('.arte-memory__photo')]; const first = photos[0]; const cs = getComputedStyle(first); return { count: photos.length, firstOp: Number(cs.opacity), firstLeft: cs.left, firstTop: cs.top, bg: getComputedStyle(document.querySelector('.arte-memory')).backgroundImage.slice(0, 40) }; })()`);
check('memory photos reveal + layout', mem.count === 23 && mem.firstOp > 0.9 && mem.firstLeft !== 'auto' && mem.firstTop !== 'auto', JSON.stringify(mem));
await shot('memory');
await go(metrics.memory.top + metrics.memory.h - vh, 1600);
const memText = await ev(`(() => { const t = document.querySelector('.arte-memory__text'); return { op: Number(getComputedStyle(t).opacity), top: getComputedStyle(t).top }; })()`);
check('memory text reveal', memText.op > 0.9, JSON.stringify(memText));

// 15) Finale
await go(pY(metrics.finale, 0.75), 1000);
const fin = await ev(`(() => { const f = document.querySelector('.arte-finale__f'); const i = document.querySelector('.arte-finale__i'); return { f: getComputedStyle(f).opacity, i: Number(getComputedStyle(i).opacity) }; })()`);
check('finale bg crossfade', fin.f === '0' && Math.abs(fin.i - 0.6818) < 0.02, JSON.stringify(fin));
await go(pY(metrics.finale, 0.92), 1000);
const fin2 = await ev(`(() => { const t = document.querySelectorAll('.arte-finale__text'); return { a: getComputedStyle(t[0]).opacity, b: Number(getComputedStyle(t[1]).opacity) }; })()`);
check('finale text swap', fin2.a === '0' && Math.abs(fin2.b - 0.5) < 0.02, JSON.stringify(fin2));
await shot('finale');

// 16) Ending
await go(metrics.ending.top, 1300);
check('ending thanks visible', (await ev(`getComputedStyle(document.querySelector('.arte-ending .arte-disclaimer')).opacity`)) === '1');

// 17) Mobile pass
await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
await send('Page.navigate', { url: BASE_URL });
await sleep(6000);
await ev(`document.querySelector('.arte-landing__cta')?.click()`);
await sleep(3300);
const mobile = await ev(`(() => {
  const rows = document.querySelector('.arte-rows'); const rr = rows.querySelector('.arte-rows__row'); const im = rr.querySelector('.arte-rows__images');
  const meta = getComputedStyle(document.querySelector('.arte-singles__meta'));
  return { iw: innerWidth, ih: innerHeight, sw: document.documentElement.scrollWidth, rowsH: Math.round(rows.getBoundingClientRect().height), rowH: Math.round(rr.getBoundingClientRect().height), imgsH: Math.round(im.getBoundingClientRect().height), metaMB: meta.marginBottom };
})()`);
check('mobile no horizontal overflow', mobile.sw === mobile.iw, JSON.stringify(mobile));
check('mobile rows fit', mobile.rowsH === 1182 && mobile.imgsH === 140, `rowsH=${mobile.rowsH}, imgsH=${mobile.imgsH}`);
check('mobile singles meta clear', mobile.metaMB === '56px', `marginBottom=${mobile.metaMB}`);

check('no runtime exceptions', runtimeErrors.length === 0, runtimeErrors.slice(0, 3).join(' | '));

const failed = results.filter((r) => !r.pass);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
ws.close();
process.exit(failed.length ? 1 : 0);
