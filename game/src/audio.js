// Cinderhollow — procedural sound: tiny WebAudio bleeps, no audio files.
// One clear job: every sound effect, synthesized, mutable, failure-proof.
window.CH = window.CH || {};
CH._audio = { ctx: null, muted: false };

CH._ac = function () {
  if (CH._audio.muted) return null;
  try {
    if (!CH._audio.ctx) CH._audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (CH._audio.ctx.state === 'suspended') CH._audio.ctx.resume();
    return CH._audio.ctx;
  } catch (e) { return null; }
};

CH._tone = function (freq, dur, type, vol, slideTo) {
  const ac = CH._ac(); if (!ac) return;
  try {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.08, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(); o.stop(ac.currentTime + dur);
  } catch (e) { /* audio is garnish, never fatal */ }
};

CH.sfx = function (name) {
  if (CH._audio.muted) return;
  switch (name) {
    case 'chop': CH._tone(140, 0.09, 'square', 0.06, 70); break;
    case 'pickup': CH._tone(660, 0.08, 'sine', 0.06, 990); break;
    case 'craft': CH._tone(520, 0.12, 'triangle', 0.07, 780); CH._tone(780, 0.1, 'triangle', 0.05, 1040); break;
    case 'build': CH._tone(220, 0.15, 'square', 0.06, 110); CH._tone(330, 0.12, 'square', 0.05, 165); break;
    case 'eat': CH._tone(300, 0.1, 'sine', 0.06, 420); break;
    case 'heal': CH._tone(440, 0.2, 'sine', 0.06, 660); break;
    case 'cook': CH._tone(180, 0.25, 'sawtooth', 0.04, 90); break;
    case 'hurt': CH._tone(200, 0.18, 'sawtooth', 0.09, 60); break;
    case 'bite': CH._tone(160, 0.14, 'sawtooth', 0.09, 50); break;
    case 'wolfdie': CH._tone(320, 0.3, 'sawtooth', 0.07, 60); break;
    case 'howl': CH._tone(480, 0.9, 'sine', 0.045, 720); setTimeout(() => CH._tone(620, 0.7, 'sine', 0.035, 500), 250); break;
    case 'wisp': CH._tone(880, 0.2, 'sine', 0.05, 440); break;
    case 'beacon': CH._tone(196, 0.6, 'triangle', 0.08, 392); CH._tone(294, 0.6, 'triangle', 0.06, 588); break;
    case 'dawn': CH._tone(392, 0.4, 'triangle', 0.06, 523); CH._tone(523, 0.5, 'triangle', 0.05, 659); break;
    case 'rain': CH._tone(1200, 0.3, 'sine', 0.015, 900); break;
    default: break;
  }
};

CH.toggleMute = function () { CH._audio.muted = !CH._audio.muted; return CH._audio.muted; };
