/* ==========================================================================
   PAGE-FLIP SOUND — synthesised with the Web Audio API (no audio file needed).
   Only ever called after a user click, so it respects autoplay rules.
   ========================================================================== */
(function () {
  let ctx = null;
  const KEY = "sherin-portfolio-muted";
  let muted = false;
  try { muted = localStorage.getItem(KEY) === "1"; } catch (e) {}

  function noiseBuffer(c, seconds) {
    const len = Math.floor(c.sampleRate * seconds);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      // slightly "brown" noise sounds more like paper than white noise
      const w = Math.random() * 2 - 1;
      last = (last + 0.06 * w) / 1.06;
      d[i] = last * 3.2 + w * 0.35;
    }
    return buf;
  }

  function burst(c, t0, dur, f0, f1, q, gain) {
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, dur + 0.05);
    const bp = c.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t0);
    bp.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp).connect(g).connect(c.destination);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  function playFlip() {
    if (muted) return;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      const t = ctx.currentTime + 0.02;
      burst(ctx, t, 0.42, 3800, 900, 0.9, 0.55);         // the swoosh of the page
      burst(ctx, t + 0.05, 0.3, 6000, 2500, 2.5, 0.18);  // crisp paper texture
      burst(ctx, t + 0.38, 0.09, 1200, 400, 1.2, 0.7);   // the soft "slap" as it lands
    } catch (e) { /* audio is optional */ }
  }

  window.FlipSound = {
    play: playFlip,
    isMuted: () => muted,
    setMuted(v) {
      muted = !!v;
      try { localStorage.setItem(KEY, muted ? "1" : "0"); } catch (e) {}
      if (muted && ctx) ctx.suspend && ctx.suspend();
      if (!muted && ctx) ctx.resume && ctx.resume();
    },
  };
})();
