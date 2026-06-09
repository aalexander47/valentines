/* ── AMBIENT BACKGROUND ──────────────────────────────────────── */
(function () {
  // Stars
  const sc = document.getElementById('stars');
  for (let i = 0; i < 130; i++) {
    const s = document.createElement('div');
    s.className = 'star';
    const sz = Math.random() * 2.2 + .4;
    s.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random()*100}%;top:${Math.random()*100}%;`
      + `--d:${2+Math.random()*4}s;--dl:-${Math.random()*6}s;`
      + `--lo:${.04+Math.random()*.1};--hi:${.35+Math.random()*.55};`;
    sc.appendChild(s);
  }
  // Dust
  const pc = document.getElementById('particles');
  const cols = ['#c8a44a','#e9cc7a','#9b8fbe','#f4e4c0'];
  for (let i = 0; i < 22; i++) {
    const d = document.createElement('div');
    d.className = 'dust';
    const sz = Math.random() * 4 + 1.5;
    d.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random()*100}%;`
      + `background:${cols[Math.floor(Math.random()*cols.length)]};`
      + `--d:${14+Math.random()*18}s;--dl:-${Math.random()*18}s;--op:${.15+Math.random()*.3};`;
    pc.appendChild(d);
  }
})();

/* ── STATE ───────────────────────────────────────────────────── */
const envelopes = [
  { msg: "Not quite here… but you're getting warmer." },
  { msg: "So close now. Just one more seal to break." },
  { msg: "You found it. The surprise is yours." },
];

let step = 0;
let busy = false;

/* ── ELEMENTS ────────────────────────────────────────────────── */
const screenIntro  = document.getElementById('screenIntro');
const screenGame   = document.getElementById('screenGame');
const screenReveal = document.getElementById('screenReveal');
const btnBegin     = document.getElementById('btnBegin');
const envelope     = document.getElementById('envelope');
const letter       = document.getElementById('letter');
const letterMsg    = document.getElementById('letterMsg');
const tapHint      = document.getElementById('tapHint');
const btnNext      = document.getElementById('btnNext');
const btnCelebrate = document.getElementById('btnCelebrate');
const btnRestart   = document.getElementById('btnRestart');

/* ── TRANSITIONS ─────────────────────────────────────────────── */
function goTo(from, to) {
  from.classList.add('exit-up');
  from.classList.remove('active');
  setTimeout(() => { from.classList.remove('exit-up'); to.classList.add('active'); }, 680);
}

/* ── PREPARE ENVELOPE ────────────────────────────────────────── */
function prepEnvelope() {
  // Reset all classes & inline styles
  envelope.classList.remove('opened');
  envelope.classList.add('idle');
  letter.classList.remove('rising');
  letterMsg.textContent = envelopes[step].msg;
  btnNext.classList.add('hidden');
  btnNext.classList.remove('visible');
  tapHint.classList.remove('hidden-hint');

  // Force reflow so transition triggers fresh
  void envelope.offsetWidth;
}

/* ── OPEN ENVELOPE ───────────────────────────────────────────── */
function openEnvelope() {
  if (busy || envelope.classList.contains('opened')) return;
  busy = true;

  // Hide tap hint
  tapHint.classList.add('hidden-hint');

  // Remove idle hover state
  envelope.classList.remove('idle');

  // Tiny scale-down on click, then open
  envelope.style.transform = 'scale(.97)';
  setTimeout(() => { envelope.style.transform = ''; }, 180);

  // 1. Break seal → flap opens
  setTimeout(() => {
    envelope.classList.add('opened');

    // Small confetti from seal position
    const sr = document.querySelector('.wax-seal').getBoundingClientRect();
    burst(sr.left + sr.width / 2, sr.top + sr.height / 2, 28);
  }, 200);

  // 2. Letter rises (handled by CSS .rising class)
  setTimeout(() => {
    letter.classList.add('rising');
  }, 320);

  // 3. After letter text appears, show next button or go to reveal
  setTimeout(() => {
    step++;
    if (step < envelopes.length) {
      btnNext.classList.remove('hidden');
      requestAnimationFrame(() => btnNext.classList.add('visible'));
    } else {
      // Final — go to reveal
      burst(window.innerWidth / 2, window.innerHeight / 2, 100);
      setTimeout(() => {
        goTo(screenGame, screenReveal);
        setTimeout(() => burst(window.innerWidth / 2, window.innerHeight / 3, 70), 400);
      }, 700);
    }
    busy = false;
  }, 1400);
}

