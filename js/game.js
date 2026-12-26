// ============================================================
// 《慢行！阿豚环游记》攻略副本版主控制器（首发：土耳其 6 日自驾攻略）
// ============================================================

(() => {
  const {
    CARS,
    CAR_PAINTS,
    CHARACTER_CATEGORIES,
    CHARACTERS,
    ITEM_GROUPS,
    ITEMS,
    getCarSVG,
    getCharacterSVG,
    getSceneCharacterOverlaySVG,
  } = window.GAME_DATA;
  const REGISTRY = window.DESTINATION_REGISTRY;
  const PLANNER = window.TripPlanner;
  const MINIGAMES = window.AttractionMiniGames;
  const SFX = window.AudioEngine;

  // 显示简洁的切歌提示（复用屏幕顶部 toast）
  SFX.setToastHandler((trackTitle) => {
    const el = document.getElementById('toast-float');
    if (el && screens.drive.classList.contains('active')) {
      showToast(trackTitle);
    }
  });

  const defaultDest = REGISTRY.getById('turkey');
  const state = {
    setupStep: 1,
    swapStopIdx: null,
    destinationId: 'turkey',
    destination: defaultDest,
    plan: PLANNER.buildPlan(defaultDest, { presetId: 'classic_6d' }),
    selectedCarId: CARS[0].id,
    selectedPaintId: CAR_PAINTS[0].id,
    selectedCharCategory: 'all',
    characterId: CHARACTERS[0].id,
    character: CHARACTERS[0],
    car: { ...CARS[0], paintName: CAR_PAINTS[0].name },

    trunkGrid: [],
    roofGrid: [],
    placedItems: new Map(),
    activeItemId: null,
    activeShape: null,
    activeGroup: 'all',

    fuel: 100,
    energy: 100,
    mood: 100,
    awd: false,
    km: 0,
    score: 0,
    stopIndex: 0,
    photos: [],
    scheduleLogs: [],
    flags: {},
    usedConsumables: new Set(),
    awdUses: 0,
    victory: false,
    title: '',
  };

  const screens = {
    select: document.getElementById('screen-select'),
    pack: document.getElementById('screen-pack'),
    drive: document.getElementById('screen-drive'),
    result: document.getElementById('screen-result'),
  };

  let roadCanvas = null;
  let cruiseTimer = null;
  let activeCruiseMapCancel = null;
  let activeMiniGameCleanup = null;

  function switchScreen(name) {
    clearTimeout(cruiseTimer);
    if (activeCruiseMapCancel) {
      activeCruiseMapCancel();
      activeCruiseMapCancel = null;
    }
    if (activeMiniGameCleanup) {
      activeMiniGameCleanup();
      activeMiniGameCleanup = null;
    }
    Object.values(screens).forEach((el) => el.classList.remove('active'));
    screens[name].classList.add('active');
    if (name === 'drive') {
      const destTrack = ['japan', 'yunnan', 'iceland', 'hokkaido', 'philippines'].includes(state.destination.id) ? state.destination.id : 'turkey';
      SFX.setTrack(destTrack);
      if (!roadCanvas) {
        roadCanvas = new window.RoadCanvas(document.getElementById('road-canvas'));
      }
      setTimeout(() => {
        roadCanvas.resize();
        roadCanvas.start();
      }, 30);
    } else {
      if (roadCanvas) roadCanvas.stop();
      if (name === 'select' || name === 'pack') {
        const bgTrack = ['japan', 'yunnan', 'iceland', 'hokkaido', 'philippines'].includes(state.destination.id) ? state.destination.id : 'home';
        SFX.setTrack(bgTrack, false);
      } else if (name === 'result') {
        SFX.setTrack('result', false);
      }
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast-float');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2200);
  }

  // ==================== 1. 攻略副本大卡片选择 + 选车 ====================
  function renderDestinations() {
    const strip = document.getElementById('dest-strip');
    strip.innerHTML = '';
    const lockedGradients = {
      iceland: 'linear-gradient(135deg, #1B3B5A 0%, #2C7873 60%, #6FB98F 100%)',
      sichuan: 'linear-gradient(135deg, #354F6B 0%, #8E6C88 55%, #E8A87C 100%)',
    };
    REGISTRY.getAll().forEach((dest) => {
      const isPlayable = dest.status === 'playable';
      const isActive = dest.id === state.destinationId;
      const card = document.createElement('button');
      card.className = `dest-card ${isActive ? 'active' : ''} ${!isPlayable ? 'locked' : ''}`;
      if (!isPlayable) {
        card.style.background = lockedGradients[dest.id] || 'linear-gradient(135deg, #3A4F5A, #627B87)';
      }

      const bgHtml = dest.heroImage ? `<img src="${dest.heroImage}" alt="${dest.shortName}" class="dest-card-bg" />` : '';
      const subLine = isPlayable
        ? dest.id === 'japan'
          ? '🚃江之电 · 🏔️逆富士 · 🦌喂鹿'
          : dest.id === 'yunnan'
            ? '🌊洱海S弯 · ☸️香格里拉 · 🌅日照金山'
            : dest.id === 'iceland'
              ? '🖤黑沙滩 · 🧊蓝冰河湖 · 🌌草帽山极光'
              : dest.id === 'hokkaido'
                ? '⛷️二世古粉雪 · 🌃函馆百万夜景 · 🐧旭山企鹅'
                : dest.id === 'philippines'
                  ? '🤿深潜呼吸 · 🌿藤条跳水 · ⭐沙滩捡海星'
                  : '🎈热气球 · 🪂滑翔伞 · 🛣️D400'
        : (dest.highlights || []).slice(0, 2).join(' · ');
      const badgeText = isActive ? '✓ 当前选中' : isPlayable ? `${(dest.itineraryPool || []).length}大地点自由拼` : '敬请期待';

      card.innerHTML = `
        ${bgHtml}
        <div class="dest-card-scrim">
          <div class="dest-card-top">
            <span class="dest-card-badge">${badgeText}</span>
          </div>
          <div>
            <div class="dest-card-title">${dest.flag} ${dest.shortName}</div>
            <div class="dest-card-sub">${subLine}</div>
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        SFX.click();
        if (!isPlayable) {
          alert(`${dest.flag} ${dest.name}\n\n亮点预告：${dest.highlights.join(' · ')}\n该目的地副本已在路线规划中，敬请期待！`);
          return;
        }
        state.destinationId = dest.id;
        state.destination = REGISTRY.getById(dest.id);
        state.swapStopIdx = null;
        state.plan = PLANNER.buildPlan(state.destination, { presetId: state.destination.presets[1]?.id });
        SFX.setTrack(['japan', 'yunnan', 'iceland', 'hokkaido', 'philippines'].includes(dest.id) ? dest.id : 'turkey', false);
        renderDestinations();
        renderRoutePreview();
      });
      strip.appendChild(card);
    });
  }

  function renderRoutePreview() {
    const dest = state.destination;
    const plan = state.plan;
    const homeBg = document.querySelector('.home-bg-img');
    if (homeBg && !homeBg.src.includes('home-bg-editorial.svg')) {
      homeBg.src = 'assets/home-bg-editorial.svg?v=20261227e';
    }
    const packBg = document.getElementById('pack-bg-img');
    if (packBg && dest.heroImage) packBg.src = dest.heroImage;
    const resultBg = document.querySelector('.result-bg-img');
    if (resultBg && dest.heroImage) resultBg.src = dest.heroImage;

    document.getElementById('hero-route-pill').textContent = `${dest.flag} ${dest.country}自由漫游 · 已选 ${plan.stopCount} 站 · ${plan.totalKm}km`;
    document.getElementById('hero-route-sub').textContent = `${plan.recommendedTime}（按所选地点推算）｜${plan.paceLabel}`;
    const step2Sub = document.getElementById('step2-sub');
    if (step2Sub) {
      step2Sub.textContent = `${dest.flag} ${dest.country} · 已选 ${plan.stopCount} 站（${plan.recommendedTime}）· 点地图标点或卡片自由增删`;
    }
    renderHomeDefaultSummary();
    updateSetupFooter();

    const card = document.getElementById('route-preview-card');
    const presetsHtml = (dest.presets || [])
      .map(
        (p) =>
          `<button class="preset-btn ${plan.presetId === p.id ? 'active' : ''}" data-preset="${p.id}">${PLANNER.formatThemeName(p.name)}</button>`
      )
      .join('');

    const selectedOrder = new Map();
    plan.itinerary.forEach((s, idx) => selectedOrder.set(s.id, idx + 1));
    const pool = dest.itineraryPool || [];
    const chipsHtml = pool
      .map((s) => {
        const ord = selectedOrder.get(s.id) || 0;
        const isSel = ord > 0;
        return `
        <button class="stop-photo-card ${isSel ? 'selected' : ''}" data-stop="${s.id}" title="${s.shortName} · ${s.tag}">
          <div class="stop-photo-media">
            <img src="${s.image}" alt="${s.shortName}" class="stop-photo-img" />
            ${getSceneCharacterOverlaySVG(s.image, state.characterId)}
          </div>
          <span class="stop-check">${isSel ? ord : '+'}</span>
          <div class="stop-photo-label">${s.emoji} ${s.shortName}</div>
        </button>`;
      })
      .join('');

    const swapIdx = state.swapStopIdx != null && state.swapStopIdx < plan.itinerary.length ? state.swapStopIdx : null;
    const stopsHtml = plan.itinerary
      .map(
        (s, i) => `
          <button class="rp-stop-pill ${swapIdx === i ? 'swapping' : ''}" data-order-idx="${i}" title="点击两站可互换先后顺序">
            <span class="rp-stop-num">${i + 1}</span>${s.shortName}
          </button>${i < plan.itinerary.length - 1 ? '<span class="rp-arrow">→</span>' : ''}`
      )
      .join('');

    const detourHtml = plan.detourAdvice
      ? `
      <div class="detour-advice-banner">
        <div class="detour-advice-text">
          <strong>💡 少走冤枉路建议：</strong>当前顺序会多绕约 <b>${plan.detourAdvice.detourKm}km</b>（约 ${plan.detourAdvice.savedHours} 小时），可一键顺路优化，也完全支持按你的顺序出发！
        </div>
        <button id="btn-optimize-route" class="detour-opt-btn">✨ 顺路优化</button>
      </div>`
      : '';

    const tagsHtml = [
      `⏱️ ${plan.recommendedTime}`,
      `🛣️ ${plan.totalKm}km · 约${plan.totalHoursLabel}`,
      `💰 ${plan.budgetLabel}`,
    ]
      .map((t, i) => `<span class="rp-tag ${i === 0 ? 'time-soft' : ''}">${t}</span>`)
      .join('');

    const isAllSelected = selectedOrder.size >= pool.length;

    card.innerHTML = `
      <div id="home-route-map" class="home-route-map"></div>

      <div class="custom-stops-box place-first">
        <div class="custom-stops-head">
          <span class="stops-head-title">📍 按先后点击自由排线 <small>（已选 ${plan.stopCount}/${pool.length} 站）</small></span>
          <div class="stops-quick-actions">
            ${plan.stopCount >= 2 ? '<button id="btn-stops-reverse" class="quick-mini-btn" title="从另一头反向走">⇄ 反向</button>' : ''}
            <button id="btn-stops-all" class="quick-mini-btn">${isAllSelected ? '只留精选' : '全选'}</button>
          </div>
        </div>
        <div class="stop-chips">${chipsHtml}</div>
      </div>

      <div class="planner-theme-row">
        <span class="theme-row-label">✨ 主题灵感</span>
        <div class="preset-pills">${presetsHtml}</div>
      </div>

      <div class="rp-order-wrap">
        <div class="rp-order-hint">${swapIdx != null ? `🔄 已选中第 ${swapIdx + 1} 站「${plan.itinerary[swapIdx].shortName}」，再点另一站互换顺序` : '🧭 当前路线顺序（轻点任意两站可互换顺序）'}</div>
        <div class="rp-stops">${stopsHtml}</div>
      </div>
      ${detourHtml}
      <div class="rp-tags">${tagsHtml}</div>
      <div class="rp-foot">
        <span style="font-size:10.5px;color:var(--ink-soft);">按点击先后排序 · 支持反向与自由互换</span>
        <button id="btn-home-map" class="rp-map-btn">🗺️ 预览 / 存路书</button>
      </div>
    `;

    // 统一的地点开关回调（按用户先后点击顺序追加/移除，双向同步地图与卡片！）
    const toggleStopById = (sid) => {
      const currentIds = plan.itinerary.map((s) => s.id);
      const idx = currentIds.indexOf(sid);
      let nextIds;
      if (idx >= 0) {
        if (currentIds.length <= 1) {
          SFX.tone(180, 0.08, 'sawtooth', 0.05);
          return;
        }
        nextIds = currentIds.filter((id) => id !== sid);
      } else {
        nextIds = [...currentIds, sid];
      }
      state.swapStopIdx = null;
      SFX.click();
      state.plan = PLANNER.buildPlan(dest, { customStopIds: nextIds, preserveOrder: true });
      renderRoutePreview();
    };

    if (window.LiveRouteMap) {
      window.LiveRouteMap.renderHomeInteractiveMap(
        card.querySelector('#home-route-map'),
        dest,
        plan,
        toggleStopById
      );
    }

    // 绑定主题灵感切换（仅作为快速选点灵感，可继续自由增删与改序）
    card.querySelectorAll('.preset-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX.click();
        state.swapStopIdx = null;
        state.plan = PLANNER.buildPlan(dest, { presetId: btn.dataset.preset });
        renderRoutePreview();
      });
    });

    // 绑定「⇄ 反向」：一键从另一头出发
    const revBtn = card.querySelector('#btn-stops-reverse');
    if (revBtn) {
      revBtn.addEventListener('click', () => {
        SFX.click();
        state.swapStopIdx = null;
        const reversed = [...plan.itinerary].reverse().map((s) => s.id);
        state.plan = PLANNER.buildPlan(dest, { customStopIds: reversed, preserveOrder: true });
        renderRoutePreview();
      });
    }

    // 绑定「✨ 顺路优化」（非强制，用户点才优化）
    const optBtn = card.querySelector('#btn-optimize-route');
    if (optBtn && plan.detourAdvice) {
      optBtn.addEventListener('click', () => {
        SFX.pack();
        state.swapStopIdx = null;
        state.plan = PLANNER.buildPlan(dest, {
          customStopIds: plan.detourAdvice.optimalStopIds,
          preserveOrder: true,
        });
        renderRoutePreview();
      });
    }

    // 绑定路线胶囊点击互换顺序
    card.querySelectorAll('.rp-stop-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        const clickedIdx = Number(btn.dataset.orderIdx);
        SFX.click();
        if (state.swapStopIdx == null) {
          state.swapStopIdx = clickedIdx;
          renderRoutePreview();
        } else if (state.swapStopIdx === clickedIdx) {
          state.swapStopIdx = null;
          renderRoutePreview();
        } else {
          const ids = plan.itinerary.map((s) => s.id);
          const tmp = ids[state.swapStopIdx];
          ids[state.swapStopIdx] = ids[clickedIdx];
          ids[clickedIdx] = tmp;
          state.swapStopIdx = null;
          state.plan = PLANNER.buildPlan(dest, { customStopIds: ids, preserveOrder: true });
          renderRoutePreview();
        }
      });
    });

    // 绑定「全选 / 只留精选」快捷切换
    card.querySelector('#btn-stops-all').addEventListener('click', () => {
      SFX.click();
      state.swapStopIdx = null;
      if (isAllSelected) {
        const top3 = [...pool]
          .sort((a, b) => a.recommendedPriority - b.recommendedPriority)
          .slice(0, 3)
          .map((s) => s.id);
        state.plan = PLANNER.buildPlan(dest, { customStopIds: top3, preserveOrder: false });
      } else {
        state.plan = PLANNER.buildPlan(dest, { customStopIds: pool.map((s) => s.id), preserveOrder: false });
      }
      renderRoutePreview();
    });

    // 绑定自由勾选/取消景点写真卡片（最少保留 1 个心愿地即可出发！）
    card.querySelectorAll('.stop-photo-card').forEach((chip) => {
      chip.addEventListener('click', () => toggleStopById(chip.dataset.stop));
    });

    card.querySelector('#btn-home-map').addEventListener('click', (e) => {
      e.stopPropagation();
      openGuideMapModal();
    });
  }

  // ==================== 首页 3 步分步引导 + 默认配置速览 ====================
  function renderHomeDefaultSummary() {
    const box = document.getElementById('home-default-summary');
    if (!box) return;
    const plan = state.plan;
    const ch = state.character || CHARACTERS[0];
    const car = state.car || CARS[0];
    box.innerHTML = `
      <div class="summary-head-row">
        <span class="summary-head-title">✨ 已配好默认出发方案</span>
        <span class="summary-head-tip">可点下方微调，或直接跳过出发</span>
      </div>
      <div class="summary-chips-grid">
        <button class="summary-chip-btn" data-jump-step="2" title="点击自由拼路线">
          <span class="summary-chip-k"><span>🗺️ 路线</span><span>改 ›</span></span>
          <span class="summary-chip-v">${plan.stopCount}站 · ${plan.totalKm}km</span>
          <span class="summary-chip-sub">${plan.recommendedTime}</span>
        </button>
        <button class="summary-chip-btn" data-jump-step="3" title="点击更换旅行主角">
          <span class="summary-chip-k"><span>🐾 主角</span><span>改 ›</span></span>
          <span class="summary-chip-v">${ch.icon} ${ch.name}</span>
          <span class="summary-chip-sub">${ch.tag}</span>
        </button>
        <button class="summary-chip-btn" data-jump-step="3" title="点击更换座驾与车漆">
          <span class="summary-chip-k"><span>🚐 座驾</span><span>改 ›</span></span>
          <span class="summary-chip-v">${car.name}</span>
          <span class="summary-chip-sub">${car.paintName || '原厂漆'}</span>
        </button>
      </div>
    `;
    box.querySelectorAll('[data-jump-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX.click();
        setSetupStep(Number(btn.dataset.jumpStep));
      });
    });
  }

  function updateSetupFooter() {
    const step = state.setupStep || 1;
    const btnBack = document.getElementById('btn-step-back');
    const btnSkip = document.getElementById('btn-quick-launch');
    const btnNext = document.getElementById('btn-step-next');
    if (!btnBack || !btnSkip || !btnNext) return;

    if (step === 1) {
      btnBack.style.display = 'none';
      btnSkip.style.display = 'inline-flex';
      btnSkip.textContent = '⚡ 直接出发';
      btnNext.textContent = '下一步：拼心愿路线 →';
    } else if (step === 2) {
      btnBack.style.display = 'inline-flex';
      btnBack.textContent = '← 换地';
      btnSkip.style.display = 'inline-flex';
      btnSkip.textContent = '⚡ 跳过选车';
      btnNext.textContent = '选主角与车 →';
    } else {
      btnBack.style.display = 'inline-flex';
      btnBack.textContent = '← 调路线';
      btnSkip.style.display = 'none';
      btnNext.textContent = `带上 ${state.plan.stopCount} 站出发，去装箱 →`;
    }
  }

  function setSetupStep(step) {
    const target = Math.max(1, Math.min(3, Number(step) || 1));
    state.setupStep = target;

    document.querySelectorAll('.setup-step-pill').forEach((pill) => {
      const s = Number(pill.dataset.stepTarget);
      pill.classList.toggle('active', s === target);
      pill.classList.toggle('done', s < target);
      const numEl = pill.querySelector('.step-num');
      if (numEl) numEl.textContent = s < target ? '✓' : String(s);
    });

    document.querySelectorAll('.setup-step-pane').forEach((pane) => {
      pane.classList.toggle('active', Number(pane.dataset.step) === target);
    });

    const scrollEl = document.getElementById('select-scroll');
    if (scrollEl) scrollEl.scrollTop = 0;

    renderHomeDefaultSummary();
    updateSetupFooter();
  }

  function getActivePaint() {
    return CAR_PAINTS.find((p) => p.id === state.selectedPaintId) || CAR_PAINTS[0];
  }

  function applyCarAndPaint(carId, paintId = null) {
    const baseCar = CARS.find((c) => c.id === carId) || CARS[0];
    state.selectedCarId = baseCar.id;
    if (paintId) {
      state.selectedPaintId = paintId;
    } else {
      // 切换车型时默认匹配该车招牌原厂色
      const defaultMap = { nordic: 'pine', quattro: 'nardo', wilderness: 'sand', shootingbrake: 'pearl' };
      state.selectedPaintId = defaultMap[baseCar.id] || CAR_PAINTS[0].id;
    }
    const paint = getActivePaint();
    state.car = {
      ...baseCar,
      color: paint.hex,
      accent: paint.accent,
      paintName: paint.name,
      trunkBg: paint.trunkBg,
    };
  }

  function renderCharacterPicker() {
    const wrap = document.getElementById('character-picker');
    if (!wrap) return;
    const activeChar = state.character || CHARACTERS[0];
    const hintEl = document.getElementById('char-active-hint');
    if (hintEl) hintEl.textContent = `${activeChar.icon} ${activeChar.name} · ${activeChar.tag}`;

    const list =
      state.selectedCharCategory === 'all'
        ? CHARACTERS
        : CHARACTERS.filter((c) => c.category === state.selectedCharCategory);

    wrap.innerHTML = `
      <div class="char-tabs-row">
        <div class="char-cat-tabs">
          ${CHARACTER_CATEGORIES.map(
            (cat) =>
              `<button class="char-cat-tab ${state.selectedCharCategory === cat.id ? 'active' : ''}" data-cat="${cat.id}">${cat.label}</button>`
          ).join('')}
        </div>
        <span class="char-perk-pill">${activeChar.perkText}</span>
      </div>
      <div class="char-grid">
        ${list
          .map((ch) => {
            const isSel = ch.id === state.characterId;
            return `
              <button class="char-card ${isSel ? 'selected' : ''}" data-char="${ch.id}" title="${ch.name} · ${ch.perkText}">
                <span class="char-cat-badge">${ch.categoryLabel}</span>
                ${isSel ? '<span class="char-check-badge">✓</span>' : ''}
                ${getCharacterSVG(ch.id)}
                <div class="char-card-name">${ch.name}</div>
              </button>
            `;
          })
          .join('')}
      </div>
    `;

    wrap.querySelectorAll('.char-cat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX.click();
        state.selectedCharCategory = btn.dataset.cat;
        renderCharacterPicker();
      });
    });

    wrap.querySelectorAll('.char-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX.pack();
        const found = CHARACTERS.find((c) => c.id === btn.dataset.char) || CHARACTERS[0];
        state.characterId = found.id;
        state.character = found;
        renderCharacterPicker();
        renderRoutePreview();
        renderCarList();
        renderHomeDefaultSummary();
      });
    });
  }

  function renderPaintPicker() {
    const wrap = document.getElementById('paint-picker');
    if (!wrap) return;
    const active = getActivePaint();
    wrap.innerHTML = `
      <div class="paint-head">
        <span class="paint-label">🎨 车身车漆涂装</span>
        <span class="paint-active-chip">
          <span class="paint-active-dot" style="background:${active.hex};"></span>
          ${active.name}
        </span>
      </div>
      <div class="paint-swatches">
        ${CAR_PAINTS.map((p) => {
          const isAct = p.id === state.selectedPaintId;
          const isLight = p.id === 'pearl' || p.id === 'sand';
          return `
            <button class="paint-chip-btn ${isAct ? 'active' : ''}" data-paint="${p.id}" title="${p.name}" aria-label="${p.name}">
              <span class="paint-dot ${isLight ? 'light' : ''}" style="background:${p.hex};">${isAct ? '✓' : ''}</span>
              <span class="paint-chip-name">${p.name}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;
    wrap.querySelectorAll('.paint-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        SFX.click();
        applyCarAndPaint(state.selectedCarId, btn.dataset.paint);
        renderPaintPicker();
        renderCarList();
        renderHomeDefaultSummary();
      });
    });
  }

  function renderCarList() {
    const list = document.getElementById('car-list');
    list.innerHTML = '';
    const activePaint = getActivePaint();
    CARS.forEach((car) => {
      const isSelected = car.id === state.selectedCarId;
      const card = document.createElement('div');
      card.className = `car-card ${isSelected ? 'selected' : ''}`;
      const totalSlots = car.trunkCols * car.trunkRows + car.roofCols;
      const extraPill = car.roofCols > 0 ? `🧳 车顶+${car.roofCols}格` : '✨ VIP恒温×2';
      card.innerHTML = `
        <div class="car-card-top">
          <div class="car-svg-box">${getCarSVG(car.id, car.roofCols > 0, isSelected ? activePaint : null, state.characterId)}</div>
          <div class="car-meta">
            <div class="car-name-row">
              <span class="car-name">${car.name}</span>
              <span class="car-tag">${car.tag}</span>
            </div>
            <div class="car-subtitle">${car.subtitle}</div>
            <div class="car-specs">
              <span class="car-spec-pill">📦 ${totalSlots}格</span>
              <span class="car-spec-pill">${extraPill}</span>
              <span class="car-spec-pill perk">${car.badge}</span>
            </div>
          </div>
        </div>
      `;
      card.addEventListener('click', () => {
        SFX.click();
        applyCarAndPaint(car.id, null);
        renderPaintPicker();
        renderCarList();
        renderHomeDefaultSummary();
      });
      list.appendChild(card);
    });
  }

  // ==================== 2. 后备箱与车顶箱收纳 ====================
  function initPacking() {
    const car = state.car;
    state.trunkGrid = Array.from({ length: car.trunkRows }, () => Array(car.trunkCols).fill(null));
    state.roofGrid = Array(car.roofCols).fill(null);
    state.placedItems.clear();
    state.activeItemId = ITEMS[0].id;
    state.activeShape = cloneShape(ITEMS[0].shape);

    document.getElementById('pack-car-name').textContent = `${state.character.icon}${state.character.name} · ${car.name}(${car.paintName || '经典漆'})`;
    const trunkShell = document.querySelector('.wagon-trunk-shell');
    if (trunkShell && car.trunkBg) trunkShell.style.background = car.trunkBg;
    document.getElementById('pack-guide-hint').innerHTML = `${state.destination.flag} <strong>${state.plan.stopCount} 站自由行装箱建议：</strong>${state.plan.packingHint}`;
    document.getElementById('btn-start-drive').textContent = `关上尾门，奔赴这 ${state.plan.stopCount} 个心愿地！🚐`;
    document.getElementById('roof-box-wrap').style.display = car.roofCols > 0 ? 'block' : 'none';
    renderPackingUI();
  }

  function cloneShape(shape) { return shape.map((r) => [...r]); }

  function rotateShape(shape) {
    const rows = shape.length, cols = shape[0].length;
    const res = Array.from({ length: cols }, () => Array(rows).fill(0));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) res[c][rows - 1 - r] = shape[r][c];
    return res;
  }

  function isVipCell(r, c) {
    return state.car.vipCells.some(([vr, vc]) => vr === r && vc === c);
  }

  function canPlaceInTrunk(shape, startR, startC) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (!shape[r][c]) continue;
        const nr = startR + r, nc = startC + c;
        if (nr < 0 || nc < 0 || nr >= state.car.trunkRows || nc >= state.car.trunkCols) return false;
        if (state.trunkGrid[nr][nc] !== null) return false;
      }
    }
    return true;
  }

  function canPlaceInRoof(item, shape, startC) {
    if (!item.roofAllowed || state.car.roofCols === 0) return false;
    const len = ['tent', 'drone'].includes(item.id) ? 2 : Math.max(shape.length, shape[0].length);
    if (startC + len > state.car.roofCols) return false;
    for (let c = startC; c < startC + len; c++) if (state.roofGrid[c] !== null) return false;
    return true;
  }

  function placeInTrunk(item, shape, startR, startC) {
    const cells = [];
    let inVip = false;
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[0].length; c++) {
        if (!shape[r][c]) continue;
        const nr = startR + r, nc = startC + c;
        state.trunkGrid[nr][nc] = item.id;
        cells.push([nr, nc]);
        if (isVipCell(nr, nc)) inVip = true;
      }
    }
    state.placedItems.set(item.id, { zone: 'trunk', cells, inVip });
  }

  function placeInRoof(item, shape, startC) {
    const len = ['tent', 'drone'].includes(item.id) ? 2 : Math.max(shape.length, shape[0].length);
    const cells = [];
    for (let c = startC; c < startC + len; c++) {
      state.roofGrid[c] = item.id;
      cells.push([0, c]);
    }
    state.placedItems.set(item.id, { zone: 'roof', cells, inVip: false });
  }

  function removePlacedItem(itemId) {
    const info = state.placedItems.get(itemId);
    if (!info) return;
    if (info.zone === 'trunk') info.cells.forEach(([r, c]) => { state.trunkGrid[r][c] = null; });
    else info.cells.forEach(([, c]) => { state.roofGrid[c] = null; });
    state.placedItems.delete(itemId);
    const item = ITEMS.find((i) => i.id === itemId);
    state.activeItemId = item.id;
    state.activeShape = cloneShape(item.shape);
  }

  function selectNextUnplaced() {
    const next = ITEMS.find((i) => !state.placedItems.has(i.id));
    if (next) {
      state.activeItemId = next.id;
      state.activeShape = cloneShape(next.shape);
    } else {
      state.activeItemId = null;
      state.activeShape = null;
    }
  }

  function quickPlaceActiveItem() {
    const item = ITEMS.find((i) => i.id === state.activeItemId);
    if (!item || state.placedItems.has(item.id)) {
      selectNextUnplaced();
      renderPackingUI();
      return;
    }
    // 1. 若支持车顶箱，先尝试找车顶空位
    if (item.roofAllowed && state.car.roofCols > 0) {
      for (let c = 0; c < state.car.roofCols; c++) {
        if (canPlaceInRoof(item, state.activeShape || item.shape, c)) {
          SFX.pack();
          placeInRoof(item, state.activeShape || item.shape, c);
          selectNextUnplaced();
          renderPackingUI();
          return;
        }
      }
    }
    // 2. 在后备箱按当前方向及 4 种旋转寻找最佳空位
    let sh = cloneShape(state.activeShape || item.shape);
    for (let rot = 0; rot < 4; rot++) {
      for (let r = 0; r < state.car.trunkRows; r++) {
        for (let c = 0; c < state.car.trunkCols; c++) {
          if (canPlaceInTrunk(sh, r, c)) {
            SFX.pack();
            placeInTrunk(item, sh, r, c);
            selectNextUnplaced();
            renderPackingUI();
            return;
          }
        }
      }
      sh = rotateShape(sh);
    }
    SFX.tone(180, 0.08, 'sawtooth', 0.05);
    showToast('后备箱空间不足，点上方已放装备可取出腾位');
  }

  function autoPack() {
    SFX.pack();
    initPacking();
    // 优先保证 5 件必备品全部装入，再装高价值相机与核心补给，最后按剩余空间装趣味进阶装备
    const priority = [
      'docs', 'jacket', 'sunscreen', 'powerbank', 'fuel',
      'camera', 'tea', 'snacks', 'soda', 'snorkel',
      'guitar', 'drone', 'tent', 'medkit', 'wrench',
    ];
    for (const id of priority) {
      const item = ITEMS.find((i) => i.id === id);
      if (!item) continue;
      let placed = false;
      if (item.roofAllowed && state.car.roofCols > 0 && ['jacket', 'fuel', 'guitar', 'drone', 'tent', 'snorkel'].includes(id)) {
        for (let c = 0; c < state.car.roofCols; c++) {
          if (canPlaceInRoof(item, item.shape, c)) {
            placeInRoof(item, item.shape, c);
            placed = true;
            break;
          }
        }
      }
      if (placed) continue;
      let sh = cloneShape(item.shape);
      outer: for (let rot = 0; rot < 4; rot++) {
        for (let r = 0; r < state.car.trunkRows; r++) {
          for (let c = 0; c < state.car.trunkCols; c++) {
            if (canPlaceInTrunk(sh, r, c)) {
              placeInTrunk(item, sh, r, c);
              placed = true;
              break outer;
            }
          }
        }
        sh = rotateShape(sh);
      }
    }
    selectNextUnplaced();
    renderPackingUI();
  }

  function renderPackingUI() {
    const car = state.car;
    const placedCount = state.placedItems.size;
    const essentialItems = ITEMS.filter((i) => i.group === 'essential');
    const packedEssentials = essentialItems.filter((i) => state.placedItems.has(i.id)).length;
    document.getElementById('pack-slot-info').textContent = `必备品 ${packedEssentials}/${essentialItems.length} · 已装 ${placedCount}/${ITEMS.length} 件`;
    document.getElementById('btn-start-drive').disabled = placedCount === 0;

    const isWide = window.innerWidth >= 820;
    const gap = isWide ? 5 : 4;
    const bayAvailW = isWide ? 360 : Math.max(260, Math.min(window.innerWidth, 480) - 72);
    const cellW = isWide
      ? 64
      : Math.max(48, Math.min(68, Math.floor((bayAvailW - (car.trunkCols - 1) * gap) / car.trunkCols)));
    const cellH = isWide ? 54 : 42;
    const packScreen = document.getElementById('screen-pack');
    if (packScreen) {
      packScreen.style.setProperty('--pack-cell-w', `${cellW}px`);
      packScreen.style.setProperty('--pack-cell-h', `${cellH}px`);
      packScreen.style.setProperty('--pack-gap', `${gap}px`);
    }

    if (car.roofCols > 0) {
      const roofEl = document.getElementById('roof-grid');
      roofEl.style.gridTemplateColumns = `repeat(${car.roofCols}, ${cellW}px)`;
      roofEl.innerHTML = '';
      for (let c = 0; c < car.roofCols; c++) {
        const cell = document.createElement('div');
        const itemId = state.roofGrid[c];
        cell.className = 'grid-cell' + (itemId ? ' filled' : '');
        cell.dataset.zone = 'roof';
        cell.dataset.c = c;
        cell.addEventListener('click', () => {
          if (itemId) return;
          if (!state.activeItemId) return;
          const activeItem = ITEMS.find((i) => i.id === state.activeItemId);
          if (canPlaceInRoof(activeItem, state.activeShape, c)) {
            SFX.pack(); placeInRoof(activeItem, state.activeShape, c); selectNextUnplaced(); renderPackingUI();
          } else SFX.tone(180, 0.08, 'sawtooth', 0.05);
        });
        roofEl.appendChild(cell);
      }
      renderPlacedLayer('roof', document.getElementById('roof-items-layer'), cellW, cellH, gap);
    }

    const trunkEl = document.getElementById('trunk-grid');
    trunkEl.style.gridTemplateColumns = `repeat(${car.trunkCols}, ${cellW}px)`;
    trunkEl.innerHTML = '';
    for (let r = 0; r < car.trunkRows; r++) {
      for (let c = 0; c < car.trunkCols; c++) {
        const cell = document.createElement('div');
        const itemId = state.trunkGrid[r][c];
        const vip = isVipCell(r, c);
        const hintFirst = !itemId && placedCount === 0 && r === 0 && c === 0 && state.activeItemId;
        cell.className = `grid-cell ${vip ? 'vip-cell' : ''} ${itemId ? 'filled' : ''} ${hintFirst ? 'hint-pulse' : ''}`;
        cell.dataset.zone = 'trunk';
        cell.dataset.r = r;
        cell.dataset.c = c;
        cell.addEventListener('mouseenter', () => previewTrunk(r, c));
        cell.addEventListener('mouseleave', clearTrunkPreview);
        cell.addEventListener('click', () => {
          if (itemId) return;
          if (!state.activeItemId) return;
          const activeItem = ITEMS.find((i) => i.id === state.activeItemId);
          if (canPlaceInTrunk(state.activeShape, r, c)) {
            SFX.pack(); placeInTrunk(activeItem, state.activeShape, r, c); selectNextUnplaced(); renderPackingUI();
          } else SFX.tone(180, 0.08, 'sawtooth', 0.05);
        });
        trunkEl.appendChild(cell);
      }
    }
    renderPlacedLayer('trunk', document.getElementById('trunk-items-layer'), cellW, cellH, gap);

    const activeItem = ITEMS.find((i) => i.id === state.activeItemId);
    if (activeItem) {
      document.getElementById('sel-icon').textContent = activeItem.icon;
      document.getElementById('sel-name').textContent = `${activeItem.name}${activeItem.roofAllowed ? '（可放车顶箱）' : ''}`;
      document.getElementById('sel-desc').textContent = activeItem.desc;
    } else {
      document.getElementById('sel-icon').textContent = '✅';
      document.getElementById('sel-name').textContent = '全部装备已装妥！';
      document.getElementById('sel-desc').textContent = '点击下方按钮关上尾门，立刻出发';
    }

    // 装备分类筛选栏
    const tabsEl = document.getElementById('item-filter-tabs');
    tabsEl.innerHTML = '';
    ITEM_GROUPS.forEach((grp) => {
      const count = grp.id === 'all' ? ITEMS.length : ITEMS.filter((i) => i.group === grp.id).length;
      const btn = document.createElement('button');
      btn.className = `filter-tab ${state.activeGroup === grp.id ? 'active' : ''}`;
      btn.textContent = `${grp.label} (${count})`;
      btn.addEventListener('click', () => {
        SFX.click();
        state.activeGroup = grp.id;
        renderPackingUI();
      });
      tabsEl.appendChild(btn);
    });

    // 装备托盘（未装装备自动排在前，已装装备排后，点已装也可一键取出！）
    const tray = document.getElementById('item-tray');
    tray.innerHTML = '';
    const baseVisible = state.activeGroup === 'all' ? ITEMS : ITEMS.filter((i) => i.group === state.activeGroup);
    const visibleItems = [...baseVisible].sort((a, b) => Number(state.placedItems.has(a.id)) - Number(state.placedItems.has(b.id)));
    visibleItems.forEach((item) => {
      const isPlaced = state.placedItems.has(item.id);
      const isActive = state.activeItemId === item.id;
      const shapeToDraw = isActive && state.activeShape ? state.activeShape : item.shape;
      const el = document.createElement('div');
      el.className = `tray-item ${isActive ? 'active' : ''} ${isPlaced ? 'placed' : ''}`;
      const cols = shapeToDraw[0].length;
      const cellsHtml = shapeToDraw.flat().map((v) => `<span class="mini-cell ${v ? 'on' : 'off'}"></span>`).join('');
      const shortBadge = item.group === 'essential' ? '必' : item.group === 'supply' ? '补' : '趣';
      el.innerHTML = `
        <span class="group-badge ${item.group}">${shortBadge}</span>
        ${item.roofAllowed && car.roofCols > 0 ? '<span class="roof-pill">顶</span>' : ''}
        <div class="tray-top">
          <span class="tray-emoji">${item.icon}</span>
          <div class="mini-shape" style="grid-template-columns: repeat(${cols}, 5px);">${cellsHtml}</div>
        </div>
        <div class="tray-name">${item.shortName || item.name}</div>
      `;
      // 支持直接按住拖拽进后备箱/车顶箱，轻点选中，再点已选中装备旋转，点已放装备一键取出！
      el.addEventListener('pointerdown', (e) => {
        if (isPlaced) {
          SFX.click();
          removePlacedItem(item.id);
          renderPackingUI();
          return;
        }
        const startX = e.clientX;
        const startY = e.clientY;
        let dragging = false;
        let ghost = null;

        const onMove = (ev) => {
          const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);
          if (!dragging && dist > 8) {
            dragging = true;
            if (state.activeItemId !== item.id) {
              state.activeItemId = item.id;
              state.activeShape = cloneShape(item.shape);
            }
            ghost = document.createElement('div');
            ghost.className = 'drag-ghost';
            ghost.innerHTML = `<span style="font-size:20px">${item.icon}</span><span>${item.shortName}</span>`;
            document.body.appendChild(ghost);
          }
          if (dragging && ghost) {
            ghost.style.left = `${ev.clientX}px`;
            ghost.style.top = `${ev.clientY}px`;
            clearTrunkPreview();
            const hitY = ev.pointerType === 'touch' ? ev.clientY - 26 : ev.clientY;
            const target = document.elementFromPoint(ev.clientX, hitY);
            const cell = target && target.closest('.grid-cell');
            if (cell && cell.dataset.zone === 'trunk') {
              previewTrunk(Number(cell.dataset.r), Number(cell.dataset.c));
            } else if (cell && cell.dataset.zone === 'roof') {
              const ok = canPlaceInRoof(item, state.activeShape, Number(cell.dataset.c));
              cell.classList.add(ok ? 'preview-ok' : 'preview-bad');
            }
          }
        };

        const onUp = (ev) => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          clearTrunkPreview();
          if (ghost) ghost.remove();

          if (dragging) {
            const hitY = ev.pointerType === 'touch' ? ev.clientY - 26 : ev.clientY;
            const target = document.elementFromPoint(ev.clientX, hitY);
            const cell = target && target.closest('.grid-cell');
            if (cell && cell.dataset.zone === 'trunk') {
              const r = Number(cell.dataset.r), c = Number(cell.dataset.c);
              if (canPlaceInTrunk(state.activeShape, r, c)) {
                SFX.pack(); placeInTrunk(item, state.activeShape, r, c); selectNextUnplaced(); renderPackingUI();
                return;
              }
            } else if (cell && cell.dataset.zone === 'roof') {
              const c = Number(cell.dataset.c);
              if (canPlaceInRoof(item, state.activeShape, c)) {
                SFX.pack(); placeInRoof(item, state.activeShape, c); selectNextUnplaced(); renderPackingUI();
                return;
              }
            }
            SFX.tone(180, 0.08, 'sawtooth', 0.05);
            renderPackingUI();
          } else {
            SFX.click();
            if (state.activeItemId === item.id) state.activeShape = rotateShape(state.activeShape);
            else { state.activeItemId = item.id; state.activeShape = cloneShape(item.shape); }
            renderPackingUI();
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
      tray.appendChild(el);
    });
  }

  // 将后备箱/车顶箱中已放装备渲染为「完整单块实体装备」（告别一物重复多图标！）
  function renderPlacedLayer(zone, layerEl, cellW, cellH, gap) {
    if (!layerEl) return;
    layerEl.innerHTML = '';
    for (const [itemId, info] of state.placedItems.entries()) {
      if (info.zone !== zone) continue;
      const item = ITEMS.find((i) => i.id === itemId);
      if (!item || !info.cells.length) continue;

      const rows = info.cells.map(([r]) => r);
      const cols = info.cells.map(([, c]) => c);
      const minR = Math.min(...rows), maxR = Math.max(...rows);
      const minC = Math.min(...cols), maxC = Math.max(...cols);
      const spanR = maxR - minR + 1;
      const spanC = maxC - minC + 1;
      const isRectangular = info.cells.length === spanR * spanC;

      if (isRectangular) {
        const block = document.createElement('div');
        const isLarge = spanR >= 2 && spanC >= 2;
        const isWideRow = spanR === 1 && spanC >= 2;
        block.className = `placed-block ${isLarge ? 'large' : ''} ${isWideRow ? 'wide-row' : ''}`;
        block.style.left = `${minC * (cellW + gap)}px`;
        block.style.top = `${minR * (cellH + gap)}px`;
        block.style.width = `${spanC * cellW + (spanC - 1) * gap}px`;
        block.style.height = `${spanR * cellH + (spanR - 1) * gap}px`;
        block.style.background = `linear-gradient(155deg, #FFFFFF 0%, ${item.bg} 100%)`;
        block.style.borderColor = item.color;
        block.innerHTML = `
          ${info.inVip ? '<span class="placed-block-vip">VIP×2</span>' : ''}
          <span class="placed-block-icon">${item.icon}</span>
          ${spanC >= 2 || spanR >= 2 ? `<span class="placed-block-name">${item.shortName}</span>` : ''}
        `;
        block.addEventListener('click', () => {
          SFX.click();
          removePlacedItem(itemId);
          renderPackingUI();
        });
        layerEl.appendChild(block);
      } else {
        // L 型异形装备（如随车工具包）：用精准连通色块 + 仅在拐角中心展示 1 个清晰图标！
        const cellSet = new Set(info.cells.map(([r, c]) => `${r},${c}`));
        // 找相邻格最多的拐角主格放图标
        let anchor = info.cells[0];
        let bestAdj = -1;
        info.cells.forEach(([r, c]) => {
          const adj = [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([nr,nc]) => cellSet.has(`${nr},${nc}`)).length;
          if (adj > bestAdj) { bestAdj = adj; anchor = [r, c]; }
        });
        info.cells.forEach(([r, c]) => {
          const part = document.createElement('div');
          part.className = 'placed-block l-piece';
          part.style.left = `${c * (cellW + gap)}px`;
          part.style.top = `${r * (cellH + gap)}px`;
          part.style.width = `${cellW}px`;
          part.style.height = `${cellH}px`;
          part.style.background = `linear-gradient(155deg, #FFFFFF 0%, ${item.bg} 100%)`;
          part.style.borderColor = item.color;
          if (r === anchor[0] && c === anchor[1]) {
            part.innerHTML = `<span class="placed-block-icon">${item.icon}</span>`;
          }
          part.addEventListener('click', () => {
            SFX.click();
            removePlacedItem(itemId);
            renderPackingUI();
          });
          layerEl.appendChild(part);
        });
      }
    }
  }

  function previewTrunk(startR, startC) {
    clearTrunkPreview();
    if (!state.activeItemId || !state.activeShape) return;
    const ok = canPlaceInTrunk(state.activeShape, startR, startC);
    const trunkEl = document.getElementById('trunk-grid');
    for (let r = 0; r < state.activeShape.length; r++) {
      for (let c = 0; c < state.activeShape[0].length; c++) {
        if (!state.activeShape[r][c]) continue;
        const cell = trunkEl.querySelector(`.grid-cell[data-r="${startR + r}"][data-c="${startC + c}"]`);
        if (cell) cell.classList.add(ok ? 'preview-ok' : 'preview-bad');
      }
    }
  }

  function clearTrunkPreview() {
    document.querySelectorAll('.grid-cell').forEach((c) => c.classList.remove('preview-ok', 'preview-bad'));
  }

  // ==================== 3. 攻略副本驾驶与景点互动 ====================
  function startRoadTrip() {
    const car = state.car;
    const plan = state.plan;
    state.fuel = car.stats.fuelMax;
    state.energy = car.stats.energyMax;
    state.mood = car.stats.moodMax;
    state.awd = false;
    state.km = 0;
    state.score =
      state.placedItems.size * 30 +
      (hasItem('docs') ? 100 : 0) +
      (hasItem('wrench') ? 60 : 0) +
      (hasItem('powerbank') ? 50 : 0);
    if (!hasItem('docs')) {
      state.energy -= 12;
      state.mood -= 10;
    }
    state.photos = [];
    state.scheduleLogs = [];
    state.flags = {};
    state.usedConsumables.clear();
    state.awdUses = 0;
    state.stopIndex = 0;
    state.victory = false;

    switchScreen('drive');
    updateDriveHUD();
    renderDriveDock();

    if (roadCanvas) {
      roadCanvas.configure({
        car,
        characterId: state.characterId,
        hasRoofLoad: state.roofGrid.some(Boolean),
        progress: 0,
        biome: plan.itinerary[0].biome,
        awd: false,
        speed: 1.15,
      });
    }

    beginLegToNextStop();
  }

  function hasItem(itemId) {
    return state.placedItems.has(itemId) && !state.usedConsumables.has(itemId);
  }

  function updateDriveHUD() {
    const car = state.car;
    const plan = state.plan;
    const stop = plan.itinerary[Math.min(state.stopIndex, plan.itinerary.length - 1)];
    const pct = Math.min(100, Math.round((state.km / plan.totalKm) * 100));

    document.getElementById('hud-day-badge').textContent = `第 ${stop.day}/${plan.stopCount} 站 · ${stop.shortName}`;
    document.getElementById('hud-km').textContent = `${state.km} / ${plan.totalKm} km`;
    document.getElementById('hud-progress').style.width = `${pct}%`;

    // 更新顶部实时路线流转节点条（已走 -> 当前站 -> 下一站）
    const ribbon = document.getElementById('hud-route-ribbon');
    if (ribbon) {
      ribbon.innerHTML = plan.itinerary
        .map((st, idx) => {
          const cls = idx < state.stopIndex ? 'done' : idx === state.stopIndex ? 'current' : 'upcoming';
          const lineCls = idx < state.stopIndex ? 'done' : '';
          return `
            <span class="ribbon-node ${cls}">
              <span class="ribbon-dot"></span>
              <span class="ribbon-name">${st.shortName.slice(0, 4)}</span>
            </span>
            ${idx < plan.itinerary.length - 1 ? `<span class="ribbon-line ${lineCls}"></span>` : ''}
          `;
        })
        .join('');
    }

    const clamp = (v, max) => Math.max(0, Math.min(max, Math.round(v)));
    state.fuel = clamp(state.fuel, car.stats.fuelMax);
    state.energy = clamp(state.energy, car.stats.energyMax);
    state.mood = clamp(state.mood, car.stats.moodMax);

    document.getElementById('bar-fuel').style.width = `${(state.fuel / car.stats.fuelMax) * 100}%`;
    document.getElementById('val-fuel').textContent = state.fuel;
    document.getElementById('bar-energy').style.width = `${(state.energy / car.stats.energyMax) * 100}%`;
    document.getElementById('val-energy').textContent = state.energy;
    document.getElementById('bar-mood').style.width = `${(state.mood / car.stats.moodMax) * 100}%`;
    document.getElementById('val-mood').textContent = state.mood;

    const awdBtn = document.getElementById('btn-awd');
    awdBtn.classList.toggle('active', state.awd);
    awdBtn.setAttribute('aria-pressed', String(state.awd));
    document.getElementById('awd-sub').textContent = state.awd ? '四驱已开启' : '标准两驱';
    const scoreEl = document.getElementById('hud-score');
    if (scoreEl) scoreEl.textContent = `⭐ ${state.score}`;
    document.getElementById('dock-photo-count').textContent = `📸 ${state.photos.length}`;

    if (roadCanvas) {
      roadCanvas.configure({ progress: state.km / plan.totalKm, awd: state.awd });
    }
  }

  function renderDriveDock() {
    const dock = document.getElementById('drive-dock');
    dock.innerHTML = '';
    for (const [itemId, info] of state.placedItems.entries()) {
      const item = ITEMS.find((i) => i.id === itemId);
      const used = state.usedConsumables.has(itemId);
      const usable = item.consumable && !used;
      const slot = document.createElement('button');
      slot.className = `dock-slot ${usable ? 'usable' : ''} ${used ? 'used' : ''}`;
      slot.innerHTML = `
        ${info.inVip ? '<span class="vip-dot">VIP×2</span>' : ''}
        <span class="dock-slot-icon">${item.icon}</span>
        <span class="dock-slot-name">${item.shortName || item.name.slice(0, 3)}</span>
      `;
      slot.addEventListener('click', () => {
        if (!usable) {
          showToast(used ? `${item.name} 已使用完` : `${item.name}：在对应景点或互动中自动生效`);
          return;
        }
        SFX.pack();
        state.usedConsumables.add(itemId);
        const mult = info.inVip ? 2 : 1;
        if (item.useEffect.fuel) state.fuel += item.useEffect.fuel * mult;
        if (item.useEffect.energy) state.energy += item.useEffect.energy * mult;
        if (item.useEffect.mood) state.mood += item.useEffect.mood * mult;
        updateDriveHUD();
        renderDriveDock();
        showToast(`使用了 ${item.icon} ${item.name}${mult > 1 ? '（VIP恒温翻倍！）' : ''}`);
      });
      dock.appendChild(slot);
    }
  }

  function beginLegToNextStop() {
    clearTimeout(cruiseTimer);
    if (activeCruiseMapCancel) {
      activeCruiseMapCancel();
      activeCruiseMapCancel = null;
    }
    const plan = state.plan;

    if (state.fuel <= 0 || state.energy <= 0) {
      finishTrip(false);
      return;
    }
    if (state.stopIndex >= plan.itinerary.length) {
      state.km = plan.totalKm;
      updateDriveHUD();
      finishTrip(true);
      return;
    }

    const fromIndex = state.stopIndex - 1;
    const prevStop = fromIndex >= 0 ? plan.itinerary[fromIndex] : null;
    const nextStop = plan.itinerary[state.stopIndex];
    if (roadCanvas) {
      roadCanvas.paused = false;
      roadCanvas.configure({ biome: nextStop.biome, speed: 1.35 });
    }
    updateDriveHUD();

    const card = document.getElementById('event-card');
    card.classList.add('cruising', 'cruising-map');
    const routeHeadline = prevStop
      ? `${prevStop.shortName} ━━▶ ${nextStop.shortName}`
      : `首站抵达 · ${nextStop.shortName}`;
    card.innerHTML = `
      <div class="cruise-map-head">
        <span class="cruise-map-title">🚐 ${routeHeadline}</span>
        <span class="cruise-map-leg">${nextStop.legLabel}</span>
      </div>
      <div class="cruise-map-canvas-wrap">
        <canvas id="cruise-map-canvas" class="cruise-map-canvas"></canvas>
      </div>
      <div class="cruise-map-foot">
        <span>「${state.car.name}」正沿真实路线驶向第 ${nextStop.day}/${plan.stopCount} 站…</span>
      </div>
    `;

    const arriveAtStop = () => {
      activeCruiseMapCancel = null;
      state.km = nextStop.kmTarget;
      const fuelCost = state.stopIndex === 0 ? 6 : 10 + (state.awd ? Math.round(state.car.stats.awdFuelCost * 0.4) : 0);
      const energySave = (hasItem('sunscreen') ? 1 : 0) + (hasItem('powerbank') ? 1 : 0);
      state.fuel -= fuelCost;
      state.energy -= Math.max(3, 6 - energySave);
      updateDriveHUD();

      if (state.fuel <= 0 || state.energy <= 0) {
        // 永不阻塞行程：油量/精力见底时触发温馨路边驿站补给，继续轻松漫游！
        const rescuedFuel = state.fuel <= 0;
        if (state.fuel <= 0) state.fuel = 35;
        if (state.energy <= 0) state.energy = 35;
        updateDriveHUD();
        showToast(rescuedFuel ? '⛽ 路边热心驿站送来应急油！轻松继续前行～' : '☕ 路边风景咖啡馆小憩回血！慢下来继续漫游～');
      }
      renderStopCard(nextStop);
    };

    const mapCanvas = card.querySelector('#cruise-map-canvas');
    if (window.LiveRouteMap && mapCanvas) {
      activeCruiseMapCancel = window.LiveRouteMap.animateLegTransition(mapCanvas, {
        dest: state.destination,
        plan,
        fromIndex,
        toIndex: state.stopIndex,
        car: state.car,
        durationMs: 1650,
        onDone: () => {
          cruiseTimer = setTimeout(arriveAtStop, 180);
        },
      });
    } else {
      cruiseTimer = setTimeout(arriveAtStop, 1100);
    }
  }

  function renderStopCard(stop) {
    if (roadCanvas) {
      roadCanvas.paused = true;
      roadCanvas.configure({ biome: stop.biome });
    }
    const cardEl = document.getElementById('event-card');
    if (cardEl) cardEl.classList.remove('cruising', 'cruising-map');

    // 热气球 / 滑翔伞专属入口卡
    if (stop.type === 'minigame_balloon') {
      renderBalloonBriefing(stop);
      return;
    }
    if (stop.type === 'minigame_paraglide') {
      renderParaglideBriefing(stop);
      return;
    }

    // 普通行程安排 / 景点事件卡
    const card = document.getElementById('event-card');
    const choicesHtml = stop.choices
      .map((ch, idx) => {
        let locked = false;
        let badge = '';

        if (ch.minigame) {
          badge = '🎮 全屏互动';
        } else if (ch.requireItem) {
          if (hasItem(ch.requireItem)) badge = '✨ 装备彩蛋';
          else { locked = true; badge = '未携带'; }
        } else if (ch.requireAwdOrAuto) {
          badge = state.awd ? 'AWD 已就绪' : '点击自动开 AWD';
        } else if (ch.requireAwdOrCar) {
          const isCarMatch = ch.requireAwdOrCar.includes(state.car.id);
          if (isCarMatch || state.awd) badge = isCarMatch ? `${state.car.name} 专属` : 'AWD 已就绪';
          else { badge = '需先开右侧 AWD'; locked = true; }
        }

        const chipsHtml = (ch.chips || [])
          .map((t) => `<span class="choice-chip ${t.includes('-') ? 'warn' : ''}">${t}</span>`)
          .join('');

        return `
          <button class="choice-btn ${ch.isSpecial && !locked ? 'special' : ''} ${locked ? 'locked' : ''}" data-idx="${idx}" ${locked ? 'disabled' : ''}>
            <div class="choice-main">
              <span>${ch.label}</span>
              ${badge ? `<span class="choice-tag">${badge}</span>` : ''}
            </div>
            ${chipsHtml ? `<div class="choice-chips-row">${chipsHtml}</div>` : `<div class="choice-sub">${ch.sub || ''}</div>`}
          </button>
        `;
      })
      .join('');

    card.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:7px;">
        <div class="scene-hero-card">
          <img src="${stop.image}" alt="${stop.shortName}" class="scene-cover-img" />
          ${getSceneCharacterOverlaySVG(stop.image, state.characterId)}
          <div class="scene-hero-overlay">
            <h3 class="scene-hero-title">${stop.emoji} ${stop.title}</h3>
            <p class="scene-hero-desc">${stop.desc}</p>
          </div>
        </div>
        ${stop.guideTip ? `<div class="real-guide-tip">💡 ${stop.guideTip}</div>` : ''}
      </div>
      <div class="choice-list">${choicesHtml}</div>
    `;

    card.querySelectorAll('.choice-btn:not([disabled])').forEach((btn) => {
      btn.addEventListener('click', () => {
        resolveChoice(stop, stop.choices[Number(btn.dataset.idx)]);
      });
    });
  }

  // ---------------- 热气球赛前行程选择 -> 启动小游戏 ----------------
  function renderBalloonBriefing(stop) {
    const hasJacket = hasItem('jacket');
    const hasCamera = hasItem('camera');
    const card = document.getElementById('event-card');
    card.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:7px;">
        <div class="scene-hero-card">
          <img src="${stop.image}" alt="${stop.shortName}" class="scene-cover-img" />
          ${getSceneCharacterOverlaySVG(stop.image, state.characterId)}
          <div class="scene-hero-overlay">
            <h3 class="scene-hero-title">${stop.emoji} ${stop.title}</h3>
            <p class="scene-hero-desc">${stop.desc}</p>
          </div>
        </div>
        <div class="real-guide-tip">💡 ${stop.guideTip}</div>
      </div>
      <div class="choice-list">
        <button id="btn-play-balloon" class="choice-btn special">
          <div class="choice-main">
            <span>🔥 05:15 登篮升空！（控火互动）</span>
            <span class="choice-tag">核心体验</span>
          </div>
          <div class="choice-chips-row">
            ${hasJacket ? '<span class="choice-chip">🧥 防风稳态</span>' : ''}
            ${hasCamera ? '<span class="choice-chip">📸 相机+25%</span>' : ''}
            <span class="choice-chip">🎈 SSR日出大片</span>
          </div>
        </button>
        <button id="btn-chase-balloon" class="choice-btn">
          <div class="choice-main">
            <span>🚐 爱情谷「地面追球」打卡</span>
            <span class="choice-tag">省预算</span>
          </div>
          <div class="choice-chips-row">
            <span class="choice-chip warn">⛽-6</span>
            <span class="choice-chip">😊+24</span>
            <span class="choice-chip">📸 追球明信片</span>
          </div>
        </button>
      </div>
    `;

    card.querySelector('#btn-play-balloon').addEventListener('click', () => {
      SFX.awd(true);
      SFX.setTrack('action', false);
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runBalloonGame(overlay, {
        hasJacket,
        hasCamera,
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          SFX.setTrack(state.destination.id === 'japan' ? 'japan' : 'turkey', false);
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          if (state.characterId === 'film_girl') bonusScore = Math.round(bonusScore * 1.1);
          if (state.characterId === 'shiba') bonusScore = Math.round(bonusScore * 1.08);
          const extraCharMood = state.characterId === 'athlete' ? 8 : 0;
          state.score += bonusScore;
          state.mood += res.mood + extraCharMood;
          state.energy += res.energy;
          state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 卡帕多奇亚热气球日出飞行（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, {
            result: res.summary,
            fuel: 0,
            energy: res.energy,
            mood: res.mood + extraCharMood,
            score: bonusScore,
            photo: res.photo,
          });
        },
      });
    });

    card.querySelector('#btn-chase-balloon').addEventListener('click', () => {
      SFX.shutter();
      const photo = {
        id: 'tr_balloon_ground',
        title: '爱情谷追球大片',
        image: 'assets/scene_cappadocia.svg',
        palette: ['#F5CBA7', '#E05A47', '#5E548E'],
        icon: '🎈',
        caption: '坐在车顶看百只热气球从头顶飘过',
      };
      state.fuel -= 6;
      state.mood += 24;
      state.score += 200;
      state.photos.push(photo);
      state.scheduleLogs.push(`Day ${stop.day} 清晨赴爱情谷「地面追热气球」`);
      updateDriveHUD();
      renderOutcomeCard(stop, {
        result: '真实平替神操作！你把四驱瓦罐停在爱情谷山坡上，坐在车顶喝着热茶，看着上百只热气球从头顶缓缓飘过！',
        fuel: -6,
        energy: 0,
        mood: 24,
        score: 200,
        photo,
      });
    });
  }

  // ---------------- 费特希耶滑翔伞场次选择 -> 启动小游戏 ----------------
  function renderParaglideBriefing(stop) {
    const hasJacket = hasItem('jacket');
    const hasCamera = hasItem('camera');
    const card = document.getElementById('event-card');
    card.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:7px;">
        <div class="scene-hero-card">
          <img src="${stop.image}" alt="${stop.shortName}" class="scene-cover-img" />
          ${getSceneCharacterOverlaySVG(stop.image, state.characterId)}
          <div class="scene-hero-overlay">
            <h3 class="scene-hero-title">${stop.emoji} ${stop.title}</h3>
            <p class="scene-hero-desc">${stop.desc}</p>
          </div>
        </div>
        <div class="real-guide-tip">💡 ${stop.guideTip}</div>
      </div>
      <div class="choice-list">
        <button id="btn-fly-noon" class="choice-btn special">
          <div class="choice-main">
            <span>☀️ 11:30 果冻蓝黄金场起飞！</span>
            <span class="choice-tag">核心体验</span>
          </div>
          <div class="choice-chips-row">
            <span class="choice-chip">🌊 海水最蓝</span>
            ${hasCamera ? '<span class="choice-chip">📸 相机+25%</span>' : ''}
            <span class="choice-chip">🪂 滑翔互动</span>
          </div>
        </button>
        <button id="btn-fly-sunset" class="choice-btn special">
          <div class="choice-main">
            <span>🌅 16:30 海上落日浪漫场起飞！</span>
            <span class="choice-tag">浪漫+8😊</span>
          </div>
          <div class="choice-chips-row">
            <span class="choice-chip">🌅 晚霞海面</span>
            <span class="choice-chip">😊+8 额外心情</span>
            <span class="choice-chip">🪂 滑翔互动</span>
          </div>
        </button>
      </div>
    `;

    const launchFlight = (slotName, extraMood) => {
      SFX.awd(true);
      SFX.setTrack('action', false);
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runParaglideGame(overlay, {
        hasJacket,
        hasCamera,
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          SFX.setTrack(state.destination.id === 'japan' ? 'japan' : 'turkey', false);
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          if (state.characterId === 'film_girl') bonusScore = Math.round(bonusScore * 1.1);
          if (state.characterId === 'shiba') bonusScore = Math.round(bonusScore * 1.08);
          const extraCharMood = state.characterId === 'athlete' ? 8 : 0;
          state.score += bonusScore;
          state.mood += res.mood + extraMood + extraCharMood;
          state.energy += res.energy;
          state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 费特希耶 ${slotName} 1969m 滑翔伞（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, {
            result: res.summary,
            fuel: 0,
            energy: res.energy,
            mood: res.mood + extraMood + extraCharMood,
            score: bonusScore,
            photo: res.photo,
          });
        },
      });
    };

    card.querySelector('#btn-fly-noon').addEventListener('click', () => launchFlight('11:30 果冻蓝场', 0));
    card.querySelector('#btn-fly-sunset').addEventListener('click', () => launchFlight('16:30 落日场', 8));
  }

  function resolveChoice(stop, ch) {
    // 若选项绑定了全屏互动小游戏（棉花堡取景框拍照 / D400 悬崖公路攻弯），直接进入全屏舞台！
    if (ch.minigame === 'pamukkale_photo') {
      SFX.shutter();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runPamukkalePhotoGame(overlay, {
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = Math.round(res.score * (hasItem('camera') ? 1.2 : 1));
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          state.score += bonusScore;
          state.fuel += res.fuel || 0;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 棉花堡落日取景框抓拍（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, {
            result: res.summary,
            fuel: res.fuel || 0,
            energy: res.energy || 0,
            mood: res.mood || 0,
            score: bonusScore,
            photo: res.photo,
          });
        },
      });
      return;
    }
    if (ch.minigame === 'd400_drive') {
      if (!state.awd) { state.awd = true; state.awdUses++; }
      SFX.awd(true);
      SFX.setTrack('action', false);
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runD400DriveGame(overlay, {
        car: state.car,
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          SFX.setTrack('turkey', false);
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          state.score += bonusScore;
          state.fuel += res.fuel || 0;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} D400 悬崖公路四驱攻弯（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, {
            result: res.summary,
            fuel: res.fuel || 0,
            energy: res.energy || 0,
            mood: res.mood || 0,
            score: bonusScore,
            photo: res.photo,
          });
        },
      });
      return;
    }

    if (ch.minigame === 'jp_kamakura_tram') {
      SFX.shutter();
      SFX.setTrack('action', false);
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runKamakuraTramGame(overlay, {
        hasCamera: hasItem('camera'),
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          SFX.setTrack('japan', false);
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          state.score += bonusScore;
          state.fuel += res.fuel || 0;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 镰仓高校前抓拍江之电（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: res.fuel || 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'jp_fuji_mist') {
      SFX.pack();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runFujiReflectionGame(overlay, {
        hasCamera: hasItem('camera'),
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          state.score += bonusScore;
          state.fuel += res.fuel || 0;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 河口湖清晨拨雾拍逆富士（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: res.fuel || 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'jp_nara_deer') {
      SFX.pack();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runNaraDeerGame(overlay, {
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          state.score += bonusScore;
          state.fuel += res.fuel || 0;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 奈良公园鞠躬小鹿喂仙贝（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: res.fuel || 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }

    if (ch.minigame === 'yn_erhai_drive') {
      SFX.shutter();
      SFX.setTrack('action', false);
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runErhaiDriveGame(overlay, {
        hasCamera: hasItem('camera'),
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          SFX.setTrack('yunnan', false);
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          if (state.characterId === 'film_girl') bonusScore = Math.round(bonusScore * 1.1);
          state.score += bonusScore;
          state.fuel += res.fuel || 0;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 大理洱海 S 弯追红嘴鸥（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: res.fuel || 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'yn_prayer_wheel') {
      SFX.pack();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runPrayerWheelGame(overlay, {
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          state.score += bonusScore;
          state.fuel += res.fuel || 0;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 香格里拉独克宗转经筒祈福（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: res.fuel || 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'yn_meili_sunrise') {
      SFX.awd(true);
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runMeiliSunriseGame(overlay, {
        hasCamera: hasItem('camera'),
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          if (state.characterId === 'film_girl') bonusScore = Math.round(bonusScore * 1.1);
          state.score += bonusScore;
          state.fuel += res.fuel || 0;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 飞来寺定格梅里日照金山（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: res.fuel || 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'is_blacksand_photo') {
      SFX.shutter();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runIcelandBlackSandPhotoGame(overlay, {
        hasCamera: hasItem('camera'),
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          if (state.characterId === 'film_girl') bonusScore = Math.round(bonusScore * 1.1);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 维克黑沙滩海鹦玄武岩摄影（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'is_iceberg_kayak') {
      SFX.awd(true);
      SFX.setTrack('action', false);
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runIcelandIcebergGame(overlay, {
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          SFX.setTrack('iceland', false);
          let bonusScore = res.score;
          if (state.characterId === 'athlete') bonusScore = Math.round(bonusScore * 1.12);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 杰古沙龙冰河湖破冰航行（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'is_aurora_chase') {
      SFX.shutter();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runIcelandAuroraGame(overlay, {
        hasCamera: hasItem('camera'),
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          if (state.characterId === 'film_girl') bonusScore = Math.round(bonusScore * 1.15);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 草帽山追欧若拉极光大爆发（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'hk_powder_ski') {
      SFX.awd(true);
      SFX.setTrack('action', false);
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runHokkaidoSkiGame(overlay, {
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          SFX.setTrack('hokkaido', false);
          let bonusScore = res.score;
          if (state.characterId === 'athlete') bonusScore = Math.round(bonusScore * 1.15);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 二世古粉雪冲坡滑雪（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'hk_hakodate_night') {
      SFX.shutter();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runHakodateNightPhotoGame(overlay, {
        hasCamera: hasItem('camera'),
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.car.id === 'shootingbrake') bonusScore = Math.round(bonusScore * 1.3);
          if (state.characterId === 'film_girl') bonusScore = Math.round(bonusScore * 1.15);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 函馆山定格百万美元夜景（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'hk_penguin_walk') {
      SFX.pack();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runHokkaidoPenguinWalkGame(overlay, {
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.characterId === 'shiba' || state.characterId === 'panda') bonusScore = Math.round(bonusScore * 1.1);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 旭山动物园企鹅雪地漫步（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'ph_diving') {
      SFX.pack();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runPhilippinesDivingGame(overlay, {
        hasSnorkel: hasItem('snorkel'),
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.characterId === 'athlete') bonusScore = Math.round(bonusScore * 1.12);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 墨宝潜水面罩呼吸深潜（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'ph_vine_jump') {
      SFX.awd(true);
      SFX.setTrack('action', false);
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runPhilippinesVineJumpGame(overlay, {
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          SFX.setTrack('philippines', false);
          let bonusScore = res.score;
          if (state.characterId === 'athlete') bonusScore = Math.round(bonusScore * 1.15);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 嘉华山瀑布藤条跳水（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'ph_beach_photo') {
      SFX.pack();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runPhilippinesBeachPhotoGame(overlay, {
        character: state.character,
        locationName: ch.beachLocation || '菲律宾白沙滩',
        timeMode: ch.beachTime || 'day',
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.characterId === 'film_girl' || state.characterId === 'athlete') bonusScore = Math.round(bonusScore * 1.12);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} ${ch.beachLocation || '白沙滩'}泳装大片旅拍（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }
    if (ch.minigame === 'ph_beach_starfish') {
      SFX.pack();
      const overlay = document.getElementById('minigame-overlay');
      activeMiniGameCleanup = MINIGAMES.runPhilippinesBeachStarfishGame(overlay, {
        character: state.character,
        sfx: SFX,
        onFinish: (res) => {
          activeMiniGameCleanup = null;
          let bonusScore = res.score;
          if (state.characterId === 'film_girl' || state.characterId === 'shiba') bonusScore = Math.round(bonusScore * 1.1);
          state.score += bonusScore;
          state.energy += res.energy || 0;
          state.mood += res.mood || 0;
          if (res.photo) state.photos.push(res.photo);
          state.scheduleLogs.push(`Day ${stop.day} 阿罗娜白沙滩踏浪捡海星（${res.grade}级）`);
          updateDriveHUD();
          renderOutcomeCard(stop, { result: res.summary, fuel: 0, energy: res.energy || 0, mood: res.mood || 0, score: bonusScore, photo: res.photo });
        },
      });
      return;
    }

    if (ch.requireAwdOrAuto && !state.awd) {
      state.awd = true;
      state.awdUses++;
      SFX.awd(true);
    } else if (ch.photo) {
      SFX.shutter();
    } else {
      SFX.click();
    }

    if (ch.consumeItem) {
      state.usedConsumables.add(ch.consumeItem);
      renderDriveDock();
    }
    if (ch.setFlag) state.flags[ch.setFlag] = true;

    let { fuel = 0, energy = 0, mood = 0, score = 0 } = ch.effects || {};
    if (state.car.id === 'nordic' && energy > 0) energy = Math.round(energy * 1.2);
    if (state.car.id === 'wilderness' && stop.isRoughRoad && fuel < 0) fuel = Math.round(fuel * 0.4);
    if (state.car.id === 'shootingbrake' && ch.photo) score = Math.round(score * 1.3);
    // 主角特性加成
    if (state.characterId === 'capybara' && mood < 0) mood = Math.round(mood * 0.85);
    if (state.characterId === 'panda' && energy > 0) energy += 5;
    if (state.characterId === 'shiba' && score > 0) score = Math.round(score * 1.08);
    if (state.characterId === 'coder' && fuel < 0) fuel = Math.round(fuel * 0.92);
    if (state.characterId === 'athlete' && (stop.isRoughRoad || ch.requireAwdOrAuto)) mood += 8;
    if (state.characterId === 'film_girl' && ch.photo && score > 0) score = Math.round(score * 1.1);

    state.fuel += fuel;
    state.energy += energy;
    state.mood += mood;
    state.score += score;

    if (ch.photo && !state.photos.some((p) => p.id === ch.photo.id)) {
      state.photos.push(ch.photo);
    }
    if (ch.scheduleLog) state.scheduleLogs.push(`Day ${stop.day} ${ch.scheduleLog}`);

    updateDriveHUD();
    renderOutcomeCard(stop, { result: ch.result, fuel, energy, mood, score, photo: ch.photo });
  }

  // ==================== 旅途星级评分与情绪价值文案（无排行，高分鼓励、低分不卡关） ====================
  function evaluateTripRating(st) {
    const stops = Math.max(1, (st.plan && st.plan.stopCount) || 1);
    const avg = Math.round((st.score || 0) / stops);
    if (avg >= 420) {
      return {
        tier: 'SSR',
        stars: '★★★★★',
        label: '满星神仙旅途',
        tone: 'gold',
        praise: '这一趟简直像电影主角本人！风、光线、山海和好运全都偏爱你，值得把这份手账珍藏一辈子！',
      };
    }
    if (avg >= 320) {
      return {
        tier: 'S',
        stars: '★★★★☆',
        label: '宝藏漫游大师',
        tone: 'emerald',
        praise: '节奏松弛又满满高光！既拍到了人生大片，也留住了路上的温柔，你真的太会玩啦！',
      };
    }
    if (avg >= 230) {
      return {
        tier: 'A',
        stars: '★★★★',
        label: '治愈风景收藏家',
        tone: 'teal',
        praise: '不赶路、只感受路！每一站都留下了属于自己的小确幸，这就是旅行最棒的样子。',
      };
    }
    if (avg >= 150) {
      return {
        tier: 'B',
        stars: '★★★☆',
        label: '随性慢游生活家',
        tone: 'warm',
        praise: '随心所欲逛吃看景，不被攻略绑架！哪怕错过几个打卡点，松弛快乐才是最高分！',
      };
    }
    return {
      tier: 'C',
      stars: '★★★',
      label: '佛系云端漫步者',
      tone: 'soft',
      praise: '分数只是数字，出发本身就已经赢过 99% 的人！只要心里装着远方，每一步都是好风景。',
    };
  }

  function renderOutcomeCard(stop, { result, fuel, energy, mood, score, photo }) {
    const pills = [];
    if (fuel) pills.push(`<span class="delta-pill ${fuel < 0 ? 'neg' : ''}">⛽ ${fuel > 0 ? '+' : ''}${fuel}</span>`);
    if (energy) pills.push(`<span class="delta-pill ${energy < 0 ? 'neg' : ''}">🔋 ${energy > 0 ? '+' : ''}${energy}</span>`);
    if (mood) pills.push(`<span class="delta-pill ${mood < 0 ? 'neg' : ''}">😊 ${mood > 0 ? '+' : ''}${mood}</span>`);
    if (score) pills.push(`<span class="delta-pill score-pop">⭐ +${score} 分</span>`);
    if (photo) pills.push(`<span class="delta-pill">📸 已收录《${photo.title}》</span>`);

    const cheerLine =
      score >= 280
        ? '🌟 哇塞高光表现！这一站美得像电影画面！'
        : score >= 170
          ? '✨ 节奏拿捏得超稳，继续奔赴下一站风景！'
          : '☁️ 慢下来看风景本身就超治愈，轻松继续出发！';

    const isLast = state.stopIndex >= state.plan.itinerary.length - 1;
    const card = document.getElementById('event-card');
    card.innerHTML = `
      <div class="outcome-box">
        <div>
          <div style="font-size:14px;font-weight:800;color:var(--pine);margin-bottom:5px;">${stop.emoji} 第 ${stop.day} 站 · ${stop.shortName}打卡完成</div>
          <div class="outcome-cheer-pill">${cheerLine}</div>
          <div class="outcome-text">${result}</div>
          <div class="delta-pills" style="margin-top:9px;">${pills.join('')}</div>
        </div>
        <button id="btn-next-leg" class="btn-primary">${isLast ? `生成我的${state.destination.country}漫游手账 ✨` : `驶向下一站（第 ${stop.day + 1}/${state.plan.stopCount} 站） →`}</button>
      </div>
    `;

    card.querySelector('#btn-next-leg').addEventListener('click', () => {
      SFX.click();
      state.stopIndex++;
      beginLegToNextStop();
    });
  }

  // ==================== 4. 攻略手账结算 ====================
  function finishTrip(victory) {
    state.victory = victory;
    if (victory) {
      state.score += state.fuel * 2 + state.mood * 2 + state.photos.length * 100;
      SFX.win();
    }

    if (!victory) state.title = `${state.destination.country}佛系野营旅人`;
    else if (state.destination.id === 'philippines') {
      if (state.photos.some((p) => p.id === 'ph_moalboal_sardines')) state.title = '墨宝沙丁鱼风暴深潜大师';
      else if (state.photos.some((p) => p.id === 'ph_kawasan_vinejump')) state.title = '嘉华山藤条飞跃玩家';
      else if (state.photos.some((p) => p.id === 'ph_alona_starfish')) state.title = '玻璃海白沙滩拾星旅人';
      else state.title = '菲律宾橘子海跳岛漫游家';
    } else if (state.destination.id === 'hokkaido') {
      if (state.photos.some((p) => p.id === 'hk_hakodate_million')) state.title = '函馆百万夜景与粉雪王者';
      else if (state.photos.some((p) => p.id === 'hk_niseko_powder')) state.title = '二世古香槟粉雪滑手';
      else if (state.awdUses >= 1 || state.awd) state.title = '雪国四驱破雪老司机';
      else state.title = '北海道情书雪夜漫游家';
    } else if (state.destination.id === 'iceland') {
      if (state.photos.some((p) => p.id === 'is_aurora_ssr')) state.title = '草帽山欧若拉追光猎人';
      else if (state.photos.length >= 4) state.title = '冰与火之歌摄影大师';
      else if (state.awdUses >= 1 || state.awd) state.title = '冰岛 F 路四驱冰原行者';
      else state.title = '一号公路北欧松弛漫游家';
    } else if (state.destination.id === 'yunnan') {
      if (state.photos.some((p) => p.id === 'yn_meili_gold')) state.title = '梅里日照金山天选之子';
      else if (state.photos.length >= 4) state.title = '彩云之南雪山摄影大师';
      else if (state.awdUses >= 1 || state.awd) state.title = '滇藏线四驱雪山行者';
      else state.title = '苍山洱海有风漫游家';
    } else if (state.destination.id === 'japan') {
      if (state.photos.length >= 4) state.title = '樱雪富士胶片摄影大师';
      else if (state.photos.some((p) => p.id === 'jp_fuji_mirror')) state.title = '清晨逆富士幸运旅人';
      else if (state.photos.some((p) => p.id === 'jp_nara_deer')) state.title = '奈良小鹿人气王';
      else state.title = '本州黄金线松弛感漫游家';
    } else if (state.photos.length >= 4) state.title = '土耳其双飞摄影天花板';
    else if (state.photos.some((p) => p.id === 'tr_balloon') && state.photos.some((p) => p.id === 'tr_paraglide')) {
      state.title = '热气球×滑翔伞双满贯旅人';
    } else if (state.awdUses >= 2 || state.awd) state.title = 'D400 瓦罐四驱老司机';
    else state.title = '星月环线松弛感旅人';

    const rating = evaluateTripRating(state);
    state.rating = rating;

    document.getElementById('result-heading').textContent = `🎉 完成${state.destination.country} ${state.plan.stopCount} 站自由漫游！`;
    document.getElementById('result-sub').textContent = `主角 ${state.character.name} · ${state.plan.recommendedTime} · ${state.km} km · 收录 ${state.photos.length} 张明信片`;

    const ratingCard = document.getElementById('result-rating-card');
    if (ratingCard) {
      ratingCard.className = `result-rating-card tone-${rating.tone}`;
      ratingCard.innerHTML = `
        <div class="rating-top-row">
          <div class="rating-badge-group">
            <span class="rating-tier-pill">${rating.tier}</span>
            <div>
              <div class="rating-stars">${rating.stars}</div>
              <div class="rating-label">${rating.label}</div>
            </div>
          </div>
          <div class="rating-score-box">
            <span class="rating-score-k">漫游评分</span>
            <span class="rating-score-v">⭐ ${state.score}</span>
          </div>
        </div>
        <p class="rating-praise-quote">“${rating.praise}”</p>
      `;
    }

    switchScreen('result');
    const resultScroll = document.querySelector('#screen-result .result-scroll');
    if (resultScroll) resultScroll.scrollTop = 0;
    const posterImg = document.getElementById('poster-preview-img');
    window.PosterGenerator.render(document.getElementById('poster-canvas'), state, (dataUrl) => {
      lastPosterDataUrl = dataUrl;
      if (posterImg) posterImg.src = dataUrl;
    });
  }

  // ==================== 5. 攻略地图与手账直存手机相册引擎 ====================
  let lastPosterDataUrl = '';
  let lastMapDataUrl = '';
  const mapModal = document.getElementById('map-modal');

  // 优先调用系统原生分享面板（iOS/Android 一步「存储图像」直接进相册），不支持则降级为 PNG 下载并提示长按保存
  async function saveImageToAlbum(dataUrl, filename, title) {
    if (!dataUrl) return;
    try {
      const resp = await fetch(dataUrl);
      const blob = await resp.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title });
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }

    const link = document.createElement('a');
    link.download = filename;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();

    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch) {
      alert('📸 高清长图已准备就绪！\n若未自动进入手机相册，请直接「长按上方图片」→ 选择「存储图像 / 保存到相册」。');
    }
  }

  function openGuideMapModal() {
    SFX.shutter();
    lastMapDataUrl = window.GuideMapGenerator.renderDataUrl(state);
    document.getElementById('map-preview-img').src = lastMapDataUrl;
    const scroller = mapModal.querySelector('.map-img-scroll');
    if (scroller) scroller.scrollTop = 0;
    mapModal.classList.add('open');
    mapModal.setAttribute('aria-hidden', 'false');
  }

  function closeGuideMapModal() {
    SFX.click();
    mapModal.classList.remove('open');
    mapModal.setAttribute('aria-hidden', 'true');
  }

  document.getElementById('btn-drive-map').addEventListener('click', openGuideMapModal);
  const hudRibbonEl = document.getElementById('hud-route-ribbon');
  if (hudRibbonEl) hudRibbonEl.addEventListener('click', openGuideMapModal);
  document.getElementById('btn-open-map-result').addEventListener('click', openGuideMapModal);
  document.getElementById('btn-close-map').addEventListener('click', closeGuideMapModal);
  mapModal.addEventListener('click', (e) => {
    if (e.target === mapModal) closeGuideMapModal();
  });

  document.getElementById('btn-download-map').addEventListener('click', () => {
    if (!lastMapDataUrl) return;
    SFX.pack();
    saveImageToAlbum(
      lastMapDataUrl,
      `${state.destination.id}-grand-tour-map-${Date.now()}.png`,
      `漫游 · ${state.destination.country}${state.plan.durationLabel}自驾路书`
    );
  });

  // ==================== 按钮绑定 ====================
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const supportsFs = Boolean(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  if (!supportsFs) {
    btnFullscreen.style.display = 'none';
  }
  function updateFullscreenIcon() {
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    btnFullscreen.textContent = isFs ? '⤡' : '⛶';
    btnFullscreen.title = isFs ? '退出全屏' : '全屏游玩';
    if (roadCanvas) setTimeout(() => roadCanvas.resize(), 60);
    if (screens.pack.classList.contains('active')) renderPackingUI();
  }
  btnFullscreen.addEventListener('click', () => {
    SFX.click();
    const isFs = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
    const root = document.documentElement;
    if (!isFs) {
      const req = root.requestFullscreen || root.webkitRequestFullscreen;
      if (req) req.call(root).catch(() => {});
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) exit.call(document).catch(() => {});
    }
  });
  document.addEventListener('fullscreenchange', updateFullscreenIcon);
  document.addEventListener('webkitfullscreenchange', updateFullscreenIcon);
  window.addEventListener('resize', () => {
    if (screens.pack.classList.contains('active')) renderPackingUI();
  });

  document.getElementById('btn-mute').addEventListener('click', (e) => {
    const isMuted = SFX.toggleMute();
    e.currentTarget.textContent = isMuted ? '🔇' : '🔊';
  });

  // 首页 3 步引导导航 & 跳过默认快捷出发
  document.querySelectorAll('.setup-step-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      SFX.click();
      setSetupStep(Number(pill.dataset.stepTarget));
    });
  });

  document.getElementById('btn-step-back').addEventListener('click', () => {
    SFX.click();
    setSetupStep((state.setupStep || 1) - 1);
  });

  document.getElementById('btn-quick-launch').addEventListener('click', () => {
    SFX.click();
    initPacking();
    switchScreen('pack');
  });

  document.getElementById('btn-step-next').addEventListener('click', () => {
    SFX.click();
    if ((state.setupStep || 1) < 3) {
      setSetupStep(state.setupStep + 1);
    } else {
      initPacking();
      switchScreen('pack');
    }
  });

  document.getElementById('btn-back-select').addEventListener('click', () => {
    SFX.click();
    switchScreen('select');
  });

  document.getElementById('btn-quick-place').addEventListener('click', quickPlaceActiveItem);

  document.getElementById('btn-rotate').addEventListener('click', () => {
    if (!state.activeShape) return;
    SFX.click();
    state.activeShape = rotateShape(state.activeShape);
    renderPackingUI();
  });

  document.getElementById('btn-clear-pack').addEventListener('click', () => {
    SFX.click();
    initPacking();
  });

  document.getElementById('btn-autopack').addEventListener('click', autoPack);

  document.getElementById('btn-start-drive').addEventListener('click', () => {
    const missingEssentials = ITEMS.filter((i) => i.group === 'essential' && !state.placedItems.has(i.id));
    if (missingEssentials.length > 0) {
      const names = missingEssentials.map((i) => `${i.icon}${i.shortName}`).join('、');
      if (!confirm(`⚠️ 攻略行前提醒：\n你还有 ${missingEssentials.length} 件必备品未装入（${names}），可能影响自驾或热气球体验。\n\n确定直接出发吗？`)) {
        return;
      }
    }
    SFX.awd(true);
    startRoadTrip();
  });

  document.getElementById('btn-awd').addEventListener('click', () => {
    state.awd = !state.awd;
    if (state.awd) state.awdUses++;
    SFX.awd(state.awd);
    updateDriveHUD();
    showToast(state.awd ? 'AWD 全时四驱已开启 · 抓地力 MAX' : '已切回标准两驱 · 长途更省油');
    const stop = state.plan.itinerary[state.stopIndex];
    if (roadCanvas && roadCanvas.paused && stop && !activeMiniGameCleanup && document.querySelector('#event-card .choice-list')) {
      renderStopCard(stop);
    }
  });

  document.getElementById('btn-download-poster').addEventListener('click', () => {
    SFX.shutter();
    const url = lastPosterDataUrl || document.getElementById('poster-canvas').toDataURL('image/png');
    saveImageToAlbum(
      url,
      `${state.destination.id}-grand-tour-journal-${Date.now()}.png`,
      `漫游 · ${state.destination.country}${state.plan.durationLabel}旅行手账`
    );
  });

  document.getElementById('btn-exit-drive').addEventListener('click', () => {
    SFX.click();
    if (!confirm('确定结束当前漫游并返回首页吗？')) return;
    clearTimeout(cruiseTimer);
    if (activeMiniGameCleanup) {
      activeMiniGameCleanup();
      activeMiniGameCleanup = null;
    }
    switchScreen('select');
    setSetupStep(1);
  });

  document.getElementById('btn-restart').addEventListener('click', () => {
    SFX.click();
    switchScreen('select');
    setSetupStep(1);
  });

  window.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'r' && screens.pack.classList.contains('active') && state.activeShape) {
      SFX.click();
      state.activeShape = rotateShape(state.activeShape);
      renderPackingUI();
    }
  });

  // 移动端防误触：全局禁止长按弹出文本复制/右键菜单（放行手账长图与路书地图长按直接保存到手机相册）
  const isSaveableImage = (el) => el && (el.id === 'map-preview-img' || el.id === 'poster-preview-img');
  document.addEventListener('contextmenu', (e) => {
    if (isSaveableImage(e.target)) return;
    e.preventDefault();
  });
  document.addEventListener('selectstart', (e) => {
    if (isSaveableImage(e.target)) return;
    e.preventDefault();
  });
  document.addEventListener('dragstart', (e) => {
    if (isSaveableImage(e.target)) return;
    e.preventDefault();
  });

  // PWA Service Worker 注册 + iOS/Android 添加到桌面轻引导
  if ('serviceWorker' in navigator && window.isSecureContext) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js?v=20261226b').catch(() => {});
    });
  }

  function initPWAInstallBanner() {
    const banner = document.getElementById('pwa-install-banner');
    if (!banner) return;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    if (isStandalone) return;
    try {
      if (localStorage.getItem('gt_pwa_dismissed') === '1') return;
    } catch (_) {}

    const ua = navigator.userAgent || '';
    const isIOS = /iP(hone|ad|od)/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    let deferredPrompt = null;

    const dismiss = () => {
      banner.style.display = 'none';
      try { localStorage.setItem('gt_pwa_dismissed', '1'); } catch (_) {}
    };

    if (isIOS) {
      banner.style.display = 'flex';
      banner.innerHTML = `
        <img src="assets/icon-180.png?v=20261226b" alt="漫游" class="pwa-banner-icon" />
        <div class="pwa-banner-body">
          <div class="pwa-banner-title">添加到 iPhone 桌面 · 全屏秒开</div>
          <div class="pwa-banner-sub">点 Safari 底部「分享 ⬆️」→「添加到主屏幕」即可生成专属图标</div>
        </div>
        <button class="pwa-banner-close" aria-label="关闭提示">✕</button>
      `;
      banner.querySelector('.pwa-banner-close').addEventListener('click', dismiss);
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      banner.style.display = 'flex';
      banner.innerHTML = `
        <img src="assets/icon-192.png?v=20261226b" alt="漫游" class="pwa-banner-icon" />
        <div class="pwa-banner-body">
          <div class="pwa-banner-title">安装「漫游」到手机桌面</div>
          <div class="pwa-banner-sub">全屏无地址栏畅玩，支持离线秒开</div>
        </div>
        <button id="btn-pwa-install" class="pwa-banner-btn">📲 安装</button>
        <button class="pwa-banner-close" aria-label="关闭提示">✕</button>
      `;
      banner.querySelector('#btn-pwa-install').addEventListener('click', async () => {
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        await deferredPrompt.userChoice.catch(() => {});
        deferredPrompt = null;
        banner.style.display = 'none';
      });
      banner.querySelector('.pwa-banner-close').addEventListener('click', dismiss);
    });
  }

  // 初始化首页
  applyCarAndPaint(CARS[0].id, CAR_PAINTS[0].id);
  renderDestinations();
  renderRoutePreview();
  renderCharacterPicker();
  renderPaintPicker();
  renderCarList();
  setSetupStep(1);
  initPWAInstallBanner();
})();
