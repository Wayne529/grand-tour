// ============================================================
// 《漫游 · Grand Tour》地域代表性多轨自适应 BGM & SFX 音频引擎
// 零外部大音频依赖，兼容 iOS Safari / 微信浏览器首次触屏平滑解锁
// 曲目：
//   - home:   行前手账（温暖 Lo-Fi 电钢和弦）
//   - turkey: 安纳托利亚微风（土耳其 Hijaz 调式 · 乌德琴 + 轻手鼓）
//   - japan:  樱风与古都（日本五声/平调子 · 筝 + 竹笛 + 风铃）
//   - action: 迎风起飞（高空热气球/滑翔伞/攻弯明快节奏变奏）
//   - result: 日落明信片（治愈八音盒收官）
// ============================================================

window.AudioEngine = (() => {
  let ctx = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let muted = true;
  let unlocked = false;
  let currentTrack = 'home';
  let stepIndex = 0;
  let schedulerTimer = null;
  let onTrackToast = null;

  const TRACK_META = {
    home: { title: '🎵 行前手账 · 咖啡馆和弦', bpm: 92 },
    turkey: { title: '🎵 土耳其 · 安纳托利亚乌德琴', bpm: 108 },
    japan: { title: '🎵 日本 · 筝与樱吹雪风铃', bpm: 96 },
    yunnan: { title: '🎵 云南 · 葫芦丝与彩云古筝', bpm: 98 },
    iceland: { title: '🎵 冰岛 · 极光空灵弦乐与冰晶钢琴', bpm: 78 },
    hokkaido: { title: '🎵 北海道 · 小樽八音盒与粉雪华尔兹', bpm: 88 },
    philippines: { title: '🎵 菲律宾 · 热带尤克里里与椰林海风', bpm: 104 },
    action: { title: '🎵 迎风起飞 · 云端轻快变奏', bpm: 126 },
    result: { title: '🎵 日落明信片 · 治愈八音盒', bpm: 84 },
  };

  // MIDI 音高转频率
  function midiToFreq(m) {
    return 440 * Math.pow(2, (m - 69) / 12);
  }

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      bgmGain = ctx.createGain();
      sfxGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 1;
      bgmGain.gain.value = 0.24;
      sfxGain.gain.value = 0.55;
      bgmGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    unlocked = true;
    return true;
  }

  // ---- 乐器音色合成原语 ----
  // 1. 温暖电钢 / 垫音和弦
  function playPadChord(midis, dur = 1.6, vol = 0.12) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    midis.forEach((m) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(midiToFreq(m), now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol / midis.length, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g);
      g.connect(bgmGain);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    });
  }

  // 2. 土耳其乌德琴（Oud）拨弦音色：轻微滤波锯齿 + 快速衰减
  function playOud(midi, dur = 0.42, vol = 0.18) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(midiToFreq(midi), now);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(filter);
    filter.connect(g);
    g.connect(bgmGain);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  // 3. 土耳其手鼓（Darbuka: dum 低音 / tek 高音）
  function playDarbuka(isDum = true, vol = 0.16) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = isDum ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(isDum ? 138 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(isDum ? 62 : 165, now + (isDum ? 0.16 : 0.07));
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + (isDum ? 0.18 : 0.08));
    osc.connect(g);
    g.connect(bgmGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  // 4. 日本筝（Koto）清脆拨弦 + 泛音
  function playKoto(midi, dur = 0.65, vol = 0.19) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const f = midiToFreq(midi);
    [1, 2.003].forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f * mult, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? vol : vol * 0.35, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, now + (idx === 0 ? dur : dur * 0.45));
      osc.connect(g);
      g.connect(bgmGain);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    });
  }

  // 5. 空灵竹笛 / 尺八（Shakuhachi）与风铃（Fūrin）
  function playFlute(midi, dur = 0.9, vol = 0.11) {
    if (!ctx || muted) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(midiToFreq(midi), now);
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.18);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g);
    g.connect(bgmGain);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  function playWindChime() {
    if (!ctx || muted) return;
    [88, 93, 95].forEach((m, i) => {
      setTimeout(() => playKoto(m, 0.9, 0.07), i * 65);
    });
  }

  // ---- 5 首代表性曲目编曲循环（16 步八分音符循环） ----
  const SEQUENCES = {
    // 🏠 行前手账（温暖 Cmaj7 -> Am7 -> Fmaj7 -> G6）
    home(step) {
      const chords = [
        [48, 55, 59, 64],
        [45, 52, 57, 60],
        [41, 48, 53, 57],
        [43, 50, 55, 59],
      ];
      const melody = [72, null, 76, 79, 76, null, 74, 72, 69, null, 72, 76, 74, null, 71, null];
      if (step % 4 === 0) playPadChord(chords[(step / 4) % 4], 1.5, 0.16);
      const n = melody[step % 16];
      if (n) playKoto(n, 0.55, 0.11);
    },

    // 🇹🇷 土耳其 · 安纳托利亚乌德琴（D Hijaz 音阶：D Eb F# G A Bb C D）
    turkey(step) {
      // D 低音持续铺底 + 地中海小调色彩
      if (step % 8 === 0) playPadChord([50, 57, 62], 2.1, 0.13);
      if (step % 8 === 4) playPadChord([51, 58, 63], 1.4, 0.10);

      // 标志性土耳其 Hijaz 乌德琴主旋律（含增二度 Eb->F# 的浓郁星月异域风！）
      const oudMelody = [
        62, null, 63, 66, 67, null, 66, 63,
        62, 66, 69, null, 70, 69, 67, 66,
        69, null, 70, 74, 72, 70, 69, 67,
        66, null, 63, 62, 66, 63, 62, null,
      ];
      const n = oudMelody[step % 32];
      if (n) playOud(n, 0.44, 0.17);

      // 经典土耳其 4/4 手鼓律动：Dum - - Tek - Tek Dum -
      const s8 = step % 8;
      if (s8 === 0 || s8 === 6) playDarbuka(true, 0.15);
      else if (s8 === 3 || s8 === 5 || s8 === 7) playDarbuka(false, 0.09);
    },

    // 🇯🇵 日本 · 樱吹雪与古都（D 平调子 / 阳音阶：D E G A B D）
    japan(step) {
      if (step % 8 === 0) playPadChord([50, 57, 62], 2.4, 0.11);
      if (step % 8 === 4) playPadChord([55, 62, 66], 2.0, 0.09);

      // 日本筝主旋律（优雅五声落句，浓浓京都/镰仓氛围）
      const kotoMelody = [
        74, null, 76, null, 79, 81, 79, null,
        76, null, 74, 71, 69, null, null, null,
        79, null, 81, 83, 86, null, 83, 81,
        79, null, 76, 74, 76, null, 74, null,
      ];
      const n = kotoMelody[step % 32];
      if (n) playKoto(n, 0.72, 0.18);

      // 竹笛长音呼应 + 偶发风铃
      if (step % 16 === 0) playFlute(69, 1.4, 0.09);
      if (step % 16 === 8) playFlute(74, 1.3, 0.09);
      if (step % 32 === 14) playWindChime();
    },

    // 🇨🇳 云南 · 葫芦丝与彩云古筝（D 宫五声调式：D E F# A B D，彩云之南/风花雪月韵律）
    yunnan(step) {
      if (step % 8 === 0) playPadChord([50, 57, 62], 2.2, 0.12);
      if (step % 8 === 4) playPadChord([47, 54, 59], 1.8, 0.10);

      // 葫芦丝悠扬主旋律（五声婉转起伏）
      const hulusi = [
        74, null, 76, 78, 81, null, 78, 76,
        74, null, 71, 69, 71, null, null, null,
        78, null, 81, 83, 86, null, 83, 81,
        78, null, 76, 74, 76, null, 74, null,
      ];
      const n = hulusi[step % 32];
      if (n) playFlute(n, 0.56, 0.13);

      // 古筝清亮分解伴奏 + 轻柔象脚鼓点
      const guzheng = [62, 66, 69, 74, 69, 66, 62, 69];
      if (step % 2 === 0) playKoto(guzheng[(step / 2) % 8], 0.5, 0.11);
      if (step % 8 === 0) playDarbuka(true, 0.09);
      if (step % 8 === 4 || step % 8 === 6) playDarbuka(false, 0.06);
    },

    // 🇮🇸 冰岛 · 极光空灵弦乐与冰晶钢琴（北欧 Post-Rock / Ambient 氛围）
    iceland(step) {
      const chords = [
        [52, 59, 64, 67], // Em9
        [48, 55, 60, 64], // Cmaj7
        [55, 62, 67, 71], // Gmaj7
        [50, 57, 62, 66], // Dmaj7
      ];
      if (step % 8 === 0) playPadChord(chords[Math.floor(step / 8) % 4], 3.2, 0.14);

      const crystal = [
        79, null, null, 76, null, 74, null, null,
        79, null, 83, null, 81, null, 76, null,
        74, null, null, 71, null, 74, null, null,
        78, null, 76, null, 74, null, null, null,
      ];
      const n = crystal[step % 32];
      if (n) playKoto(n, 1.35, 0.11);
      if (step % 16 === 6) playFlute(86, 1.2, 0.07);
    },

    // ❄️ 北海道 · 小樽八音盒与粉雪华尔兹（温暖治愈冬季音色）
    hokkaido(step) {
      const chords = [
        [53, 60, 65, 69], // Fmaj7
        [55, 62, 67, 71], // G6
        [57, 64, 69, 72], // Am7
        [52, 59, 64, 67], // Em7
      ];
      if (step % 8 === 0) playPadChord(chords[Math.floor(step / 8) % 4], 2.4, 0.12);

      const musicBox = [
        81, null, 84, 88, 86, null, 84, null,
        79, null, 81, 84, 83, null, 79, null,
        76, null, 79, 84, 81, null, 79, 76,
        77, null, 81, null, 79, null, null, null,
      ];
      const n = musicBox[step % 32];
      if (n) playKoto(n, 1.15, 0.13);
      if (step % 8 === 2) playFlute(88, 0.7, 0.05);
    },

    // 🇵🇭 菲律宾 · 热带尤克里里与椰林海风（轻快海岛节奏）
    philippines(step) {
      const chords = [
        [60, 64, 67], // C
        [55, 59, 62], // G
        [57, 60, 64], // Am
        [53, 57, 60], // F
      ];
      if (step % 8 === 0) playPadChord(chords[Math.floor(step / 8) % 4], 1.8, 0.11);

      const uke = [
        72, 76, 79, null, 76, 79, 84, null,
        79, 76, 74, null, 71, 74, 79, null,
        76, 72, 76, null, 81, 79, 76, null,
        77, 74, 72, null, 74, 76, 72, null,
      ];
      const n = uke[step % 32];
      if (n) playKoto(n, 0.42, 0.13);
      if (step % 8 === 0 || step % 8 === 6) playDarbuka(true, 0.08);
      if (step % 8 === 3) playDarbuka(false, 0.06);
    },

    // 🎈🪂 迎风起飞（高空热气球/滑翔伞/江之电/D400 明快节奏）
    action(step) {
      const chords = [
        [53, 60, 65],
        [55, 62, 67],
        [57, 64, 69],
        [55, 62, 67],
      ];
      const arp = [72, 76, 79, 84, 79, 76, 74, 79, 76, 81, 84, 81, 79, 76, 74, 72];
      if (step % 4 === 0) playPadChord(chords[(step / 4) % 4], 1.1, 0.13);
      playKoto(arp[step % 16], 0.34, 0.13);
      if (step % 4 === 0) playDarbuka(true, 0.11);
      if (step % 4 === 2) playDarbuka(false, 0.07);
    },

    // 🎉 日落明信片（温柔八音盒收官）
    result(step) {
      const chords = [
        [48, 55, 60, 64],
        [41, 48, 53, 57],
        [43, 50, 55, 59],
        [48, 55, 60, 64],
      ];
      const box = [76, null, 79, null, 84, null, 79, 76, 77, null, 81, null, 79, null, 74, null];
      if (step % 4 === 0) playPadChord(chords[(step / 4) % 4], 2.0, 0.14);
      const n = box[step % 16];
      if (n) playKoto(n, 0.9, 0.13);
    },
  };

  function startLoop() {
    stopLoop();
    const meta = TRACK_META[currentTrack] || TRACK_META.home;
    const stepMs = Math.round((60 / meta.bpm / 2) * 1000); // 八分音符步长
    schedulerTimer = setInterval(() => {
      if (!unlocked || muted || document.hidden) return;
      const fn = SEQUENCES[currentTrack] || SEQUENCES.home;
      fn(stepIndex++);
    }, stepMs);
  }

  function stopLoop() {
    if (schedulerTimer) {
      clearInterval(schedulerTimer);
      schedulerTimer = null;
    }
  }

  function setTrack(trackName, showNotice = true) {
    if (!TRACK_META[trackName]) return;
    const changed = currentTrack !== trackName;
    currentTrack = trackName;
    stepIndex = 0;
    if (unlocked && !muted) startLoop();
    if (changed && showNotice && !muted && unlocked && onTrackToast) {
      onTrackToast(TRACK_META[trackName].title);
    }
  }

  function unlockAndPlay() {
    if (unlocked && ctx && ctx.state === 'running') return;
    if (!ensureContext()) return;
    if (!muted) {
      startLoop();
      if (onTrackToast) onTrackToast(TRACK_META[currentTrack].title);
    }
  }

  function toggleMute() {
    muted = !muted;
    if (!muted) {
      ensureContext();
    }
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.04);
    }
    if (!muted) {
      startLoop();
      if (onTrackToast) onTrackToast(TRACK_META[currentTrack].title);
    }
    return muted;
  }

  // ---- 通用轻脆 SFX 音效 ----
  function tone(freq, dur = 0.08, type = 'sine', vol = 0.12) {
    if (muted) return;
    if (!ensureContext()) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g);
    g.connect(sfxGain);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }

  // 首次用户交互自动解锁 BGM（兼容 iOS Safari / 微信）
  ['pointerdown', 'touchstart', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, unlockAndPlay, { once: true, passive: true });
  });

  // 切后台自动静音，切回恢复
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !masterGain) return;
    if (document.hidden) masterGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    else if (!muted) masterGain.gain.setTargetAtTime(1, ctx.currentTime, 0.08);
  });

  return {
    setTrack,
    toggleMute,
    isMuted: () => muted,
    setToastHandler: (fn) => { onTrackToast = fn; },
    tone,
    click: () => tone(540, 0.05, 'triangle', 0.1),
    pack: () => { tone(380, 0.06, 'sine', 0.12); setTimeout(() => tone(560, 0.07, 'sine', 0.11), 45); },
    awd: (on) => { tone(on ? 280 : 210, 0.08, 'square', 0.08); setTimeout(() => tone(on ? 440 : 170, 0.1, 'triangle', 0.1), 60); },
    shutter: () => { tone(920, 0.03, 'square', 0.08); setTimeout(() => tone(620, 0.05, 'triangle', 0.1), 50); },
    win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.15, 'triangle', 0.12), i * 95)); },
  };
})();