/* ── NEXT ENVELOPE ───────────────────────────────────────────── */
function nextEnvelope() {
  if (busy) return;
  busy = true;

  // Fade & slide out
  const scene = document.querySelector('.envelope-scene');
  scene.style.transition = 'opacity .3s ease, transform .3s ease';
  scene.style.opacity = '0';
  scene.style.transform = 'translateX(-22px)';

  setTimeout(() => {
    prepEnvelope();
    scene.style.transition = 'none';
    scene.style.opacity = '0';
    scene.style.transform = 'translateX(22px)';

    requestAnimationFrame(() => requestAnimationFrame(() => {
      scene.style.transition = 'opacity .38s ease, transform .38s ease';
      scene.style.opacity = '1';
      scene.style.transform = 'translateX(0)';
      busy = false;
    }));
  }, 310);
}

/* ── CONFETTI ────────────────────────────────────────────────── */
function burst(cx, cy, n) {
  const layer = document.createElement('div');
  layer.className = 'confetti-layer';
  document.body.appendChild(layer);

  const palette = ['#c8a44a','#e9cc7a','#f4e4c0','#9b8fbe','#5a4e7a','#fff','#f0c040','#a3c4f3'];
  const shapes  = ['rect','circle','ribbon'];

  for (let i = 0; i < n; i++) {
    const el   = document.createElement('div');
    el.className = 'conf';
    const shape = shapes[i % shapes.length];
    const color = palette[Math.floor(Math.random() * palette.length)];
    const w     = 5 + Math.random() * 8;
    const h     = shape === 'ribbon' ? w * 2.5 : w;
    const x     = cx + (Math.random() - .5) * 220;
    const spin  = (Math.random() > .5 ? 1 : -1) * (300 + Math.random() * 400);
    const dur   = 1.4 + Math.random() * 1.3;
    const dl    = Math.random() * .35;

    el.style.cssText =
      `left:${x}px;top:${cy - 10}px;`
      + `width:${w}px;height:${h}px;`
      + `background:${color};`
      + `border-radius:${shape === 'circle' ? '50%' : '2px'};`
      + `--d:${dur}s;--dl:${dl}s;--sp:${spin}deg;`;
    layer.appendChild(el);
  }
  setTimeout(() => layer.remove(), 3200);
}

/* ── RESET ───────────────────────────────────────────────────── */
function resetAll() {
  step = 0;
  busy = false;
  const scene = document.querySelector('.envelope-scene');
  scene.style.cssText = '';
  prepEnvelope();
  screenReveal.classList.remove('active');
  screenIntro.classList.add('active');
}

/* ── EVENTS ──────────────────────────────────────────────────── */
btnBegin.addEventListener('click', () => {
  goTo(screenIntro, screenGame);
  step = 0;
  setTimeout(prepEnvelope, 700);
});

envelope.addEventListener('click', openEnvelope);
envelope.addEventListener('keydown', e => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openEnvelope(); }
});

btnNext.addEventListener('click', nextEnvelope);
btnCelebrate.addEventListener('click', () => {
  burst(window.innerWidth / 2, window.innerHeight / 3, 110);
  setTimeout(() => burst(window.innerWidth * .2, window.innerHeight / 2, 50), 250);
  setTimeout(() => burst(window.innerWidth * .8, window.innerHeight / 2, 50), 450);
});
btnRestart.addEventListener('click', resetAll);