// The race owns the clock, accepted taps and draws. This view never samples a roll.
function createCheerUI(view, onTap) {
  const button = document.createElement('button');
  button.id = 'cheerRace';
  button.type = 'button';
  button.hidden = button.disabled = true;
  button.innerHTML = `
    <svg aria-hidden="true" focusable="false" viewBox="0 0 540 150">
      <defs>
        <linearGradient id="cheerGold" x2=".15" y2="1">
          <stop stop-color="#fffac7"/><stop offset=".18" stop-color="#ffcd60"/>
          <stop offset=".4" stop-color="#dc8520"/><stop offset=".67" stop-color="#fff5a9"/>
          <stop offset=".82" stop-color="#ffcb50"/><stop offset="1" stop-color="#9c4812"/>
        </linearGradient>
        <linearGradient id="cheerRed" x2="0" y2="1">
          <stop stop-color="#fa5830"/><stop offset=".49" stop-color="#d31c19"/>
          <stop offset=".5" stop-color="#b10a17"/><stop offset="1" stop-color="#770d18"/>
        </linearGradient>
        <linearGradient id="cheerGreen" x2="0" y2="1">
          <stop stop-color="#259868"/><stop offset=".49" stop-color="#00664a"/>
          <stop offset=".5" stop-color="#00543d"/><stop offset="1" stop-color="#003122"/>
        </linearGradient>
      </defs>
      <path fill="#692805" d="M36 8H504L539 42V114L504 149H36L1 114V42Z"/>
      <path fill="url(#cheerGold)" stroke="#7a340b" stroke-width="3"
            d="M36 2H504L538 36V108L504 142H36L2 108V36Z"/>
      <path class="cheerPlate" fill="url(#cheerRed)" stroke="#7a330e" stroke-width="5"
            d="M39 12H501L528 39V105L501 132H39L12 105V39Z"/>
      <path fill="#fff6b9" fill-opacity=".19" d="M39 15H231L15 72V39ZM15 72L121 42L42 101ZM499 15H454L525 71V40Z"/>
      <path fill="#470420" fill-opacity=".26" d="M16 105L40 129H189L15 72ZM498 129L525 104V72L418 129ZM525 72L499 17L463 73Z"/>
      <path fill="none" stroke="#ffe994" stroke-width="2.5" d="M43 19H497L520 42V102L497 125H43L20 102V42Z"/>
      <path fill="#fffbe0" d="M36 4L232 4L38 10L5 34ZM503 4L535 36L501 10L366 4Z"/>
      <g class="cheerHorn">
        <path fill="#5c2b12" stroke="#592310" stroke-width="6" stroke-linejoin="round"
              d="M49 68L75 60L102 30L127 93L82 87L91 108L73 113L63 93L55 94Z"/>
        <path fill="#df8823" d="M63 90L77 83L89 106L73 111Z"/>
        <path fill="#fff2a4" d="M63 90L70 87L78 109L73 111Z"/>
        <path fill="#ffcd49" d="M48 67L75 58L82 84L56 92Z"/>
        <path fill="#fffad5" d="M48 67L75 58L77 66L51 76Z"/>
        <path fill="#af5612" d="M54 83L80 76L82 84L56 92Z"/>
        <path fill="#fff5a8" d="M69 60L102 27L126 90L79 86Z"/>
        <path fill="#ffbd2f" d="M69 60L102 27L107 44L73 71Z"/>
        <path fill="#fffcd8" d="M69 60L102 27L87 55Z"/>
        <path fill="#ed9626" d="M76 78L119 69L126 90L79 86Z"/>
        <path fill="#8e3e0d" d="M79 86L101 73L126 90Z"/>
        <path fill="#af5011" stroke="#ffe473" stroke-width="4" d="M102 28L116 36L130 80L126 90Z"/>
        <path fill="#fff4a8" d="M122 36L130 17L137 22ZM130 49L151 35L154 45ZM135 61L157 60L154 69Z"/>
      </g>
      <path fill="url(#cheerGold)" d="M479 50L484 65L497 71L484 77L479 93L474 77L461 71L474 65Z"/>
      <path fill="#fff6ae" d="M464 37L466 44L472 47L466 50L464 57L462 50L456 47L462 44Z"/>
    </svg>
    <span class="cheerLabel" aria-hidden="true"></span>
    <span class="cheerMeter" aria-hidden="true"><i></i></span>
    <span class="cheerFlash" aria-hidden="true"></span>`;
  const live = document.createElement('span');
  live.className = 'sr';
  live.setAttribute('role', 'status');
  view.append(button, live);
  const cut = createCheerCutIn(view);
  const caption = button.querySelector('.cheerLabel');
  const fill = button.querySelector('.cheerMeter i');
  const names = ['最初の直線', 'コーナー', '最終直線'];
  let stage = -1, generation = 0, pressed = null, lastTap = -Infinity, lastStep = -1;
  // Reject a press held across a cut or pause, and rapid second taps.
  button.addEventListener('pointerdown', () => { pressed = generation; });
  button.addEventListener('pointercancel', () => { pressed = -1; });
  button.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (e.repeat) e.preventDefault();
    else pressed = generation;
  });
  button.addEventListener('click', () => {
    const valid = pressed === null || pressed === generation;
    pressed = null;
    const now = performance.now();
    if (!valid || button.hidden || button.disabled || stage < 0 || now - lastTap < 360) return;
    lastTap = now;
    onTap(stage);
  });
  function show(next, progress) {
    cut.hide();
    if (next !== stage || button.hidden || button.disabled) {
      generation++;
      stage = next;
      live.textContent = '';
      button.dataset.cue = 'ready';
      caption.textContent = '応援する！';
      button.setAttribute('aria-label', names[stage] + '、応援する！');
      button.disabled = button.hidden = false;
      lastStep = -1;
    }
    const step = Math.round(300 * Math.min(1, Math.max(0, 1 - progress)));
    if (step !== lastStep) {
      fill.style.transform = 'scaleX(' + step / 300 + ')';
      lastStep = step;
    }
  }
  function feedback(next, active, fraction, horseName) {
    if (active) cut.paint(fraction, horseName);
    else cut.hide();
    if (next === stage && !button.hidden && button.disabled) return;
    generation++;
    stage = next;
    const text = active ? '応援発動！' : '応援を届けた！';
    button.disabled = true;
    button.dataset.cue = active ? 'active' : 'sent';
    button.hidden = false;
    live.textContent = text;
    caption.textContent = '応援を届けた！';
    button.setAttribute('aria-label', caption.textContent);
  }
  function hide() {
    cut.hide();
    if (button.hidden) return;
    generation++;
    button.hidden = button.disabled = true;
    stage = -1;
    live.textContent = '';
  }
  return { show, feedback, hide };
}

