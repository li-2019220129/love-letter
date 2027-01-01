/* ============================================================
   给小盈同学的一封信 —— 交互脚本
   ============================================================ */
(function () {
  'use strict';

  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const rnd = (min, max) => min + Math.random() * (max - min);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------
     元素引用
     ------------------------------------------------------------ */
  const body = document.body;
  const intro = $('#intro');
  const envelope = $('#envelope');
  const seal = $('#seal');
  const letterScene = $('#letterScene');
  const askBtns = $('#askBtns');
  const askNote = $('#askNote');
  const celebrate = $('#celebrate');
  const musicBtn = $('#musicBtn');
  const lightbox = $('#lightbox');
  const lightboxImg = $('#lightboxImg');
  const lightboxCap = $('#lightboxCap');

  const initialAskHTML = askBtns.innerHTML;
  let btnYes = $('#btnYes');
  let btnNo = $('#btnNo');

  let state = 'intro'; // intro | opening | asking | accepted

  /* ============================================================
     1. 背景飘落的花瓣 / 小爱心
     ============================================================ */
  function buildPetals() {
    const wrap = $('#petals');
    if (!wrap || reducedMotion) return;
    const glyphs = ['♥', '♥', '♥', '♥', '✿', '❀', '♡'];
    const colors = ['#ff9fb4', '#ffc2d1', '#ffd9a8', '#ffb3c6', '#f7a8b8', '#ffe0ea', '#f6c27a'];
    const count = window.innerWidth < 620 ? 11 : 18;
    let html = '';
    for (let i = 0; i < count; i++) {
      const g = pick(glyphs);
      html += `<span class="petal${g === '♥' || g === '♡' ? ' is-heart' : ''}" style="`
        + `--x:${rnd(0, 100).toFixed(1)}%;`
        + `--s:${rnd(12, 26).toFixed(1)}px;`
        + `--c:${pick(colors)};`
        + `--o:${rnd(0.35, 0.8).toFixed(2)};`
        + `--d:${rnd(11, 19).toFixed(1)}s;`
        + `--delay:-${rnd(0, 18).toFixed(1)}s;`
        + `--dx:${rnd(-70, 70).toFixed(0)}px;`
        + `--rot:${rnd(160, 420).toFixed(0)}deg;`
        + `">${g}</span>`;
    }
    wrap.innerHTML = html;
  }

  /* ============================================================
     2. 画布粒子：爱心、星光、波纹、花雨
     ============================================================ */
  const fx = (() => {
    const canvas = $('#fx');
    const ctx = canvas.getContext('2d');
    const HEART_COLORS = ['#ff8fa8', '#f4678a', '#ffb3c6', '#ffd0da', '#e04a70', '#ffc98a', '#fff1f4'];
    const SPARK_COLORS = ['#ffffff', '#ffe3ea', '#ffd28f', '#ffb3c6', '#fff3c9'];
    const HEART_PATH = 'M0 6.8C-6.6 1.8-9.6-1.2-9.6-4.2C-9.6-6.9-7.5-8.4-5.2-8.4C-3.1-8.4-1.2-7.2 0-4.8C1.2-7.2 3.1-8.4 5.2-8.4C7.5-8.4 9.6-6.9 9.6-4.2C9.6-1.2 6.6 1.8 0 6.8Z';
    const heartPath = new Path2D(HEART_PATH);

    let W = 0, H = 0, dpr = 1;
    const particles = [];
    let rainUntil = 0;
    let rainCarry = 0;
    let last = performance.now();

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);
    // iOS 旋转后尺寸变化
    window.addEventListener('orientationchange', () => setTimeout(resize, 250));

    function heart(x, y, o) {
      o = o || {};
      particles.push({
        kind: 'heart', x, y,
        vx: o.vx != null ? o.vx : rnd(-1, 1), vy: o.vy != null ? o.vy : rnd(-1, 1),
        size: o.size != null ? o.size : rnd(12, 26),
        rot: o.rot != null ? o.rot : rnd(-0.5, 0.5),
        vr: o.vr != null ? o.vr : rnd(-0.08, 0.08),
        color: o.color || pick(HEART_COLORS),
        gravity: o.gravity != null ? o.gravity : 0.16,
        drag: o.drag != null ? o.drag : 0.985,
        life: 0, maxLife: o.life || rnd(1.3, 2.4),
        sway: o.sway || 0, swaySpeed: o.swaySpeed || 0.02, phase: Math.random() * 6.28
      });
    }

    function sparkle(x, y, o) {
      o = o || {};
      particles.push({
        kind: 'star', x, y,
        vx: o.vx != null ? o.vx : rnd(-1, 1), vy: o.vy != null ? o.vy : rnd(-1, 1),
        size: o.size != null ? o.size : rnd(4, 9),
        rot: rnd(0, 1.57), vr: o.vr != null ? o.vr : rnd(-0.06, 0.06),
        color: o.color || pick(SPARK_COLORS),
        gravity: o.gravity != null ? o.gravity : 0.03,
        drag: o.drag != null ? o.drag : 0.965,
        life: 0, maxLife: o.life || rnd(0.6, 1.15),
        sway: 0, swaySpeed: 0, phase: 0
      });
    }

    function ring(x, y, o) {
      o = o || {};
      particles.push({
        kind: 'ring', x, y, vx: 0, vy: 0, size: o.size || 10,
        rot: 0, vr: 0, color: o.color || 'rgba(255,150,175,0.85)',
        gravity: 0, drag: 1, grow: o.grow || 7,
        life: 0, maxLife: o.life || 0.65, sway: 0, swaySpeed: 0, phase: 0
      });
    }

    function burstHearts(x, y, count, o) {
      o = o || {};
      const speed = o.speed != null ? o.speed : 7;
      for (let i = 0; i < count; i++) {
        const a = rnd(0, Math.PI * 2);
        const sp = rnd(speed * 0.35, speed);
        heart(x, y, {
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - (o.lift || 1.5),
          size: rnd(o.minSize || 10, o.maxSize || 24),
          gravity: o.gravity != null ? o.gravity : 0.17,
          drag: 0.975,
          life: rnd(1.1, 2.2),
          color: o.color
        });
      }
    }

    function sparkleBurst(x, y, count, o) {
      o = o || {};
      const speed = o.speed != null ? o.speed : 5;
      for (let i = 0; i < count; i++) {
        const a = rnd(0, Math.PI * 2);
        const sp = rnd(speed * 0.3, speed);
        sparkle(x, y, {
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          size: rnd(4, o.maxSize || 10), life: rnd(0.6, 1.2)
        });
      }
    }

    // 以某个点为中心炸开一圈爱心 + 星光 + 波纹
    function pop(x, y, scale) {
      scale = scale || 1;
      ring(x, y, { size: 8, grow: 8, life: 0.7 });
      ring(x, y, { size: 2, grow: 5, life: 0.55, color: 'rgba(255,210,160,0.9)' });
      burstHearts(x, y, Math.round(18 * scale), { speed: 8.5 * Math.sqrt(scale), minSize: 10, maxSize: 22 * scale });
      sparkleBurst(x, y, Math.round(22 * scale), { speed: 7 });
    }

    // 爱心雨：持续 durationMs 毫秒
    function rain(durationMs) {
      rainUntil = performance.now() + durationMs;
    }

    function tick(now) {
      const dt = Math.min(50, now - last) / 16.667;
      last = now;

      // 爱心雨
      if (now < rainUntil && !reducedMotion) {
        rainCarry += dt * 1.1;
        while (rainCarry >= 1) {
          rainCarry -= 1;
          heart(rnd(-10, W + 10), -30, {
            vx: rnd(-0.6, 0.6), vy: rnd(1.8, 4.2),
            size: rnd(12, 28), gravity: 0.012, drag: 0.999,
            life: rnd(3.6, 5.4), sway: rnd(14, 42), swaySpeed: rnd(0.02, 0.05),
            vr: rnd(-0.05, 0.05)
          });
        }
      }

      ctx.clearRect(0, 0, W, H);
      if (particles.length) {
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life += dt / 60;
          if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }

          const t = p.life / p.maxLife;

          if (p.kind === 'ring') {
            p.size += p.grow * dt;
            ctx.save();
            ctx.globalAlpha = Math.max(0, 1 - t) * 0.9;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(0.6, 3.2 * (1 - t));
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
            continue;
          }

          p.vy += p.gravity * dt;
          p.vx *= Math.pow(p.drag, dt);
          p.vy *= Math.pow(p.drag, dt * 0.5);
          p.x += (p.vx + (p.sway ? Math.sin(p.phase += p.swaySpeed * dt * 2) * p.sway * 0.02 : 0)) * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;

          if (p.x < -80 || p.x > W + 80 || p.y > H + 80) { particles.splice(i, 1); continue; }

          if (p.kind === 'heart') {
            const alpha = t < 0.12 ? t / 0.12 : Math.pow(1 - t, 1.25);
            const pop = t < 0.14 ? 1 + (1 - t / 0.14) * 0.35 : 1;
            ctx.save();
            ctx.globalAlpha = clamp(alpha, 0, 1);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.scale((p.size / 19) * pop, (p.size / 19) * pop);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.fill(heartPath);
            ctx.restore();
          } else {
            // 四角星光
            const alpha = Math.sin(Math.min(1, t) * Math.PI);
            ctx.save();
            ctx.globalAlpha = clamp(alpha, 0, 1);
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            const r = p.size * (0.6 + 0.4 * Math.sin(t * Math.PI));
            ctx.beginPath();
            ctx.moveTo(0, -r);
            ctx.quadraticCurveTo(0, 0, r, 0);
            ctx.quadraticCurveTo(0, 0, 0, r);
            ctx.quadraticCurveTo(0, 0, -r, 0);
            ctx.quadraticCurveTo(0, 0, 0, -r);
            ctx.fill();
            ctx.restore();
          }
        }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    // 鼠标 / 指尖划过的星屑
    let lastTrail = 0;
    window.addEventListener('pointermove', (e) => {
      if (reducedMotion || e.pointerType === 'touch') return;
      const now = performance.now();
      if (now - lastTrail < 46) return;
      lastTrail = now;
      sparkle(e.clientX + rnd(-4, 4), e.clientY + rnd(-4, 4), {
        vx: rnd(-0.5, 0.5), vy: rnd(-0.9, 0.2), size: rnd(3.5, 7), life: rnd(0.45, 0.9)
      });
      if (Math.random() < 0.55) {
        heart(e.clientX + rnd(-6, 6), e.clientY + rnd(-6, 6), {
          vx: rnd(-0.6, 0.6), vy: rnd(-1.4, -0.4), size: rnd(7, 12),
          gravity: 0.015, life: rnd(0.7, 1.1), vr: rnd(-0.05, 0.05)
        });
      }
    }, { passive: true });

    return { pop, burstHearts, sparkleBurst, ring, rain, heart, sparkle };
  })();

  /* ============================================================
     3. 背景音乐
        主题曲：郭顶《我们俩》 → assets/music/womenlia.mp3（拆信时自动响起、循环）
        若音频文件缺失，自动退回内置八音盒（Web Audio 合成），页面不会没声音
     ============================================================ */
  const music = (() => {
    const SONG_SRC = 'assets/music/womenlia.mp3';
    const SONG_VOL = 0.72;

    /* ---- 3.1 八音盒（兜底，Web Audio 合成，无外部文件依赖） ---- */
    const box = (() => {
      const STEP = 0.33;
      const CHORDS = [
        [261.63, 329.63, 392.00, 523.25], // C
        [220.00, 261.63, 329.63, 440.00], // Am
        [174.61, 220.00, 261.63, 349.23], // F
        [196.00, 246.94, 293.66, 392.00]  // G
      ];
      const PATTERN = [0, 1, 2, 3, 2, 3, 1, 3];
      let ctx = null, master = null, bus = null, delay = null;
      let timer = null, nextBarTime = 0, barIndex = 0;
      let playing = false;

      function init() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.0001;
        master.connect(ctx.destination);

        bus = ctx.createGain();
        bus.gain.value = 0.55;
        bus.connect(master);
        // 一点回声，让八音盒更空灵
        delay = ctx.createDelay(1.2);
        delay.delayTime.value = 0.36;
        const fb = ctx.createGain(); fb.gain.value = 0.26;
        const wet = ctx.createGain(); wet.gain.value = 0.3;
        bus.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);

        // 初始化即开始解码，避免 chime 在未播放时调度过晚
        nextBarTime = ctx.currentTime;
        return true;
      }

      function note(freq, t, dur, gain) {
        const t0 = Math.max(t, ctx.currentTime + 0.01);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(gain, t0 + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        g.connect(bus);
        [[1, 1, 'sine'], [2, 0.3, 'sine'], [3.01, 0.11, 'triangle']].forEach(([mult, amt, type]) => {
          const o = ctx.createOscillator();
          o.type = type;
          o.frequency.value = freq * mult;
          const og = ctx.createGain();
          og.gain.value = amt;
          o.connect(og); og.connect(g);
          o.start(t0); o.stop(t0 + dur + 0.06);
        });
      }

      function scheduleBar(i, t) {
        const chord = CHORDS[i];
        PATTERN.forEach((idx, s) => {
          note(chord[idx] * 2, t + s * STEP, 2.1, s === 0 ? 0.16 : 0.115);
        });
        note(chord[0], t, 3.0, 0.14);
        note(chord[0], t + 4 * STEP, 2.8, 0.085);
        note(chord[2], t + 6 * STEP, 2.4, 0.065);
      }

      function tick() {
        if (!playing || !ctx) return;
        while (nextBarTime < ctx.currentTime + 0.7) {
          scheduleBar(barIndex, nextBarTime);
          nextBarTime += PATTERN.length * STEP;
          barIndex = (barIndex + 1) % CHORDS.length;
        }
      }

      function start() {
        if (playing) return;
        try {
          if (!ctx && !init()) return;
          if (ctx.state === 'suspended') ctx.resume();
          playing = true;
          const now = ctx.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setValueAtTime(0.0001, now);
          master.gain.exponentialRampToValueAtTime(0.62, now + 1.4);
          nextBarTime = now + 0.25;
          tick();
          timer = setInterval(tick, 110);
        } catch (err) {
          playing = false;
        }
      }

      function stop() {
        if (!playing) return;
        playing = false;
        clearInterval(timer); timer = null;
        try {
          const now = ctx.currentTime;
          master.gain.cancelScheduledValues(now);
          master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
          master.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
        } catch (err) { /* ignore */ }
      }

      // 一声清脆的“叮”，用于同意时（叠在主题曲上也听得到）
      function chime() {
        try {
          if (!ctx && !init()) return;
          if (ctx.state === 'suspended') ctx.resume();
          const now = ctx.currentTime;
          if (!playing) {
            master.gain.cancelScheduledValues(now);
            master.gain.setValueAtTime(0.0001, now);
            master.gain.exponentialRampToValueAtTime(0.6, now + 0.1);
          }
          [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => note(f, now + 0.08 + i * 0.09, 2.6, 0.2));
        } catch (err) { /* ignore */ }
      }

      return { start, stop, chime, isPlaying: () => playing };
    })();

    /* ---- 3.2 主题曲播放器 ---- */
    const song = new Audio();
    song.preload = 'auto';
    song.loop = true;
    song.volume = 0.0001;
    song.src = SONG_SRC;
    let songMissing = false;
    let mode = null;          // 'song' | 'box'
    let playing = false;
    let fadeId = 0;
    let songStarted = false;  // 是否已从歌曲开头播过（暂停后继续时不再回到 0 秒）

    song.addEventListener('error', () => {
      songMissing = true;
      if (playing && mode === 'song') {
        mode = 'box';
        box.start();
      }
    });

    function fadeTo(target, ms, done) {
      cancelAnimationFrame(fadeId);
      const from = song.volume;
      const t0 = performance.now();
      function step(now) {
        const k = Math.min(1, (now - t0) / ms);
        const v = from + (target - from) * k;
        song.volume = Math.max(0.0001, Math.min(1, v));
        if (k < 1) fadeId = requestAnimationFrame(step);
        else if (done) done();
      }
      fadeId = requestAnimationFrame(step);
    }

    function start() {
      if (playing) return;
      playing = true;

      if (songMissing) {
        mode = 'box';
        box.start();
        setBtn(true);
        return;
      }

      mode = 'song';
      if (!songStarted) {
        songStarted = true;
        try { song.currentTime = 0; } catch (err) { /* ignore */ }
      }
      song.volume = 0.0001;
      let p = null;
      try { p = song.play(); } catch (err) { p = null; }

      if (p && typeof p.then === 'function') {
        p.then(() => {
          if (!playing || mode !== 'song') return;
          fadeTo(SONG_VOL, 1400);
          setBtn(true);
        }).catch(() => {
          if (!playing || mode !== 'song') return;
          // 文件缺失 → 八音盒兜底；否则是被浏览器拦截，按钮复位
          if (songMissing || song.error) { mode = 'box'; box.start(); setBtn(true); }
          else { playing = false; setBtn(false); }
        });
      } else {
        fadeTo(SONG_VOL, 1400);
        setBtn(true);
      }
    }

    function stop() {
      if (!playing) return;
      playing = false;
      if (mode === 'song') {
        fadeTo(0.0001, 420, () => {
          if (!playing && mode === 'song') { try { song.pause(); } catch (err) { /* ignore */ } }
        });
      } else if (mode === 'box') {
        box.stop();
      }
      setBtn(false);
    }

    function setBtn(on) {
      musicBtn.classList.toggle('playing', on);
      musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      musicBtn.title = on ? '音乐：开（点击暂停）' : '音乐：关（点击播放）';
    }

    function toggle() { playing ? stop() : start(); }

    // 一声清脆的“叮”，用于同意时
    function chime() { box.chime(); }

    // “再读一遍这封信”：主题曲回到开头
    function rewind() {
      if (songMissing) return;
      songStarted = true;
      try { song.currentTime = 0; } catch (err) { /* ignore */ }
      if (!playing) { try { song.pause(); } catch (err) { /* ignore */ } song.volume = 0.0001; }
    }

    return { start, stop, toggle, chime, rewind, isPlaying: () => playing };
  })();

  musicBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    music.toggle();
  });

  /* ============================================================
     4. 信纸渐显
     ============================================================ */
  let revealObserver = null;
  function setupReveal() {
    const items = $$('.reveal');
    items.forEach((el) => { el.classList.remove('in'); el.style.removeProperty('--d'); });
    if (revealObserver) revealObserver.disconnect();

    // 不支持 IntersectionObserver 时直接全部显示
    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('in'));
      return;
    }

    let batch = 0, resetTimer = null;
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        revealObserver.unobserve(el);
        el.style.setProperty('--d', (batch * 170) + 'ms');
        batch += 1;
        el.classList.add('in');
        clearTimeout(resetTimer);
        resetTimer = setTimeout(() => { batch = 0; }, 650);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });

    items.forEach((el) => revealObserver.observe(el));
  }

  /* ============================================================
     5. 拆信封
     ============================================================ */
  // 从信封场景切到信纸场景（一步到位，供回放 / 调试使用）
  function mountLetter(instant) {
    intro.hidden = true;
    body.classList.remove('is-locked');
    body.classList.add('letter-mode');
    letterScene.setAttribute('aria-hidden', 'false');
    window.scrollTo(0, 0);
    if (instant) {
      body.classList.add('is-open');
      $$('.reveal').forEach((el) => el.classList.add('in'));
    } else {
      // 强制一次回流，保证信纸的入场过渡能够触发
      const paper = $('#paper');
      void paper.offsetWidth;
      requestAnimationFrame(() => {
        body.classList.add('is-open');
        setTimeout(setupReveal, 480);
      });
    }
  }

  function openLetter() {
    if (state !== 'intro') return;
    state = 'opening';

    intro.classList.add('opening');
    envelope.classList.add('opening');
    music.start();

    // 火漆印碎裂的一瞬间
    const r = seal.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    fx.ring(cx, cy, { size: 10, grow: 9, life: 0.75 });
    fx.ring(cx, cy, { size: 4, grow: 5, life: 0.6, color: 'rgba(255,220,170,0.95)' });
    fx.burstHearts(cx, cy, 16, { speed: 7.5, minSize: 8, maxSize: 20 });
    fx.sparkleBurst(cx, cy, 26, { speed: 6.5, maxSize: 9 });

    // 信封飞散、信纸登场
    setTimeout(() => {
      intro.classList.add('leaving');
      mountLetter(false);
    }, 1080);

    setTimeout(() => {
      intro.hidden = true;
      state = 'asking';
      // 当“愿意”按钮进入视野时，给它一点闪光
      const nudge = setInterval(() => {
        const yes = $('#btnYes');
        if (!yes) { clearInterval(nudge); return; }
        const rect = yes.getBoundingClientRect();
        if (rect.top < window.innerHeight - 80 && rect.bottom > 0) {
          clearInterval(nudge);
          setTimeout(() => {
            if (state !== 'asking' || !document.body.contains(yes)) return;
            const r2 = yes.getBoundingClientRect();
            fx.ring(r2.left + r2.width / 2, r2.top + r2.height / 2, { size: 26, grow: 4, life: 0.9 });
            fx.sparkleBurst(r2.left + r2.width / 2, r2.top + r2.height / 2, 14, { speed: 4, maxSize: 8 });
          }, 120);
        }
      }, 400);
    }, 1750);
  }

  envelope.addEventListener('click', openLetter);

  /* ============================================================
     6. “再想想”按钮的逃跑计划
     ============================================================ */
  const NO_TEXTS = ['再想想…', '真的不考虑吗？', '再想想嘛～', '点左边那个吧 →', '不许点我！', '人家会伤心的…', '算了，点左边那个吧 →'];
  const NOTES = [
    '诶，这个按钮好像不太想被点到…',
    '要不……再考虑一下下？',
    '它说它只想让你选左边那个 ♡'
  ];
  let dodgeCount = 0;
  let noX = 0, noY = 0;

  function dodge() {
    if (state !== 'asking') return;
    dodgeCount += 1;

    const maxX = Math.min(window.innerWidth * 0.24, 150);
    const maxY = 30;
    noX = clamp(noX + rnd(-0.75, 0.75) * maxX, -maxX, maxX);
    noY = clamp(noY + rnd(-0.8, 0.8) * maxY, -maxY, maxY);
    if (dodgeCount === 1) { // 第一次一定要跑得明显一点
      noX = (Math.random() < 0.5 ? -1 : 1) * maxX * 0.8;
      noY = rnd(-14, 14);
    }
    const scale = Math.max(0.6, 1 - dodgeCount * 0.075);
    const rot = rnd(-10, 10);
    btnNo.style.transform = `translate(${noX.toFixed(1)}px, ${noY.toFixed(1)}px) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
    btnNo.textContent = NO_TEXTS[Math.min(dodgeCount, NO_TEXTS.length - 1)];

    askNote.textContent = NOTES[Math.min(dodgeCount - 1, NOTES.length - 1)];
    askNote.classList.add('show');

    const rect = btnNo.getBoundingClientRect();
    fx.sparkleBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 8, { speed: 3.5, maxSize: 7 });
  }

  function bindNoButton() {
    btnNo.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'mouse') dodge();
    });
    btnNo.addEventListener('click', (e) => {
      e.preventDefault();
      dodge();
    });
  }

  /* ============================================================
     7. 点击“愿意”
     ============================================================ */
  function firework(x, y, scale) {
    fx.pop(x, y, scale);
  }

  function scatterBursts() {
    const pts = [
      [0.2, 0.3], [0.8, 0.28], [0.5, 0.18], [0.32, 0.62], [0.7, 0.6], [0.14, 0.7], [0.86, 0.72]
    ];
    pts.forEach(([px, py], i) => {
      setTimeout(() => {
        firework(window.innerWidth * px, window.innerHeight * py, rnd(0.9, 1.35));
      }, 180 + i * 210);
    });
  }

  function accept() {
    if (state !== 'asking') return;
    state = 'accepted';

    const rect = btnYes.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    btnNo.classList.add('poof');
    askNote.classList.remove('show');
    setTimeout(() => {
      askBtns.innerHTML = '<div class="ask-done">♡ 已收下这份心意</div>';
    }, 260);

    // 这一刻的烟花
    firework(cx, cy, 1.15);
    fx.rain(4600);
    music.chime();
    scatterBursts();

    setTimeout(() => {
      celebrate.classList.add('show');
      celebrate.setAttribute('aria-hidden', 'false');
    }, 620);

    // 浮层出现后，再在四周补几朵
    setTimeout(() => { firework(window.innerWidth * 0.12, window.innerHeight * 0.22, 1.1); }, 1000);
    setTimeout(() => { firework(window.innerWidth * 0.88, window.innerHeight * 0.24, 1.1); }, 1350);
    setTimeout(() => { firework(window.innerWidth * 0.5, window.innerHeight * 0.16, 1.25); }, 1750);

    // 轻轻震一下（支持震动的设备）
    if (navigator.vibrate) { try { navigator.vibrate([28, 60, 28]); } catch (err) { /* ignore */ } }
  }

  function bindYesButton() {
    btnYes.addEventListener('click', accept);
  }

  /* ============================================================
     8. 再读一遍
     ============================================================ */
  function resetAsk() {
    askBtns.innerHTML = initialAskHTML;
    btnYes = $('#btnYes');
    btnNo = $('#btnNo');
    dodgeCount = 0;
    noX = 0; noY = 0;
    askNote.textContent = '';
    askNote.classList.remove('show');
    bindYesButton();
    bindNoButton();
  }

  function replay() {
    celebrate.classList.remove('show');
    celebrate.setAttribute('aria-hidden', 'true');

    // 重置信封（无动画地回到未拆开状态）
    envelope.classList.add('reset');
    envelope.classList.remove('opening');
    void envelope.offsetWidth;

    resetAsk();
    document.querySelectorAll('.reveal').forEach((el) => {
      el.classList.remove('in');
      el.style.removeProperty('--d');
    });
    if (revealObserver) revealObserver.disconnect();

    body.classList.remove('letter-mode', 'is-open');
    body.classList.add('is-locked');
    letterScene.setAttribute('aria-hidden', 'true');

    intro.hidden = false;
    intro.classList.remove('leaving', 'opening');
    window.scrollTo(0, 0);
    music.rewind();
    state = 'intro';

    setTimeout(() => { envelope.classList.remove('reset'); }, 80);
  }

  $('#replayBtn').addEventListener('click', replay);

  /* ============================================================
     9. 手写原稿灯箱
     ============================================================ */
  function openLightbox(src, caption) {
    lightboxImg.src = src;
    lightboxImg.alt = caption || '手写信原稿';
    lightboxCap.textContent = caption || '';
    lightbox.classList.add('show');
    lightbox.setAttribute('aria-hidden', 'false');
  }
  function closeLightbox() {
    lightbox.classList.remove('show');
    lightbox.setAttribute('aria-hidden', 'true');
  }
  $$('.thumb').forEach((t) => {
    t.addEventListener('click', () => openLightbox(t.dataset.src, t.dataset.caption));
  });
  lightbox.addEventListener('click', closeLightbox);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('show')) closeLightbox();
  });

  /* ============================================================
     10. 启动
     ============================================================ */
  buildPetals();
  bindYesButton();
  bindNoButton();

  // 预加载原稿大图
  $$('.thumb').forEach((t) => { const i = new Image(); i.src = t.dataset.src; });

  // 预览用：#opened / #accepted（或 ?view=opened / ?view=accepted）
  (function debugPreview() {
    const q = new URLSearchParams(location.search);
    const view = q.get('view') || location.hash.replace(/^#/, '');
    if (view !== 'opened' && view !== 'accepted') return;
    document.documentElement.classList.add('preview');
    envelope.classList.add('reset', 'opening');
    state = 'asking';
    mountLetter(true);
    if (view === 'accepted') {
      state = 'accepted';
      btnNo.classList.add('poof');
      askBtns.innerHTML = '<div class="ask-done">♡ 已收下这份心意</div>';
      celebrate.classList.add('show');
      celebrate.setAttribute('aria-hidden', 'false');
    }
  })();
})();
