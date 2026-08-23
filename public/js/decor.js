// ============ DECORATIVE LAYER ============
// 1) Scattered vocabulary words in the background drift opposite to the cursor (parallax).
// 2) The developer badge is a small fixed avatar bubble that expands into a card on tap —
//    it lives in its own fixed layer so it never depends on page scroll height or screen width.

(function initParallax() {
  const words = document.querySelectorAll('.floating-word');
  if (!words.length) return;

  let targetX = 0, targetY = 0;
  let curX = 0, curY = 0;
  let cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  let raf = null;

  function onMove(e) {
    const point = e.touches ? e.touches[0] : e;
    targetX = point.clientX - cx;
    targetY = point.clientY - cy;
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function tick() {
    // ease toward target for a smooth, slightly delayed drift
    curX += (targetX - curX) * 0.06;
    curY += (targetY - curY) * 0.06;
    words.forEach(w => {
      const depth = parseFloat(w.dataset.depth || '0.03');
      const tx = (-curX * depth).toFixed(2);
      const ty = (-curY * depth).toFixed(2);
      w.style.setProperty('--tx', tx + 'px');
      w.style.setProperty('--ty', ty + 'px');
    });
    if (Math.abs(targetX - curX) > 0.1 || Math.abs(targetY - curY) > 0.1) {
      raf = requestAnimationFrame(tick);
    } else {
      raf = null;
    }
  }

  window.addEventListener('mousemove', onMove, { passive: true });
  window.addEventListener('touchmove', onMove, { passive: true });
  window.addEventListener('resize', () => {
    cx = window.innerWidth / 2;
    cy = window.innerHeight / 2;
  });
})();

(function initDevBadge() {
  const badge = document.getElementById('devBadge');
  const card = document.getElementById('devCard');
  const closeBtn = document.getElementById('devCardClose');
  if (!badge || !card) return;

  function open() {
    card.classList.add('open');
    badge.classList.add('active');
    badge.setAttribute('aria-expanded', 'true');
  }
  function close() {
    card.classList.remove('open');
    badge.classList.remove('active');
    badge.setAttribute('aria-expanded', 'false');
  }
  function toggle() {
    if (card.classList.contains('open')) close(); else open();
  }

  badge.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });
  closeBtn.addEventListener('click', (e) => { e.stopPropagation(); close(); });
  document.addEventListener('click', (e) => {
    if (card.classList.contains('open') && !card.contains(e.target) && e.target !== badge) close();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
})();
