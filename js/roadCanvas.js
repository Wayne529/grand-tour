// ============================================================
// 多地貌公路视差滚动 Canvas 渲染引擎
// 支持土耳其三大真实地貌：卡帕多奇亚(精灵烟囱+热气球)、棉花堡(粉蓝盐湖+钙化梯田)、费特希耶/D400(果冻蓝地中海+滑翔伞)
// ============================================================

window.RoadCanvas = class RoadCanvas {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.running = false;
    this.paused = false;
    this.speed = 1;
    this.progress = 0;
    this.biome = 'cappadocia'; // cappadocia | cappadocia_dawn | pamukkale | fethiye | d400 | antalya_dusk
    this.awd = false;
    this.car = null;
    this.characterId = 'capybara';
    this.hasRoofLoad = false;

    this.offset = 0;
    this.time = 0;
    this.balloons = [
      { x: 0.18, y: 0.28, r: 13, c1: '#E05A47', c2: '#F6C85F', phase: 0.2 },
      { x: 0.37, y: 0.20, r: 10, c1: '#3D85C6', c2: '#FFF8E7', phase: 1.4 },
      { x: 0.56, y: 0.30, r: 15, c1: '#F2994A', c2: '#E74C3C', phase: 2.3 },
      { x: 0.72, y: 0.22, r: 9, c1: '#48C9B0', c2: '#FFF8E7', phase: 3.1 },
      { x: 0.88, y: 0.32, r: 11, c1: '#9B59B6', c2: '#F8C471', phase: 4.5 },
    ];
    this.gliders = [
      { x: 0.25, y: 0.24, c: '#E05A47', phase: 0.5 },
      { x: 0.62, y: 0.18, c: '#F6C85F', phase: 2.1 },
      { x: 0.82, y: 0.29, c: '#FFFDF8', phase: 3.8 },
    ];

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = rect.width || 390;
    this.h = rect.height || 220;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  configure({ car, characterId, hasRoofLoad, progress, biome, awd, speed }) {
    if (car !== undefined) this.car = car;
    if (characterId !== undefined) this.characterId = characterId;
    if (hasRoofLoad !== undefined) this.hasRoofLoad = hasRoofLoad;
    if (progress !== undefined) this.progress = progress;
    if (biome !== undefined) this.biome = biome;
    if (awd !== undefined) this.awd = awd;
    if (speed !== undefined) this.speed = speed;
  }

  start() {
    if (this.running) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      this.update();
      this.draw();
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
  }

  update() {
    this.time += 0.016;
    const moveSpeed = this.paused ? 0.14 : this.speed * (this.awd ? 1.25 : 1);
    this.offset += moveSpeed * 2.1;
  }

  draw() {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;
    const b = this.biome;

    // 1. 按土耳其 / 日本地貌切换天空与主色调
    let skyTop = '#89C4E1', skyBot = '#FDEBD0', sunColor = '#FFF3B0', isDusk = false;
    if (b === 'cappadocia') {
      skyTop = '#99C2DC'; skyBot = '#FAD7A0'; sunColor = '#FFE599';
    } else if (b === 'cappadocia_dawn') {
      skyTop = '#7B6D8D'; skyBot = '#F8B195'; sunColor = '#FFD166';
    } else if (b === 'pamukkale') {
      skyTop = '#8ECAE6'; skyBot = '#FBE8EB'; sunColor = '#FFFDF5';
    } else if (b === 'fethiye' || b === 'd400') {
      skyTop = '#56B4E9'; skyBot = '#D6F4F0'; sunColor = '#FFF5B8';
    } else if (b === 'jp_shonan') {
      skyTop = '#58A8E5'; skyBot = '#FFEBF0'; sunColor = '#FFF9C4';
    } else if (b === 'jp_fuji') {
      skyTop = '#6FA7D8'; skyBot = '#FADCE2'; sunColor = '#FFF7D6';
    } else if (b === 'jp_kyoto') {
      skyTop = '#64547D'; skyBot = '#F5B587'; sunColor = '#FFE082'; isDusk = true;
    } else if (b === 'yn_erhai') {
      skyTop = '#3B8FD2'; skyBot = '#DDF2FA'; sunColor = '#FFF8D2';
    } else if (b === 'yn_snow') {
      skyTop = '#255EA6'; skyBot = '#F2D8C4'; sunColor = '#FFE082';
    } else if (b === 'is_glacier') {
      skyTop = '#2E5B7D'; skyBot = '#C9E7F2'; sunColor = '#FFF8DC';
    } else if (b === 'is_aurora') {
      skyTop = '#061121'; skyBot = '#193C52'; sunColor = '#D9F4FF'; isDusk = true;
    } else if (b === 'hk_snow') {
      skyTop = '#5697CC'; skyBot = '#EAF6FF'; sunColor = '#FFF9D6';
    } else if (b === 'hk_night') {
      skyTop = '#07142A'; skyBot = '#214066'; sunColor = '#FFE699'; isDusk = true;
    } else if (b === 'ph_island') {
      skyTop = '#2596D4'; skyBot = '#CCF3FA'; sunColor = '#FFF3A8';
    } else if (b === 'ph_sunset') {
      skyTop = '#3D3A6D'; skyBot = '#F7A156'; sunColor = '#FFF1A8'; isDusk = true;
    } else if (b === 'antalya_dusk') {
      skyTop = '#3B4D71'; skyBot = '#F1948A'; sunColor = '#FFD166'; isDusk = true;
    }

    const grad = ctx.createLinearGradient(0, 0, 0, h * 0.7);
    grad.addColorStop(0, skyTop);
    grad.addColorStop(1, skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 太阳 / 朝霞
    const sunX = w * 0.78;
    const sunY = b === 'cappadocia_dawn' ? h * 0.42 : isDusk ? h * 0.46 : h * 0.22;
    ctx.save();
    ctx.fillStyle = sunColor;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.22;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 漂浮云朵
    ctx.fillStyle = isDusk ? 'rgba(255,215,205,0.34)' : 'rgba(255,253,248,0.68)';
    for (let i = 0; i < 4; i++) {
      const cx = ((w + 140) - ((this.offset * 0.16 + i * 130) % (w + 140))) - 50;
      const cy = 24 + (i % 2) * 20;
      this.drawCloud(ctx, cx, cy, 22 + (i % 3) * 5);
    }

    const horizonY = h * 0.54;
    const roadTop = h * 0.72;
    const roadHeight = Math.max(76, h * 0.16);

    // 2. 地貌特色中景层
    if (b === 'cappadocia' || b === 'cappadocia_dawn') {
      // 满天彩色热气球
      this.balloons.forEach((bl) => {
        const bx = ((bl.x * w - this.offset * 0.08) % (w + 60) + (w + 60)) % (w + 60) - 30;
        const by = bl.y * h + Math.sin(this.time * 1.4 + bl.phase) * 5;
        this.drawBalloon(ctx, bx, by, bl.r, bl.c1, bl.c2);
      });

      // 红岩平顶峡谷远山
      ctx.fillStyle = b === 'cappadocia_dawn' ? '#C07A5B' : '#D49A73';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 26);
      for (let x = 0; x <= w + 24; x += 24) {
        const ridge = Math.sin((x + this.offset * 0.25) * 0.015) * 14 + Math.cos((x + this.offset * 0.25) * 0.04) * 6;
        ctx.lineTo(x, horizonY - 10 - ridge);
      }
      ctx.lineTo(w, horizonY + 26);
      ctx.closePath();
      ctx.fill();

      // 精灵烟囱（Fairy Chimneys）
      ctx.fillStyle = '#E5B48C';
      ctx.fillRect(0, horizonY + 6, w, roadTop - horizonY);
      for (let i = 0; i < 7; i++) {
        const fx = ((w + 100) - ((this.offset * 0.72 + i * 82) % (w + 100))) - 30;
        this.drawFairyChimney(ctx, fx, roadTop - 6, 18 + (i % 3) * 7);
      }
    } else if (b === 'pamukkale') {
      // 棉花堡雪白钙化梯田 + 粉蓝盐湖反光
      ctx.fillStyle = '#C9DCE8';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= w + 20; x += 20) {
        const m = Math.sin((x + this.offset * 0.22) * 0.012) * 16;
        ctx.lineTo(x, horizonY - 18 - m);
      }
      ctx.lineTo(w, horizonY);
      ctx.closePath();
      ctx.fill();

      // 雪白梯田温泉池
      ctx.fillStyle = '#F7FBFC';
      ctx.fillRect(0, horizonY - 4, w, roadTop - horizonY + 6);
      for (let i = 0; i < 8; i++) {
        const tx = ((w + 120) - ((this.offset * 0.55 + i * 74) % (w + 120))) - 40;
        const ty = horizonY + 6 + (i % 3) * 8;
        ctx.fillStyle = '#85D1E8';
        ctx.beginPath();
        ctx.ellipse(tx, ty, 24, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    } else if (b === 'jp_shonan' || b === 'jp_fuji' || b === 'jp_kyoto') {
      // 日本专属三大地貌：湘南樱花海 / 河口湖富士山 / 京都红叶鸟居
      if (b === 'jp_fuji' || b === 'jp_shonan') {
        // 远景富士山雪顶
        const fx = b === 'jp_fuji' ? w * 0.56 : w * 0.72;
        const fScale = b === 'jp_fuji' ? 1.18 : 0.72;
        ctx.save();
        ctx.translate(fx, horizonY + 4);
        ctx.scale(fScale, fScale);
        ctx.fillStyle = '#536D91';
        ctx.beginPath();
        ctx.moveTo(-125, 0); ctx.quadraticCurveTo(-50, -18, -22, -88);
        ctx.lineTo(22, -88); ctx.quadraticCurveTo(50, -18, 125, 0);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFFDF8';
        ctx.beginPath();
        ctx.moveTo(-22, -88); ctx.lineTo(22, -88);
        ctx.lineTo(44, -48); ctx.lineTo(20, -58); ctx.lineTo(0, -46); ctx.lineTo(-20, -58); ctx.lineTo(-44, -48);
        ctx.closePath(); ctx.fill();
        ctx.restore();

        // 河口湖或湘南太平洋
        const seaG = ctx.createLinearGradient(0, horizonY, 0, roadTop);
        seaG.addColorStop(0, b === 'jp_fuji' ? '#7AAED6' : '#2686C2');
        seaG.addColorStop(1, b === 'jp_fuji' ? '#C7DCEB' : '#4EC5D4');
        ctx.fillStyle = seaG;
        ctx.fillRect(0, horizonY, w, roadTop - horizonY);
      } else {
        // 京都远山与町屋夕阳
        ctx.fillStyle = '#6E4C5E';
        ctx.beginPath();
        ctx.moveTo(0, horizonY + 10);
        for (let x = 0; x <= w + 24; x += 24) {
          ctx.lineTo(x, horizonY - 14 - Math.sin((x + this.offset * 0.2) * 0.015) * 14);
        }
        ctx.lineTo(w, horizonY + 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#B87C64';
        ctx.fillRect(0, horizonY + 6, w, roadTop - horizonY);
      }

      // 沿途朱红鸟居剪影
      for (let i = 0; i < 4; i++) {
        const gx = ((w + 160) - ((this.offset * 0.82 + i * 165) % (w + 160))) - 40;
        const gy = roadTop - 6;
        ctx.fillStyle = '#D94832';
        ctx.fillRect(gx - 15, gy - 26, 30, 3.5);
        ctx.fillRect(gx - 12, gy - 20, 24, 2.5);
        ctx.fillRect(gx - 10, gy - 24, 3.5, 24);
        ctx.fillRect(gx + 6.5, gy - 24, 3.5, 24);
      }

      // 飘落樱花花瓣（湘南/富士）或红叶（京都）
      ctx.fillStyle = b === 'jp_kyoto' ? '#D94832' : '#FFB7C5';
      for (let i = 0; i < 16; i++) {
        const px = ((w + 60) - ((this.offset * 0.7 + i * 57) % (w + 60))) - 20;
        const py = ((this.time * 28 + i * 43) % (roadTop + 10));
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(this.time * 2 + i);
        ctx.beginPath();
        ctx.ellipse(0, 0, 4.5, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else if (b === 'yn_erhai' || b === 'yn_snow') {
      // 云南专属两大地貌：大理苍山洱海 + 香格里拉/梅里雪山经幡
      if (b === 'yn_erhai') {
        ctx.fillStyle = '#5A7EA0';
        ctx.beginPath();
        ctx.moveTo(0, horizonY + 8);
        for (let x = 0; x <= w + 32; x += 32) {
          const ridge = Math.abs(Math.sin((x + this.offset * 0.14) * 0.011)) * 38 + 14;
          ctx.lineTo(x, horizonY - ridge);
        }
        ctx.lineTo(w, horizonY + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 253, 248, 0.72)';
        for (let i = 0; i < 4; i++) {
          const cx = ((w + 180) - ((this.offset * 0.18 + i * 170) % (w + 180))) - 70;
          ctx.beginPath();
          ctx.ellipse(cx, horizonY - 14, 58, 6, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        const lakeG = ctx.createLinearGradient(0, horizonY, 0, roadTop);
        lakeG.addColorStop(0, '#4AAFD6');
        lakeG.addColorStop(1, '#267CA3');
        ctx.fillStyle = lakeG;
        ctx.fillRect(0, horizonY, w, roadTop - horizonY);
        ctx.strokeStyle = '#FFFDF8';
        ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const gx = ((w + 100) - ((this.offset * 0.52 + i * 130) % (w + 100))) - 30;
          const gy = horizonY - 26 - (i % 2) * 18 + Math.sin(this.time * 4 + i) * 5;
          ctx.beginPath();
          ctx.moveTo(gx - 8, gy);
          ctx.quadraticCurveTo(gx - 4, gy - 5, gx, gy);
          ctx.quadraticCurveTo(gx + 4, gy - 5, gx + 8, gy);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = '#4B6482';
        ctx.beginPath();
        ctx.moveTo(0, horizonY + 12);
        for (let x = 0; x <= w + 44; x += 44) {
          const peak = Math.abs(Math.sin((x + this.offset * 0.12) * 0.013)) * 58 + 18;
          ctx.lineTo(x, horizonY - peak);
        }
        ctx.lineTo(w, horizonY + 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 224, 150, 0.85)';
        for (let i = 0; i < 4; i++) {
          const px = ((w + 160) - ((this.offset * 0.12 + i * 165) % (w + 160))) - 60;
          ctx.beginPath();
          ctx.moveTo(px, horizonY - 68);
          ctx.lineTo(px + 22, horizonY - 38);
          ctx.lineTo(px - 22, horizonY - 38);
          ctx.closePath();
          ctx.fill();
        }
        ctx.fillStyle = '#7C9B5A';
        ctx.fillRect(0, horizonY + 2, w, roadTop - horizonY);
        const flagCols = ['#2E86C1', '#FFFDF8', '#D94832', '#3C9A63', '#F4C44E'];
        for (let i = 0; i < 5; i++) {
          const fx = ((w + 120) - ((this.offset * 0.9 + i * 115) % (w + 120))) - 40;
          ctx.fillStyle = '#3B3530';
          ctx.fillRect(fx, roadTop - 42, 2.5, 40);
          ctx.fillStyle = flagCols[i % flagCols.length];
          ctx.fillRect(fx + 2.5, roadTop - 40, 14, 10);
        }
      }
    } else if (b === 'is_glacier' || b === 'is_aurora') {
      // 冰岛专属两大地貌：瓦特纳冰川黑沙苔原 / 斯奈山极光夜空一号公路
      if (b === 'is_aurora') {
        // 舞动翡翠绿与紫罗兰极光带
        ctx.save();
        const ag = ctx.createLinearGradient(0, h * 0.06, w, h * 0.36);
        ag.addColorStop(0, 'rgba(56, 249, 215, 0)');
        ag.addColorStop(0.35, 'rgba(67, 233, 123, 0.65)');
        ag.addColorStop(0.7, 'rgba(155, 107, 255, 0.45)');
        ag.addColorStop(1, 'rgba(56, 249, 215, 0)');
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.24);
        for (let x = 0; x <= w + 24; x += 24) {
          const wy = h * 0.20 + Math.sin(x * 0.014 + this.time * 1.4) * 16;
          ctx.lineTo(x, wy);
        }
        ctx.lineTo(w, h * 0.42);
        ctx.lineTo(0, h * 0.42);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      // 火山冰川雪峰
      ctx.fillStyle = b === 'is_aurora' ? '#1B3144' : '#3C586E';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 12);
      for (let x = 0; x <= w + 36; x += 36) {
        const peak = Math.abs(Math.sin((x + this.offset * 0.14) * 0.015)) * 46 + 16;
        ctx.lineTo(x, horizonY - peak);
      }
      ctx.lineTo(w, horizonY + 12);
      ctx.closePath();
      ctx.fill();
      // 冰川蓝白雪冠
      ctx.fillStyle = b === 'is_aurora' ? 'rgba(182, 238, 255, 0.45)' : 'rgba(235, 249, 255, 0.88)';
      for (let i = 0; i < 4; i++) {
        const px = ((w + 150) - ((this.offset * 0.14 + i * 160) % (w + 150))) - 50;
        ctx.beginPath();
        ctx.moveTo(px, horizonY - 56);
        ctx.lineTo(px + 20, horizonY - 30);
        ctx.lineTo(px - 20, horizonY - 30);
        ctx.closePath();
        ctx.fill();
      }
      // 火山苔原与黑沙地貌
      ctx.fillStyle = b === 'is_aurora' ? '#132431' : '#3A4A42';
      ctx.fillRect(0, horizonY + 2, w, roadTop - horizonY);
      // 冰岛经典黄色反光路桩
      for (let i = 0; i < 6; i++) {
        const px = ((w + 110) - ((this.offset * 0.92 + i * 95) % (w + 110))) - 30;
        ctx.fillStyle = '#F6C85F';
        ctx.fillRect(px, roadTop - 18, 3, 16);
      }
    } else if (b === 'hk_snow' || b === 'hk_night') {
      // 北海道专属两大地貌：羊蹄山粉雪雪国公路 / 函馆百万夜景港湾雪夜
      if (b === 'hk_night') {
        // 远方函馆湾暖金灯海剪影
        ctx.fillStyle = '#122238';
        ctx.fillRect(0, horizonY - 8, w, roadTop - horizonY + 12);
        for (let i = 0; i < 24; i++) {
          const lx = ((w + 80) - ((this.offset * 0.3 + i * 42) % (w + 80))) - 20;
          const ly = horizonY + 4 + (i % 4) * 7;
          ctx.fillStyle = i % 3 === 0 ? '#FFE699' : '#FFB347';
          ctx.globalAlpha = 0.72 + Math.sin(this.time * 4 + i) * 0.25;
          ctx.beginPath(); ctx.arc(lx, ly, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.globalAlpha = 1;
      } else {
        // 羊蹄山纯白圆锥雪峰 + 雪国松林
        ctx.fillStyle = '#F4FAFF';
        ctx.beginPath();
        ctx.moveTo(w * 0.22, horizonY + 6);
        ctx.lineTo(w * 0.56, horizonY - 68);
        ctx.lineTo(w * 0.62, horizonY - 68);
        ctx.lineTo(w * 0.94, horizonY + 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#E6F3FB';
        ctx.fillRect(0, horizonY, w, roadTop - horizonY);
        for (let i = 0; i < 6; i++) {
          const tx = ((w + 120) - ((this.offset * 0.75 + i * 115) % (w + 120))) - 40;
          ctx.fillStyle = '#2B4E42';
          ctx.beginPath(); ctx.moveTo(tx, roadTop - 36); ctx.lineTo(tx - 14, roadTop - 4); ctx.lineTo(tx + 14, roadTop - 4); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.moveTo(tx, roadTop - 36); ctx.lineTo(tx - 7, roadTop - 20); ctx.lineTo(tx + 7, roadTop - 20); ctx.closePath(); ctx.fill();
        }
      }
      // 北海道红白箭头雪地防迷路路标 + 漫天飘雪
      for (let i = 0; i < 4; i++) {
        const sx = ((w + 150) - ((this.offset * 0.96 + i * 155) % (w + 150))) - 30;
        ctx.fillStyle = '#D94832';
        ctx.fillRect(sx, roadTop - 26, 3, 24);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(sx - 4, roadTop - 26, 11, 5);
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      for (let i = 0; i < 20; i++) {
        const fx = ((w + 60) - ((this.offset * 0.65 + i * 47) % (w + 60))) - 10;
        const fy = (this.time * 34 + i * 37) % (roadTop + 16);
        ctx.beginPath(); ctx.arc(fx, fy, 2 + (i % 2), 0, Math.PI * 2); ctx.fill();
      }
    } else if (b === 'ph_island' || b === 'ph_sunset') {
      // 菲律宾热带玻璃海椰林海岸 / 长滩岛橘子海落日风帆公路
      const seaG = ctx.createLinearGradient(0, horizonY, 0, roadTop);
      if (b === 'ph_sunset') {
        seaG.addColorStop(0, '#E87E4E');
        seaG.addColorStop(1, '#5D3C5C');
      } else {
        seaG.addColorStop(0, '#1CC2D6');
        seaG.addColorStop(1, '#4CE4DC');
      }
      ctx.fillStyle = seaG;
      ctx.fillRect(0, horizonY, w, roadTop - horizonY);

      // 远处落日风帆或螃蟹船剪影
      for (let i = 0; i < 3; i++) {
        const sx = ((w + 180) - ((this.offset * 0.24 + i * 195) % (w + 180))) - 40;
        const sy = horizonY + 12 + (i % 2) * 8;
        ctx.fillStyle = b === 'ph_sunset' ? '#231D3A' : '#FFFDF8';
        ctx.beginPath(); ctx.moveTo(sx, sy - 24); ctx.lineTo(sx + 14, sy); ctx.lineTo(sx, sy); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#5C3D2E';
        ctx.fillRect(sx - 12, sy, 26, 4);
      }

      // 沿途摇曳热带椰子树
      for (let i = 0; i < 5; i++) {
        const px = ((w + 140) - ((this.offset * 0.86 + i * 135) % (w + 140))) - 30;
        ctx.strokeStyle = '#5C3D2E'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(px, roadTop - 2); ctx.quadraticCurveTo(px + 6, roadTop - 24, px + 10, roadTop - 44); ctx.stroke();
        ctx.strokeStyle = b === 'ph_sunset' ? '#253831' : '#2D7A4F'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(px + 10, roadTop - 44); ctx.quadraticCurveTo(px - 6, roadTop - 50, px - 14, roadTop - 40);
        ctx.moveTo(px + 10, roadTop - 44); ctx.quadraticCurveTo(px + 26, roadTop - 50, px + 34, roadTop - 38);
        ctx.stroke();
      }
      for (let i = 0; i < 5; i++) {
        const tx = ((w + 120) - ((this.offset * 0.85 + i * 125) % (w + 120))) - 40;
        this.drawPine(ctx, tx, roadTop - 4, 15 + (i % 3) * 4, false);
      }
    } else {
      // 费特希耶 / D400 / 安塔利亚：土耳其果冻蓝地中海 + 空中滑翔伞！
      if (b === 'fethiye' || b === 'd400') {
        this.gliders.forEach((g) => {
          const gx = ((g.x * w - this.offset * 0.14) % (w + 70) + (w + 70)) % (w + 70) - 35;
          const gy = g.y * h + Math.sin(this.time * 1.8 + g.phase) * 4;
          this.drawParaglider(ctx, gx, gy, g.c);
        });
      }

      // 地中海白岩山脉
      ctx.fillStyle = isDusk ? '#555E7B' : '#7CA3A8';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      for (let x = 0; x <= w + 20; x += 20) {
        const m = Math.sin((x + this.offset * 0.24) * 0.013) * 18 + Math.cos((x + this.offset * 0.24) * 0.03) * 8;
        ctx.lineTo(x, horizonY - 18 - m);
      }
      ctx.lineTo(w, horizonY);
      ctx.closePath();
      ctx.fill();

      // 果冻蓝地中海
      const seaGrad = ctx.createLinearGradient(0, horizonY, 0, roadTop);
      if (isDusk) {
        seaGrad.addColorStop(0, '#3C5A78');
        seaGrad.addColorStop(1, '#2D7B8E');
      } else {
        seaGrad.addColorStop(0, '#1F8AC0');
        seaGrad.addColorStop(1, '#3CC4B5');
      }
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, horizonY, w, roadTop - horizonY);

      // 海面波光
      ctx.strokeStyle = 'rgba(255, 253, 248, 0.45)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 9; i++) {
        const wx = ((w + 80) - ((this.offset * 0.5 + i * 66) % (w + 80))) - 30;
        const wy = horizonY + 7 + (i % 3) * 8;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 22, wy);
        ctx.stroke();
      }

      // 沿海地中海松柏与悬崖护栏
      ctx.fillStyle = isDusk ? '#3D5248' : '#6A9A78';
      ctx.fillRect(0, roadTop - 8, w, 10);
      for (let i = 0; i < 6; i++) {
        const tx = ((w + 100) - ((this.offset * 0.9 + i * 95) % (w + 100))) - 40;
        this.drawPine(ctx, tx, roadTop - 5, 14 + (i % 3) * 4, isDusk);
      }
    }

    // 路边白护栏
    ctx.strokeStyle = '#F2ECE1';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, roadTop - 3);
    ctx.lineTo(w, roadTop - 3);
    ctx.stroke();

    // 3. 公路路面与下方前景海滨草坡（全屏铺满底部）
    ctx.fillStyle = b === 'cappadocia' ? '#6D655E' : '#555A60';
    ctx.fillRect(0, roadTop, w, roadHeight);
    ctx.fillStyle = '#F6C85F';
    ctx.fillRect(0, roadTop + 4, w, 2.5);

    // 底部前景草地/红岩路肩，让底部悬浮 Dock 漂浮在温暖景观上
    ctx.fillStyle = b.startsWith('cappadocia') ? '#9E6146' : b === 'pamukkale' ? '#DCE8ED' : '#4E7D60';
    ctx.fillRect(0, roadTop + roadHeight, w, Math.max(0, h - (roadTop + roadHeight)));

    ctx.fillStyle = 'rgba(255, 248, 231, 0.82)';
    const dashY = roadTop + roadHeight * 0.48;
    for (let i = 0; i < 14; i++) {
      const dx = ((w + 90) - ((this.offset * 2.1 + i * 76) % (w + 90))) - 35;
      ctx.fillRect(dx, dashY, 32, 3.5);
    }

    // 4. 绘制四驱旅行车（宽屏放在左下方黄金位置，和右侧毛玻璃事件卡形成电影构图！）
    const carX = w >= 820 ? w * 0.25 : w * 0.34;
    this.drawWagon(ctx, carX, roadTop + roadHeight * 0.42, isDusk || b === 'cappadocia_dawn');
  }

  drawBalloon(ctx, x, y, r, c1, c2) {
    ctx.save();
    ctx.fillStyle = c1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c2;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.42, r, 0, 0, Math.PI * 2);
    ctx.fill();
    // 吊篮
    ctx.strokeStyle = '#5C4B3B';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - 3, y + r - 1);
    ctx.lineTo(x - 2, y + r + 5);
    ctx.moveTo(x + 3, y + r - 1);
    ctx.lineTo(x + 2, y + r + 5);
    ctx.stroke();
    ctx.fillStyle = '#7D5A3C';
    ctx.fillRect(x - 3, y + r + 5, 6, 4);
    ctx.restore();
  }

  drawFairyChimney(ctx, x, y, hSize) {
    ctx.fillStyle = '#D5A27C';
    ctx.beginPath();
    ctx.moveTo(x - hSize * 0.42, y);
    ctx.lineTo(x - hSize * 0.18, y - hSize);
    ctx.lineTo(x + hSize * 0.18, y - hSize);
    ctx.lineTo(x + hSize * 0.42, y);
    ctx.closePath();
    ctx.fill();
    // 顶部岩帽
    ctx.fillStyle = '#A66E4E';
    ctx.beginPath();
    ctx.ellipse(x, y - hSize, hSize * 0.28, hSize * 0.15, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawParaglider(ctx, x, y, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 11, Math.PI, 0, false);
    ctx.quadraticCurveTo(x, y - 4, x - 11, y);
    ctx.fill();
    ctx.strokeStyle = 'rgba(45,42,38,0.45)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(x - 8, y);
    ctx.lineTo(x, y + 10);
    ctx.moveTo(x + 8, y);
    ctx.lineTo(x, y + 10);
    ctx.stroke();
    ctx.fillStyle = '#2D3136';
    ctx.beginPath();
    ctx.arc(x, y + 11, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawCloud(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
    ctx.arc(x + r * 0.55, y - r * 0.15, r * 0.72, 0, Math.PI * 2);
    ctx.arc(x + r * 1.2, y, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  drawPine(ctx, x, y, size, isNight) {
    ctx.fillStyle = isNight ? '#243B32' : '#3C6E58';
    ctx.beginPath();
    ctx.moveTo(x, y - size * 1.5);
    ctx.lineTo(x - size * 0.52, y);
    ctx.lineTo(x + size * 0.52, y);
    ctx.closePath();
    ctx.fill();
  }

  drawWagon(ctx, cx, cy, lightsOn) {
    const car = this.car || window.GAME_DATA.CARS[0];
    const bounce = Math.sin(this.time * (this.awd ? 16 : 11)) * (this.paused ? 0.3 : 1.3);
    const wheelAngle = this.offset * 0.14;
    const isWilderness = car.id === 'wilderness';
    const isLuxury = car.id === 'shootingbrake';

    ctx.save();
    ctx.translate(cx, cy);
    const carScale = Math.max(1.05, Math.min(1.85, Math.min(this.w, this.h) / 360));
    ctx.scale(carScale, carScale);

    ctx.fillStyle = 'rgba(24, 24, 24, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 22, 54, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (this.awd && !this.paused) {
      ctx.fillStyle = 'rgba(246, 200, 95, 0.35)';
      for (let i = 0; i < 3; i++) {
        const px = -56 - ((this.offset * 1.8 + i * 16) % 36);
        const py = 17 + Math.sin(this.time * 10 + i) * 2.5;
        ctx.beginPath();
        ctx.arc(px, py, 3.2 - i * 0.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (lightsOn) {
      const beam = ctx.createLinearGradient(58, 0, 175, 16);
      beam.addColorStop(0, 'rgba(255, 245, 200, 0.45)');
      beam.addColorStop(1, 'rgba(255, 245, 200, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(58, 1 + bounce);
      ctx.lineTo(175, -10);
      ctx.lineTo(175, 24);
      ctx.closePath();
      ctx.fill();
    }

    ctx.translate(0, bounce + (isWilderness ? -2.5 : 0));

    if (car.roofType === 'box') {
      ctx.fillStyle = '#262B2E';
      ctx.strokeStyle = '#181C1E';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-34, -22);
      ctx.quadraticCurveTo(0, -33, 28, -23);
      ctx.lineTo(24, -18);
      ctx.lineTo(-32, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (car.roofType === 'aero') {
      ctx.strokeStyle = '#262B2E';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-28, -20);
      ctx.lineTo(22, -20);
      ctx.stroke();
      if (this.hasRoofLoad) {
        ctx.strokeStyle = '#E05A47';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-18, -23);
        ctx.lineTo(16, -23);
        ctx.stroke();
      }
    } else if (car.roofType === 'basket') {
      ctx.strokeStyle = '#262B2E';
      ctx.lineWidth = 2;
      ctx.strokeRect(-30, -26, 48, 8);
      ctx.fillStyle = '#6F8C72';
      ctx.fillRect(-26, -30, 24, 8);
      ctx.fillStyle = '#E05A47';
      ctx.fillRect(2, -31, 12, 9);
    }

    ctx.fillStyle = car.color;
    ctx.strokeStyle = car.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (isLuxury) {
      ctx.moveTo(-54, 12);
      ctx.lineTo(-52, -2);
      ctx.quadraticCurveTo(-44, -17, -20, -18);
      ctx.lineTo(18, -18);
      ctx.quadraticCurveTo(32, -17, 42, -5);
      ctx.lineTo(58, -1);
      ctx.quadraticCurveTo(63, 2, 62, 13);
      ctx.lineTo(56, 17);
      ctx.lineTo(-54, 17);
    } else {
      ctx.moveTo(-56, 12);
      ctx.lineTo(-52, -8);
      ctx.quadraticCurveTo(-48, -18, -32, -18);
      ctx.lineTo(20, -18);
      ctx.quadraticCurveTo(31, -17, 40, -5);
      ctx.lineTo(58, -2);
      ctx.quadraticCurveTo(63, 1, 62, 13);
      ctx.lineTo(56, 17);
      ctx.lineTo(-56, 17);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#DCEEF2';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-44, -5);
    ctx.lineTo(-40, -14);
    ctx.lineTo(17, -14);
    ctx.lineTo(34, -5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = car.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -14);
    ctx.lineTo(-20, -5);
    ctx.moveTo(6, -14);
    ctx.lineTo(5, -5);
    ctx.stroke();

    if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
      window.GAME_DATA.drawCharacterCanvas(ctx, this.characterId || 'capybara', 16, -8.5, 0.44, { mode: 'head' });
    } else {
      ctx.fillStyle = '#B57C4C';
      ctx.beginPath();
      ctx.ellipse(16, -8, 6.5, 5.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#F2994A';
    ctx.beginPath();
    ctx.arc(-8, -8, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(53, 1, 8, 4.5);
    ctx.fillStyle = '#F6C85F';
    ctx.fillRect(54, 2.6, 6, 1.5);

    ctx.fillStyle = '#E05A47';
    ctx.fillRect(-55, -2, 5, 8);

    ctx.fillStyle = car.accent;
    ctx.fillRect(-54, 14, 110, 3.5);

    this.drawWheel(ctx, -32, 17, wheelAngle);
    this.drawWheel(ctx, 35, 17, wheelAngle);

    ctx.restore();
  }

  drawWheel(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = '#25292C';
    ctx.beginPath();
    ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#D5DCE0';
    ctx.beginPath();
    ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5B636A';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos((i * Math.PI) / 2) * 5.5, Math.sin((i * Math.PI) / 2) * 5.5);
      ctx.stroke();
    }
    ctx.restore();
  }
};