// The cut-in follows the current acceptance record. No timer, random draw or
// race outcome is needed to paint it, even if playback pauses mid-animation.
function createCheerCutIn(view) {
  const cutIn = document.createElement('div');
  cutIn.id = 'cheerCutIn';
  cutIn.hidden = true;
  cutIn.setAttribute('aria-hidden','true'); // The existing live region announces activation.
  cutIn.innerHTML = `
    <div class="cheerBand">
      <img class="cheerArt" src="rc_cheer.webp" width="2172" height="724" alt="" decoding="sync" draggable="false">
      <i class="cheerGlint"></i>
      <svg class="cheerWords" viewBox="0 0 1080 360" focusable="false">
        <defs>
          <linearGradient id="cheerFoil" x2="0" y2="1">
            <stop stop-color="#fff0a6"/><stop offset=".18" stop-color="#fffce6"/>
            <stop offset=".43" stop-color="#ffe183"/><stop offset=".54" stop-color="#ffbb26"/>
            <stop offset=".82" stop-color="#ffdf65"/><stop offset="1" stop-color="#fff39e"/>
          </linearGradient>
          <linearGradient id="cheerTrim">
            <stop stop-color="#ffc449" stop-opacity="0"/><stop offset=".25" stop-color="#ffc449"/>
            <stop offset=".5" stop-color="#ffffd7"/><stop offset=".75" stop-color="#ffc449"/>
            <stop offset="1" stop-color="#ffc449" stop-opacity="0"/>
          </linearGradient>
          <g id="cheerShout" font-size="115" font-weight="900" text-anchor="middle">
            <text>応援発動<tspan font-size="126" dx="3">!</tspan></text>
          </g>
          <path id="cheerDiamond" d="M0 -15L7 -4L19 0L7 4L0 15L-7 4L-19 0L-7 -4Z"/>
        </defs>
        <g class="cheerIdentity" text-anchor="middle" font-weight="700">
          <path d="M500 92H588M956 92H1044" stroke="url(#cheerTrim)" stroke-width="4"/>
          <use href="#cheerDiamond" x="567" y="92" fill="url(#cheerFoil)"/>
          <use href="#cheerDiamond" x="977" y="92" fill="url(#cheerFoil)"/>
          <text class="cheerHorseName" x="772" y="107" fill="#fff5ce" stroke="#500300" paint-order="stroke" stroke-width="6"/>
        </g>
        <g transform="translate(769 261) skewX(-9)" stroke-linejoin="round">
          <use href="#cheerShout" y="8" fill="#580500" stroke="#370200" stroke-width="19"/>
          <use href="#cheerShout" y="4" fill="#b54000" stroke="#ffb02b" stroke-width="10"/>
          <use href="#cheerShout" fill="url(#cheerFoil)" stroke="#6a1303" stroke-width="8" paint-order="stroke"/>
          <use href="#cheerShout" fill="url(#cheerFoil)" stroke="#fff6be" stroke-width="1.4"/>
        </g>
        <path d="M493 302L766 298L1033 302L766 306Z" fill="url(#cheerTrim)"/>
        <path d="M766 288L791 302L766 316L741 302Z" fill="#8b2604" stroke="#ffd474" stroke-width="3"/>
        <path d="M766 294L782 302L766 310L750 302Z" fill="url(#cheerFoil)"/>
      </svg>
      <i class="cheerSweep"></i>
    </div>
    <svg class="cheerEmbers" viewBox="0 0 1080 360" focusable="false">
      <path fill="#ffb128" d="M75 -62l53 23 -67 11Z M285 -7l10 -28 28 12Z M542 -54l18 33 -33 -9Z M887 -31l49 -3 -29 20Z M977 404l-24 -34 62 10Z M700 438l-5 -35 31 -14Z M480 370l-48 29 33 -2Z M105 381l-29 35 66 -16Z"/>
      <path fill="#ffef98" d="M75 -62l8 21 45 2Z M285 -7l10 -28 4 15Z M542 -54l18 33 -14 -13Z M887 -31l49 -3 -28 8Z M977 404l12 -19 26 -5Z M700 438l-5 -35 12 7Z M480 370l-48 29 25 -8Z M105 381l37 19 -37 -8Z"/>
      <path fill="#fff7b1" d="M-38 -9L385 -25L200 -14Z M600 -11L1034 -15L861 -9Z M103 390L400 368L314 380Z M642 377L1067 375L883 380Z"/>
    </svg>`;
  view.append(cutIn);
  // Decode before the first tap, even while the band is off screen.
  const art = cutIn.querySelector('.cheerArt');
  if (art.decode) art.decode().catch(() => {});
  const words = cutIn.querySelector('.cheerWords');
  const title = cutIn.querySelector('.cheerHorseName');
  const eye = cutIn.querySelector('.cheerGlint');
  const streak = cutIn.querySelector('.cheerSweep');
  const sparks = cutIn.querySelector('.cheerEmbers');
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const clamp = x => Math.max(0, Math.min(x, 1));
  function paint(fraction, name) {
    if (cutIn.hidden) {
      title.textContent = name;
      title.setAttribute('font-size', Math.min(47, 362 / Math.max(1,Array.from(name).length)));
      cutIn.hidden = false;
    }
    if (reduce?.matches) {
      cutIn.style.transform = 'none';
      words.style.transform = 'none';
      eye.style.opacity = streak.style.opacity = sparks.style.opacity = '0';
      return;
    }
    const p = clamp(fraction);
    const enter = (1 - clamp(p/.122))**3;
    const exit = clamp((p-.856)/.144)**3;
    const punch = clamp((p-.045)/.135);
    const flash = 1 - clamp(Math.abs(p-.25)/.18);
    cutIn.style.transform = 'translate3d('+(-108*enter+108*exit)+'%,0,0)';
    words.style.transform = 'translate3d('+(60*(1-punch)**3)+'%,0,0) scale('+
      (1 + .075*Math.sin(punch*Math.PI))+')';
    eye.style.transform = 'scale(' + (.26+flash*.85) + ')';
    eye.style.opacity = .24+.76*flash;
    streak.style.transform = 'translate3d('+(660*clamp((p-.17)/.52)-130)+'%,0,0) skewX(-20deg)';
    sparks.style.transform = 'translate3d('+(16-32*p)+'%,0,0) scaleY('+(1+.35*p)+')';
    sparks.style.opacity = .94 * clamp((p-.09)/.1) * (1-clamp((p-.53)/.31));
  }
  function hide(){ if(!cutIn.hidden)cutIn.hidden=true; }
  return {paint,hide};
}
