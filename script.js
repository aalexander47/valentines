// Evasive No button + enlarging Yes button + show GIF on Yes click
const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const buttonsArea = document.querySelector('.buttons');
const modal = document.getElementById('modal');
const celebrate = document.getElementById('celebrate');
const caption = document.getElementById('caption');

function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }

// Move No button to a random non-overlapping position inside .buttons
function moveNoButton() {
  const area = buttonsArea.getBoundingClientRect();
  const yesRect = yesBtn.getBoundingClientRect();
  const noRect = noBtn.getBoundingClientRect();
  const maxAttempts = 12;
  let left, top, attempts=0;
  do {
    left = Math.random() * (area.width - noRect.width);
    top = Math.random() * (area.height - noRect.height);
    attempts++;
  } while (overlaps({left, top, width:noRect.width, height:noRect.height},
                    {left: yesRect.left - area.left, top: yesRect.top - area.top, width: yesRect.width, height: yesRect.height})
           && attempts < maxAttempts);

  noBtn.style.position = 'absolute';
  noBtn.style.left = `${clamp(left, 0, area.width - noRect.width)}px`;
  noBtn.style.top = `${clamp(top, 0, area.height - noRect.height)}px`;
}

// Place No button side-by-side with Yes (initial layout)
function placeNoNextToYes() {
  const area = buttonsArea.getBoundingClientRect();
  const yesRect = yesBtn.getBoundingClientRect();
  const noRect = noBtn.getBoundingClientRect();
  const gap = 14; // px gap between buttons
  const left = (yesRect.right - area.left) + gap;
  const top = (area.height - noRect.height) / 2;
  noBtn.style.position = 'absolute';
  noBtn.style.left = `${clamp(left, 0, area.width - noRect.width)}px`;
  noBtn.style.top = `${clamp(top, 0, area.height - noRect.height)}px`;
}

function overlaps(a, b){
  return !(a.left + a.width < b.left || a.left > b.left + b.width || a.top + a.height < b.top || a.top > b.top + b.height);
}

// (Note: keep a single mousemove handler later in file for Yes hover scaling)

// Make No button evade on hover or when pointer gets near it
noBtn.addEventListener('mouseenter', moveNoButton);
noBtn.addEventListener('click', (e) => { // if it ever gets clicked, bounce it away
  e.preventDefault();
  moveNoButton();
});

// On small screens where hover isn't available, also move No when it's touched
noBtn.addEventListener('touchstart', (e) => { e.preventDefault(); moveNoButton(); }, {passive:false});

// Make the shy emoji step away when user hovers the No button
// removed shy/devil interactions; keep No evasive behavior

// Create confetti burst originating near the card
function createConfettiBurst(fromRect, count = 120) {
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);

  const colors = ['#ff4da6','#ffd166','#6ee7b7','#7dd3fc','#f783ac','#f59e0b'];
  for (let i=0;i<count;i++){
    const c = document.createElement('div');
    c.className = 'confetti';
    const w = 10 + Math.random()*16;
    const h = 12 + Math.random()*20;
    c.style.width = `${w}px`;
    c.style.height = `${h}px`;
    c.style.background = colors[Math.floor(Math.random()*colors.length)];
    // start position near center of card
    const startX = fromRect.left + (Math.random()*fromRect.width);
    const startY = fromRect.top + (Math.random()*fromRect.height);
    c.style.left = `${startX}px`;
    c.style.top = `${startY}px`;
    // random trajectory
    const dx = (Math.random()-0.5) * (300 + Math.random()*700); // left/right bigger spread
    const dy = - (300 + Math.random()*900); // up stronger
    const rot = `${(Math.random()*720 - 360)}deg`;
    c.style.setProperty('--tx', `${dx}px`);
    c.style.setProperty('--ty', `${dy}px`);
    c.style.setProperty('--rot', rot);
    container.appendChild(c);
  }

  // remove container after animation
  setTimeout(()=>{ container.remove(); }, 3400);
}

// Yes click: spawn confetti from behind card, then hide modal and show GIF
yesBtn.addEventListener('click', () => {
  const card = document.querySelector('.card');
  const rect = card.getBoundingClientRect();
  // spawn burst from behind the card
  createConfettiBurst(rect, 120);
  // small delay so burst appears to originate from behind
  setTimeout(()=>{
    modal.classList.add('hidden');
    celebrate.classList.remove('hidden');
  }, 150);
});

// Make the Yes button more dramatic when cursor near
document.addEventListener('mousemove', (e) => {
  const rect = yesBtn.getBoundingClientRect();
  const cx = rect.left + rect.width/2;
  const cy = rect.top + rect.height/2;
  const dx = e.clientX - cx;
  const dy = e.clientY - cy;
  const dist = Math.sqrt(dx*dx + dy*dy);
  const threshold = 260; // px
  if (dist < threshold) {
    const scale = clamp(1 + (threshold - dist)/threshold * 1.2, 1, 2.4);
    yesBtn.style.transform = `scale(${scale})`;
  } else {
    yesBtn.style.transform = '';
  }
});

// Keep No button within bounds on resize
window.addEventListener('resize', () => {
  // Ensure No stays absolutely positioned so Yes remains in place
  noBtn.style.position = 'absolute';
  placeNoNextToYes();
});

// Small enhancement: if user tries to tab to No, move it

noBtn.addEventListener('focus', moveNoButton);

// Place No initially (keep Yes fixed)
window.addEventListener('DOMContentLoaded', () => {
  noBtn.style.position = 'absolute';
  placeNoNextToYes();
  // reveal caption
  requestAnimationFrame(()=>{
    if (caption) caption.classList.add('risen');
  });
});
// removed emoji positioning logic
