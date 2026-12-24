// 布衣三国 · 战场小人
// 没有美术小人图时，用代码画 Q 版二头身小人（朝右）；外形参数沿用 data.js 里的 look。
// 画布坐标：宽 64、高 80，脚底在 y = 78；游戏里会缩放、翻转并加上走路动画。
window.Sprites = (() => {
  const INK = '#1a140e';
  const BOX_W = 64, BOX_H = 80;

  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16);
    const ch = s => { const c = (n >> s) & 255; return Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f); };
    return '#' + [16, 8, 0].map(s => ch(s).toString(16).padStart(2, '0')).join('');
  }
  function shape(g, fillColor, build, lw = 1.8) {
    g.beginPath(); build(g);
    if (fillColor) { g.fillStyle = fillColor; g.fill(); }
    g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  }
  const rr = (g, x, y, w, h, r) => { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const line = (g, x1, y1, x2, y2, color, w) => {
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = INK; g.lineWidth = w + 2.4; g.stroke();
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = color; g.lineWidth = w; g.stroke();
  };

  // ---------- 兵器（拿在朝前的手里） ----------
  const STEEL = '#dfe3e6', WOOD = '#6b4423';
  function weapon(g, L) {
    const hx = 46, hy = 50; // 手的位置
    switch (L.weapon) {
      case 'spear': case 'snake': case 'ji': case 'guandao': {
        line(g, 38, 74, 56, 6, L.weapon === 'snake' ? '#2b2622' : WOOD, 3);
        g.save(); g.translate(56, 6); g.rotate(Math.atan2(-68, 18));
        if (L.weapon === 'guandao') {
          shape(g, STEEL, s => { s.moveTo(-4, -3); s.lineTo(10, -6); s.quadraticCurveTo(22, -2, 18, 12); s.quadraticCurveTo(12, 3, -4, 3); s.closePath(); });
          shape(g, '#2f6b4a', s => { s.moveTo(-6, -3); s.lineTo(-14, 0); s.lineTo(-6, 3); s.closePath(); }, 1.2);
        } else {
          shape(g, STEEL, s => { s.moveTo(0, -3.5); s.lineTo(L.weapon === 'snake' ? 16 : 13, 0); s.lineTo(0, 3.5); s.closePath(); });
          if (L.weapon === 'ji') {
            shape(g, STEEL, s => { s.moveTo(2, -3); s.quadraticCurveTo(6, -14, -4, -15); s.quadraticCurveTo(0, -8, -2, -3); s.closePath(); }, 1.4);
            shape(g, STEEL, s => { s.moveTo(2, 3); s.quadraticCurveTo(6, 14, -4, 15); s.quadraticCurveTo(0, 8, -2, 3); s.closePath(); }, 1.4);
          }
          shape(g, L.plume || '#b5372a', s => { s.moveTo(-2, -4); s.lineTo(-10, -5); s.lineTo(-7, 0); s.lineTo(-10, 5); s.lineTo(-2, 4); s.closePath(); }, 1.2);
        }
        g.restore();
        break;
      }
      case 'dao': case 'sword':
        line(g, hx, hy, 60, 22, L.weapon === 'dao' ? STEEL : '#e8eef2', L.weapon === 'dao' ? 6 : 3.5);
        line(g, hx - 2, hy + 3, hx + 1, hy - 1, '#7a5a2a', 3);
        break;
      case 'twinji':
        line(g, 12, 70, 34, 10, '#4a3423', 2.6);
        line(g, hx, hy + 8, 60, 14, '#4a3423', 2.6);
        shape(g, STEEL, s => { s.moveTo(60, 14); s.quadraticCurveTo(66, 6, 58, 4); s.quadraticCurveTo(60, 10, 56, 13); s.closePath(); }, 1.3);
        break;
      case 'bow':
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(52, 18); g.quadraticCurveTo(66, 44, 52, 70); g.strokeStyle = INK; g.lineWidth = 4.4; g.stroke();
        g.strokeStyle = '#7a4e2a'; g.lineWidth = 2.6; g.stroke();
        g.beginPath(); g.moveTo(52, 18); g.lineTo(52, 70); g.strokeStyle = '#e8dcc0'; g.lineWidth = 0.9; g.stroke();
        break;
      case 'hoe':
        line(g, 30, 72, 52, 12, '#8a6038', 3);
        shape(g, '#7f8488', s => { s.moveTo(50, 10); s.lineTo(60, 14); s.lineTo(62, 26); s.lineTo(55, 22); s.closePath(); });
        break;
      case 'fan':
        g.save(); g.translate(hx + 2, hy - 6);
        for (let i = -2; i <= 2; i++) { g.save(); g.rotate(i * 0.32); shape(g, L.fanColor || '#f4f1e8', s => s.ellipse(0, -9, 3.6, 9, 0, 0, Math.PI * 2), 1); g.restore(); }
        g.restore();
        break;
      case 'ribbon': // 貂蝉的彩绸：从手里飘起的两条绸带
        for (const [dy, c] of [[0, L.ribbon || '#ff9ac8'], [6, '#f6e2ea']]) {
          g.lineCap = 'round';
          g.beginPath(); g.moveTo(hx, hy); g.bezierCurveTo(62, 40 + dy, 50, 22 + dy, 62, 10 + dy);
          g.strokeStyle = INK; g.lineWidth = 4.4; g.stroke(); g.strokeStyle = c; g.lineWidth = 2.6; g.stroke();
        }
        break;
      case 'flute': // 甄姬的玉笛：横在手边
        line(g, hx - 6, hy - 6, hx + 14, hy - 14, '#bfe6ff', 2.6);
        g.fillStyle = INK;
        for (const t of [0.35, 0.55, 0.75]) { g.beginPath(); g.arc(hx - 6 + 20 * t, hy - 6 - 8 * t, 0.7, 0, Math.PI * 2); g.fill(); }
        break;
      case 'scrolls':
        g.save(); g.translate(hx - 2, hy - 4); g.rotate(-0.35);
        for (let i = 0; i < 4; i++) shape(g, i % 2 ? '#d6bd84' : '#ccb072', s => rr(s, -8 + i * 4, -9, 4, 18, 1), 1);
        line(g, -9, -3, 9, -3, '#6b4a2e', 1.4); line(g, -9, 4, 9, 4, '#6b4a2e', 1.4);
        g.restore();
        break;
      case 'hammer': // 虎贲力士的大锤
        line(g, 30, 70, 50, 14, WOOD, 3.4);
        shape(g, '#5a5a5e', s => { g.save(); s.translate(51, 12); s.rotate(0.3); rr(s, -10, -7, 20, 14, 3); g.restore(); });
        g.beginPath(); g.moveTo(44, 8); g.lineTo(56, 12); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.4; g.stroke();
        break;
      case 'crossbow': // 强弩
        line(g, 34, 52, 60, 44, WOOD, 3.2);
        g.lineCap = 'round';
        g.beginPath(); g.moveTo(54, 32); g.quadraticCurveTo(64, 44, 56, 58); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
        g.strokeStyle = '#5a4030'; g.lineWidth = 2.4; g.stroke();
        g.beginPath(); g.moveTo(54, 32); g.lineTo(52, 46); g.lineTo(56, 58); g.strokeStyle = '#e8dcc0'; g.lineWidth = 0.9; g.stroke();
        break;
      case 'axe': // 程远志的开山斧
        line(g, 32, 72, 52, 10, WOOD, 3.2);
        shape(g, STEEL, s => { s.moveTo(50, 8); s.quadraticCurveTo(64, 4, 64, 20); s.quadraticCurveTo(58, 26, 52, 22); s.closePath(); });
        break;
      case 'staff': // 术士的九节杖
        line(g, 40, 74, 52, 8, '#7a5a2a', 2.6);
        shape(g, '#e0c040', s => s.arc(52, 8, 4.5, 0, Math.PI * 2), 1.2);
        for (const y of [16, 22]) shape(g, '#c9a046', s => s.arc(50.6, y, 1.8, 0, Math.PI * 2), 0.8);
        break;
      case 'shield':
        line(g, 34, 74, 50, 10, WOOD, 2.6);
        shape(g, '#6b4a2e', s => s.ellipse(48, 48, 11, 14, 0, 0, Math.PI * 2), 2);
        shape(g, '#c9a046', s => s.arc(48, 48, 3.6, 0, Math.PI * 2), 1.2);
        g.beginPath(); g.ellipse(48, 48, 7.5, 10, 0, 0, Math.PI * 2); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 1; g.stroke();
        break;
    }
    shape(g, L.skin, s => s.arc(hx, hy, 3.6, 0, Math.PI * 2), 1.4); // 手
  }

  // ---------- 头部装饰 ----------
  const HAIR = s => { s.moveTo(16, 24); s.quadraticCurveTo(15, 6, 32, 6); s.quadraticCurveTo(49, 6, 48, 20); s.quadraticCurveTo(40, 13, 30, 14); s.quadraticCurveTo(22, 16, 16, 24); s.closePath(); };
  function headBack(g, L) {
    if (L.head === 'pheasant') { // 雉鸡翎向后上方扬起
      for (const [x2, y2] of [[2, 2], [10, 0]]) {
        g.beginPath(); g.moveTo(30, 8); g.quadraticCurveTo(18, -2, x2, y2 + 10); g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
        g.strokeStyle = '#c9a046'; g.lineWidth = 2.4; g.stroke();
      }
    }
    if (L.head === 'hood') shape(g, L.headColor, s => { s.moveTo(18, 12); s.quadraticCurveTo(6, 18, 8, 32); s.quadraticCurveTo(14, 24, 20, 20); s.closePath(); });
    if (L.head === 'scholar' || L.head === 'lunjin') line(g, 18, 14, 10, 34, L.headColor, 2.4);
    if (L.head === 'band' || L.head === 'hunter') line(g, 17, 18, 8, 26, L.head === 'band' ? L.bandColor || '#a8322a' : L.headColor, 2.2);
    if (L.head === 'bun') shape(g, L.hairColor || '#15110c', s => { s.moveTo(18, 14); s.quadraticCurveTo(6, 30, 12, 50); s.quadraticCurveTo(18, 44, 22, 46); s.quadraticCurveTo(18, 30, 26, 18); s.closePath(); }, 1.2); // 女将：披在背后的长发
  }
  function headgear(g, L) {
    switch (L.head) {
      case 'helmet':
        shape(g, L.headColor, s => { s.moveTo(14, 22); s.quadraticCurveTo(14, 3, 32, 3); s.quadraticCurveTo(50, 3, 50, 22); s.quadraticCurveTo(32, 15, 14, 22); s.closePath(); });
        shape(g, L.trim || '#c9a046', s => { s.moveTo(13, 21); s.quadraticCurveTo(32, 13, 51, 21); s.lineTo(51, 24); s.quadraticCurveTo(32, 16, 13, 24); s.closePath(); }, 1.3);
        g.beginPath(); g.moveTo(22, 8); g.quadraticCurveTo(26, 5, 30, 5); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.6; g.stroke();
        if (L.plume) shape(g, L.plume, s => { s.moveTo(32, 4); s.quadraticCurveTo(22, -4, 14, 4); s.quadraticCurveTo(22, 2, 26, 6); s.closePath(); }, 1.2);
        break;
      case 'cap':
        shape(g, '#15110c', HAIR, 0.01);
        shape(g, L.headColor, s => { s.moveTo(15, 18); s.quadraticCurveTo(32, 0, 49, 18); s.quadraticCurveTo(32, 12, 15, 18); s.closePath(); });
        break;
      case 'hood':
        shape(g, L.headColor, s => { s.moveTo(14, 22); s.quadraticCurveTo(13, 2, 32, 2); s.quadraticCurveTo(51, 2, 50, 20); s.quadraticCurveTo(32, 13, 14, 22); s.closePath(); });
        line(g, 15, 19, 49, 17, L.trim || '#c9a046', 1.6);
        break;
      case 'pheasant':
        shape(g, '#15110c', HAIR, 0.01);
        shape(g, '#c9a046', s => { s.moveTo(25, 10); s.lineTo(27, 2); s.lineTo(30, 7); s.lineTo(32, 0); s.lineTo(34, 7); s.lineTo(37, 2); s.lineTo(39, 10); s.closePath(); }, 1.3);
        break;
      case 'lunjin':
        shape(g, '#15110c', HAIR, 0.01);
        shape(g, L.headColor, s => { s.moveTo(20, 14); s.lineTo(22, -1); s.quadraticCurveTo(32, -4, 42, -1); s.lineTo(44, 12); s.quadraticCurveTo(32, 9, 20, 14); s.closePath(); });
        break;
      case 'band': {
        shape(g, '#15110c', s => { s.moveTo(15, 24); for (let i = 0; i <= 8; i++) { const a = Math.PI * (1.05 + i * 0.9 / 8), r = i % 2 ? 21 : 15; s.lineTo(32 + Math.cos(a) * r, 21 + Math.sin(a) * r); } s.lineTo(49, 22); s.closePath(); }, 1.3);
        line(g, 16, 15, 48, 14, L.bandColor || '#a8322a', 3);
        break;
      }
      case 'bun': { // 女将：高髻 + 发簪（簪头一朵花 / 一颗珠）
        const hc = L.hairColor || '#15110c';
        shape(g, hc, HAIR, 0.01);
        shape(g, hc, s => s.ellipse(30, 4, 8, 6.5, 0, 0, Math.PI * 2), 1.2);
        line(g, 20, 4, 42, -1, '#c9a046', 1.4);
        shape(g, L.pin || '#ff9ac8', s => s.arc(42, -1, 3, 0, Math.PI * 2), 1);
        shape(g, L.pin || '#ff9ac8', s => s.arc(20, 10, 2.4, 0, Math.PI * 2), 0.9);
        break;
      }
      case 'straw':
        shape(g, '#15110c', HAIR, 0.01);
        shape(g, '#c9a862', s => { s.moveTo(2, 17); s.lineTo(32, 0); s.lineTo(62, 17); s.quadraticCurveTo(32, 12, 2, 17); s.closePath(); });
        for (const x of [14, 24, 40, 50]) { g.beginPath(); g.moveTo(32, 1); g.lineTo(x, 15); g.strokeStyle = 'rgba(110,80,30,.5)'; g.lineWidth = 0.8; g.stroke(); }
        break;
      case 'hunter':
        shape(g, '#15110c', HAIR, 0.01);
        shape(g, '#15110c', s => { s.moveTo(27, 8); s.quadraticCurveTo(32, -2, 37, 8); s.closePath(); }, 1.2);
        shape(g, '#cdb88e', s => { s.moveTo(34, 4); s.quadraticCurveTo(40, -8, 46, -10); s.quadraticCurveTo(42, -2, 36, 6); s.closePath(); }, 1);
        line(g, 16, 15, 48, 14, L.headColor, 2.6);
        break;
      case 'scholar':
        shape(g, '#15110c', HAIR, 0.01);
        shape(g, L.headColor, s => { s.moveTo(17, 16); s.quadraticCurveTo(16, 1, 32, 1); s.quadraticCurveTo(48, 1, 47, 14); s.quadraticCurveTo(32, 9, 17, 16); s.closePath(); });
        break;
      default:
        shape(g, '#15110c', HAIR, 0.01);
        shape(g, '#15110c', s => { s.moveTo(27, 8); s.quadraticCurveTo(32, -2, 37, 8); s.closePath(); }, 1.2);
    }
  }
  function face(g, L) {
    const round = L.eyes === 'round';
    for (const x of [36, 43]) {
      if (round) { shape(g, '#f3ead6', s => s.arc(x, 23, 2.8, 0, Math.PI * 2), 1.1); g.fillStyle = INK; g.beginPath(); g.arc(x + 0.6, 23, 1.5, 0, Math.PI * 2); g.fill(); }
      else { g.fillStyle = INK; g.beginPath(); g.ellipse(x, 23, 1.5, 2, 0, 0, Math.PI * 2); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + 0.5, 22.3, 0.6, 0, Math.PI * 2); g.fill(); }
    }
    g.strokeStyle = INK; g.lineWidth = L.brows === 'silkworm' || L.brows === 'bushy' ? 2 : 1.3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(33.5, 18.5); g.lineTo(38, 19.5); g.moveTo(41, 19.5); g.lineTo(46, 18); g.stroke();
    g.fillStyle = 'rgba(200,80,60,.28)'; g.beginPath(); g.ellipse(46, 28, 2.6, 1.6, 0, 0, Math.PI * 2); g.fill();
    const c = L.beardColor || '#15110c';
    switch (L.beard) {
      case 'long': shape(g, c, s => { s.moveTo(30, 29); s.quadraticCurveTo(40, 33, 47, 29); s.quadraticCurveTo(46, 44, 40, 56); s.quadraticCurveTo(34, 44, 30, 29); s.closePath(); }, 1.2); break;
      case 'tiger':
        shape(g, c, s => { s.moveTo(26, 26); for (let i = 0; i <= 10; i++) { const a = Math.PI * (0.1 + i * 0.75 / 10), r = i % 2 ? 19 : 13; s.lineTo(34 + Math.cos(a) * r, 24 + Math.sin(a) * r); } s.closePath(); }, 1.2);
        shape(g, '#4a1410', s => s.ellipse(41, 31, 3, 2, 0, 0, Math.PI * 2), 1); break;
      case 'short': case 'stubble':
        g.fillStyle = L.beard === 'short' ? c : 'rgba(30,24,18,.35)';
        g.beginPath(); g.moveTo(27, 27); g.quadraticCurveTo(36, 40, 47, 28); g.quadraticCurveTo(38, 33, 27, 27); g.fill(); break;
      case 'goatee': shape(g, c, s => { s.moveTo(39, 33); s.lineTo(41, 42); s.lineTo(43, 33); s.closePath(); }, 0.8); break;
      default:
        g.strokeStyle = '#5a2a20'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(40, 31); g.quadraticCurveTo(43, 32.5, 45, 30.5); g.stroke();
    }
  }

  // ---------- 身体 ----------
  function body(g, L, opt) {
    if (!opt.noLegs) {
      shape(g, '#2a241c', s => rr(s, 22, 58, 8, 15, 3));
      shape(g, '#2a241c', s => rr(s, 34, 58, 8, 15, 3));
      shape(g, '#15110c', s => rr(s, 20, 70, 12, 7, 3));
      shape(g, '#15110c', s => rr(s, 33, 70, 13, 7, 3));
    }
    shape(g, L.robe, s => { s.moveTo(20, 37); s.quadraticCurveTo(32, 32, 44, 37); s.lineTo(49, 62); s.quadraticCurveTo(32, 67, 15, 62); s.closePath(); });
    g.beginPath(); g.moveTo(24, 46); g.quadraticCurveTo(26, 56, 22, 63); g.moveTo(40, 46); g.quadraticCurveTo(38, 56, 42, 63);
    g.strokeStyle = shade(L.robe, -0.4); g.lineWidth = 1; g.stroke();
    if (L.armor) {
      shape(g, L.armorColor, s => { s.moveTo(21, 39); s.quadraticCurveTo(32, 35, 43, 39); s.lineTo(45, 55); s.quadraticCurveTo(32, 58, 19, 55); s.closePath(); });
      for (const y of [44, 49]) { g.beginPath(); g.moveTo(21, y); g.quadraticCurveTo(32, y + 3, 44, y); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 0.9; g.stroke(); }
      shape(g, L.trim || '#c9a046', s => s.arc(32, 46, 3.2, 0, Math.PI * 2), 1.1);
      shape(g, L.armorColor, s => s.ellipse(20, 40, 6.5, 5, -0.3, 0, Math.PI * 2));
      shape(g, L.armorColor, s => s.ellipse(44, 40, 6.5, 5, 0.3, 0, Math.PI * 2));
    } else {
      line(g, 26, 36, 36, 50, L.trim || '#3a2e22', 2.2);
    }
    shape(g, L.trim || '#3a2e22', s => rr(s, 17, 53, 30, 4, 1.5), 1.3);
    if ((L.extras || []).includes('towel')) shape(g, '#e8e0cc', s => { s.moveTo(22, 35); s.quadraticCurveTo(32, 41, 42, 35); s.lineTo(43, 39); s.quadraticCurveTo(32, 45, 21, 39); s.closePath(); }, 1.2);
    if ((L.extras || []).includes('fur')) shape(g, '#8a6a48', s => { s.moveTo(18, 38); s.quadraticCurveTo(32, 30, 46, 38); s.quadraticCurveTo(32, 44, 18, 38); s.closePath(); }, 1.2);
    if (L.weapon === 'bow') { // 背上的箭囊
      shape(g, '#6b4a2e', s => rr(s, 10, 30, 7, 22, 2), 1.3);
      for (const x of [11.5, 14.5]) line(g, x, 30, x - 1, 24, '#ebe0c5', 1.2);
    }
  }

  function horse(g, color) {
    for (const x of [16, 24, 42, 50]) line(g, x, 64, x + (x < 32 ? -2 : 2), 78, shade(color, -0.25), 3);
    shape(g, color, s => s.ellipse(32, 60, 24, 10, 0, 0, Math.PI * 2));
    shape(g, color, s => { s.moveTo(48, 56); s.quadraticCurveTo(56, 44, 58, 38); s.lineTo(64, 42); s.quadraticCurveTo(60, 50, 54, 62); s.closePath(); });
    shape(g, color, s => s.ellipse(61, 41, 6, 4, 0.4, 0, Math.PI * 2));
    shape(g, '#15110c', s => { s.moveTo(9, 56); s.quadraticCurveTo(2, 62, 4, 72); s.quadraticCurveTo(8, 64, 12, 60); s.closePath(); }, 1.2);
    shape(g, '#7a1d14', s => rr(s, 22, 50, 20, 6, 2), 1.2); // 鞍
  }

  // 猛虎（孙权的射虎、合肥射虎、冰虎）：朝右，橙底黑纹白腹；还没有 sprites/tiger.png 时用
  function tiger(g) {
    const fur = '#e08a2a', belly = '#f6e6c8';
    for (const [x, d] of [[16, -2], [24, 2], [42, -2], [50, 2]]) line(g, x, 62, x + d, 77, shade(fur, -0.2), 4.5); // 四条腿
    shape(g, fur, s => s.ellipse(32, 56, 22, 11, 0, 0, Math.PI * 2));                                                    // 身子
    shape(g, belly, s => s.ellipse(33, 62, 15, 4.5, 0, 0, Math.PI * 2), 1);
    g.lineWidth = 2.4; g.strokeStyle = INK; g.lineCap = 'round';                                                          // 背上的黑纹
    for (const x of [18, 25, 32, 39]) { g.beginPath(); g.moveTo(x, 46); g.quadraticCurveTo(x + 3, 52, x - 1, 57); g.stroke(); }
    shape(g, fur, s => { s.moveTo(11, 52); s.quadraticCurveTo(0, 46, 3, 34); s.quadraticCurveTo(6, 44, 13, 48); s.closePath(); }); // 尾巴翘起
    shape(g, fur, s => s.arc(52, 46, 11, 0, Math.PI * 2));                                                               // 头
    shape(g, fur, s => s.arc(46, 36, 3.5, 0, Math.PI * 2), 1.4); shape(g, fur, s => s.arc(56, 36, 3.5, 0, Math.PI * 2), 1.4); // 耳朵
    shape(g, belly, s => s.ellipse(57, 51, 6, 4.5, 0, 0, Math.PI * 2), 1.2);                                             // 吻部
    g.fillStyle = INK; g.beginPath(); g.arc(60, 48, 1.6, 0, Math.PI * 2); g.fill();                                     // 鼻头
    g.fillStyle = '#ffe070'; g.beginPath(); g.ellipse(53, 43, 2.2, 1.6, 0, 0, Math.PI * 2); g.fill();                   // 眼
    g.fillStyle = INK; g.beginPath(); g.arc(53.6, 43, 0.9, 0, Math.PI * 2); g.fill();
    g.lineWidth = 1.8; for (const y of [38, 41]) { g.beginPath(); g.moveTo(48, y); g.lineTo(52, y + 1); g.stroke(); }  // 额上「王」字纹
  }

  // 画一个朝右的 Q 版小人；opt.mount 画在马上；look.beast 画成野兽
  function draw(g, L, opt = {}) {
    g.lineJoin = 'round';
    if (L.beast === 'tiger') { tiger(g); return; }
    if (opt.mount) {
      horse(g, opt.mount);
      g.save(); g.translate(8, 8); g.scale(0.72, 0.72);
      drawRider(g, L, { noLegs: true });
      g.restore();
      return;
    }
    drawRider(g, L, opt);
  }
  function drawRider(g, L, opt) {
    headBack(g, L);
    body(g, L, opt);
    shape(g, L.skin, s => s.arc(32, 22, 16, 0, Math.PI * 2), 2);
    g.fillStyle = 'rgba(0,0,0,.08)'; g.beginPath(); g.arc(30, 25, 13, Math.PI * 0.6, Math.PI * 1.4); g.fill();
    face(g, L);
    headgear(g, L);
    weapon(g, L);
  }

  // ---------- 据点建筑（没有美术图时用） ----------
  // 画布宽 120、高 110，地面在 y = 104，建筑正面朝向画面下方
  const BLD_W = 120, BLD_H = 110;
  const roof = (g, x, y, w, h, color) => shape(g, color, s => { s.moveTo(x - 6, y + h); s.lineTo(x + w / 2, y); s.lineTo(x + w + 6, y + h); s.closePath(); });
  function wallBlock(g, x, y, w, h, color) {
    shape(g, color, s => rr(s, x, y, w, h, 2));
    g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1;
    for (let yy = y + 8; yy < y + h; yy += 8) { g.beginPath(); g.moveTo(x + 1, yy); g.lineTo(x + w - 1, yy); g.stroke(); }
  }
  function flag(g, x, y, color) {
    line(g, x, y, x, y - 30, '#4a3423', 2);
    shape(g, color, s => { s.moveTo(x, y - 30); s.lineTo(x + 18, y - 26); s.lineTo(x, y - 20); s.closePath(); }, 1.2);
  }
  function building(g, id) {
    g.lineJoin = 'round';
    g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(60, 102, 54, 10, 0, 0, Math.PI * 2); g.fill();
    switch (id) {
      case 'camp': // 营寨：木栅栏 + 两顶帐篷
        for (let x = 10; x <= 106; x += 8) shape(g, '#7a5a3a', s => { s.moveTo(x, 104); s.lineTo(x, 78); s.lineTo(x + 3, 72); s.lineTo(x + 6, 78); s.lineTo(x + 6, 104); s.closePath(); }, 1.2);
        shape(g, '#b8a27a', s => { s.moveTo(18, 80); s.lineTo(42, 40); s.lineTo(66, 80); s.closePath(); });
        shape(g, '#a8322a', s => { s.moveTo(54, 82); s.lineTo(80, 34); s.lineTo(106, 82); s.closePath(); });
        shape(g, '#2a1a10', s => { s.moveTo(74, 82); s.lineTo(80, 62); s.lineTo(86, 82); s.closePath(); }, 1.2);
        flag(g, 80, 34, '#2b2622');
        break;
      case 'tower': // 箭楼：高木塔 + 瞭望台
        line(g, 38, 104, 46, 40, '#5a3e26', 5); line(g, 82, 104, 74, 40, '#5a3e26', 5);
        line(g, 40, 88, 80, 68, '#6b4a2e', 2.6); line(g, 80, 88, 40, 68, '#6b4a2e', 2.6);
        wallBlock(g, 36, 30, 48, 18, '#7a5a3a');
        roof(g, 32, 10, 56, 20, '#3a2a1e');
        for (const x of [44, 58, 72]) shape(g, '#15110c', s => rr(s, x, 35, 5, 7, 1), 0.8);
        flag(g, 60, 10, '#b5372a');
        break;
      case 'granary': // 粮仓：圆仓 + 草顶
        wallBlock(g, 22, 54, 76, 50, '#b89a6a');
        shape(g, '#c9a862', s => { s.moveTo(14, 58); s.quadraticCurveTo(60, 8, 106, 58); s.closePath(); });
        for (const x of [30, 46, 60, 74, 90]) { g.beginPath(); g.moveTo(60, 16); g.lineTo(x, 56); g.strokeStyle = 'rgba(110,80,30,.45)'; g.lineWidth = 1; g.stroke(); }
        shape(g, '#5a3e26', s => rr(s, 50, 74, 20, 30, 2));
        shape(g, '#e8d8a8', s => { s.ellipse(96, 96, 9, 6, 0, 0, Math.PI * 2); }, 1.2); // 粮袋
        break;
      case 'stable': // 马厩：长屋 + 栏杆
        wallBlock(g, 12, 58, 96, 46, '#8a6a48');
        roof(g, 8, 30, 104, 30, '#5a3e26');
        for (const x of [24, 48, 72, 96]) shape(g, '#2a1a10', s => rr(s, x - 7, 70, 14, 34, 2), 1);
        line(g, 4, 92, 116, 92, '#6b4a2e', 2.4);
        shape(g, '#c9a862', s => s.ellipse(14, 100, 10, 5, 0, 0, Math.PI * 2), 1);
        break;
      case 'forge': // 铁匠铺：小屋 + 烟囱 + 铁砧
        wallBlock(g, 20, 52, 70, 52, '#7a6a5a');
        roof(g, 16, 26, 78, 28, '#4a3a30');
        shape(g, '#5a5048', s => rr(s, 76, 12, 12, 30, 2));
        shape(g, '#ff8a3a', s => rr(s, 40, 72, 22, 20, 3), 1.2);
        shape(g, '#3a3a3e', s => { s.moveTo(92, 92); s.lineTo(112, 92); s.lineTo(108, 98); s.lineTo(104, 98); s.lineTo(104, 104); s.lineTo(100, 104); s.lineTo(100, 98); s.lineTo(96, 98); s.closePath(); }, 1.2);
        break;
      case 'qiaofu': // 乔府：白墙黛瓦的江南小院，正中一座两层绣楼
        shape(g, '#d8d2c4', s => rr(s, 6, 70, 108, 34, 2));                   // 院墙
        roof(g, 2, 62, 116, 12, '#2c3438');
        wallBlock(g, 30, 44, 60, 40, '#efe8da');                               // 绣楼一层
        roof(g, 22, 30, 76, 18, '#2c3438');
        wallBlock(g, 40, 18, 40, 16, '#efe8da');                               // 绣楼二层
        roof(g, 34, 4, 52, 16, '#2c3438');
        shape(g, '#8a2a2a', s => rr(s, 52, 84, 16, 20, 2), 1.2);              // 朱红院门
        for (const x of [44, 70]) shape(g, '#5a7a8a', s => rr(s, x, 50, 8, 10, 1), 1); // 花窗
        shape(g, '#e98fb0', s => s.ellipse(14, 66, 8, 6, 0, 0, Math.PI * 2), 1); // 墙头探出的花
        shape(g, '#7ab08a', s => s.ellipse(106, 64, 9, 6, 0, 0, Math.PI * 2), 1);
        break;
      case 'xiliangying': // 西凉营地：木栅栏围着几顶白色毡帐，中间一面「马」字大旗
        for (let x = 6; x <= 112; x += 8) shape(g, '#6b4a2e', s => { s.moveTo(x, 104); s.lineTo(x, 80); s.lineTo(x + 3, 74); s.lineTo(x + 6, 80); s.lineTo(x + 6, 104); s.closePath(); }, 1.2);
        for (const [x, w, h] of [[14, 30, 30], [74, 32, 32]]) shape(g, '#e6e2d8', s => { s.moveTo(x, 86); s.lineTo(x + w / 2, 86 - h); s.lineTo(x + w, 86); s.closePath(); });
        shape(g, '#efece4', s => { s.moveTo(36, 90); s.lineTo(60, 44); s.lineTo(84, 90); s.closePath(); });
        line(g, 60, 44, 60, 6, '#3a2a1a', 2.6);
        shape(g, '#3a6ab8', s => { s.moveTo(60, 8); s.lineTo(90, 14); s.lineTo(86, 30); s.lineTo(60, 26); s.closePath(); }, 1.2);
        g.fillStyle = '#f2ead8'; g.font = '900 13px serif'; g.textAlign = 'center'; g.fillText('马', 74, 24);
        break;
      case 'zuoxian': // 左贤王帐：一顶圆顶大毡帐（穹庐），门口挂毡帘，两边两顶小毡帐，帐前一杆狼头大纛
        for (const [x, w, h] of [[6, 30, 26], [84, 30, 26]]) {
          shape(g, '#d8cfb8', s => { s.moveTo(x, 96); s.lineTo(x, 96 - h * 0.45); s.quadraticCurveTo(x + w / 2, 96 - h * 1.3, x + w, 96 - h * 0.45); s.lineTo(x + w, 96); s.closePath(); });
        }
        shape(g, '#efe6d0', s => { s.moveTo(24, 100); s.lineTo(24, 66); s.quadraticCurveTo(60, 14, 96, 66); s.lineTo(96, 100); s.closePath(); });
        line(g, 24, 66, 96, 66, '#8a5a2a', 2.4); line(g, 30, 56, 90, 56, '#a8322a', 1.6); // 帐身上的花纹带
        shape(g, '#5a2a1a', s => { s.moveTo(50, 100); s.lineTo(50, 74); s.quadraticCurveTo(60, 68, 70, 74); s.lineTo(70, 100); s.closePath(); }, 1.2); // 毡帘门
        line(g, 104, 100, 104, 10, '#3a2a1a', 2.6);
        shape(g, '#2a2a3a', s => { s.moveTo(104, 12); s.lineTo(84, 18); s.lineTo(88, 26); s.lineTo(84, 34); s.lineTo(104, 30); s.closePath(); }, 1.2); // 狼头纛
        g.fillStyle = '#e8dcc0'; g.font = '900 11px serif'; g.textAlign = 'center'; g.fillText('胡', 95, 27);
        break;
      case 'zhong': // 孤冢：一座黑土大坟，前面立着石碑，两边插着招魂的黑幡，坟头冒着紫色鬼火
        shape(g, '#3a3240', s => { s.moveTo(8, 100); s.quadraticCurveTo(60, 14, 112, 100); s.closePath(); });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(60, 30); g.quadraticCurveTo(100, 50, 112, 100); g.lineTo(70, 100); g.closePath(); g.fill();
        for (const [x, y] of [[34, 70], [78, 56], [92, 82], [50, 88]]) line(g, x, y, x + 6, y - 3, 'rgba(20,14,24,.6)', 1.5); // 坟土上的裂纹
        shape(g, '#5a5462', s => { s.moveTo(48, 104); s.lineTo(48, 62); s.quadraticCurveTo(60, 52, 72, 62); s.lineTo(72, 104); s.closePath(); }, 1.6); // 石碑
        g.fillStyle = '#d8c0ff'; g.font = '900 15px serif'; g.textAlign = 'center'; g.fillText('冢', 60, 84);
        for (const x of [16, 104]) { line(g, x, 104, x, 30, '#1e1824', 2.2); shape(g, '#1e1824', s => { s.moveTo(x, 32); s.lineTo(x + (x < 60 ? 10 : -10), 36); s.lineTo(x + (x < 60 ? 8 : -8), 70); s.lineTo(x, 66); s.closePath(); }, 1); } // 黑幡
        for (const [x, y] of [[40, 40], [82, 34], [60, 24]]) { g.fillStyle = 'rgba(190,120,255,.85)'; g.beginPath(); g.ellipse(x, y, 4, 7, 0, 0, Math.PI * 2); g.fill(); } // 鬼火
        break;
      case 'yizhong': // 疑冢：一座小土坟 + 一块歪斜的墓碑
        shape(g, '#4a4250', s => { s.moveTo(20, 102); s.quadraticCurveTo(60, 40, 100, 102); s.closePath(); });
        shape(g, '#5e5866', s => { s.moveTo(50, 102); s.lineTo(48, 58); s.quadraticCurveTo(60, 48, 72, 60); s.lineTo(70, 102); s.closePath(); }, 1.6);
        g.fillStyle = '#c8b0e8'; g.font = '900 14px serif'; g.textAlign = 'center'; g.fillText('冢', 60, 84);
        break;
      case 'yaolu': // 药庐：竹篱围着一间茅草顶的小屋，门口挂着药葫芦，两边晒着药草的竹匾，屋顶冒着青绿的药烟
        for (let x = 6; x <= 110; x += 7) line(g, x, 104, x, 84, '#a8935a', 2);           // 竹篱
        line(g, 4, 90, 116, 90, '#8a7444', 1.6);
        wallBlock(g, 26, 54, 68, 50, '#b8a27a');
        shape(g, '#c9a862', s => { s.moveTo(16, 58); s.quadraticCurveTo(60, 14, 104, 58); s.closePath(); }); // 茅草顶
        for (const x of [30, 44, 60, 76, 90]) line(g, 60, 24, x, 56, 'rgba(120,90,40,.5)', 0.6);
        shape(g, '#4a3420', s => rr(s, 50, 72, 20, 32, 2));                               // 门
        shape(g, '#d8b050', s => { s.arc(78, 72, 4, 0, Math.PI * 2); s.moveTo(83, 82); s.arc(78, 82, 6, 0, Math.PI * 2); }, 1.2); // 药葫芦
        for (const x of [14, 106]) { shape(g, '#b89a5a', s => s.ellipse(x, 76, 12, 4, 0, 0, Math.PI * 2), 1.2); for (let k = -1; k <= 1; k++) { g.fillStyle = '#5fae5a'; g.beginPath(); g.ellipse(x + k * 5, 74, 3, 1.5, k, 0, Math.PI * 2); g.fill(); } } // 晒药的竹匾
        g.fillStyle = '#f2ead8'; g.font = '900 13px serif'; g.textAlign = 'center'; g.fillText('药', 38, 76);
        for (const [x, y, r] of [[70, 20, 6], [76, 10, 8], [84, 2, 9]]) { g.fillStyle = 'rgba(150,220,160,.55)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } // 药烟
        break;
      case 'lianyu': // 炼狱虎牢关：黑石关墙、两座箭楼，城门里透出血红的光，关楼上悬着一轮血月
        shape(g, '#2a1c20', s => rr(s, 6, 56, 108, 48, 2));                                  // 关墙
        for (let x = 8; x < 112; x += 12) shape(g, '#3a262a', s => rr(s, x, 48, 8, 10, 1), 1);  // 垛口
        for (const x of [8, 88]) { shape(g, '#2a1c20', s => rr(s, x, 26, 24, 78, 2)); roof(g, x - 2, 14, 28, 14, '#1a0c10'); } // 两座箭楼
        shape(g, '#120608', s => { s.moveTo(44, 104); s.lineTo(44, 74); s.quadraticCurveTo(60, 58, 76, 74); s.lineTo(76, 104); s.closePath(); }); // 城门
        g.fillStyle = 'rgba(220,30,50,.75)'; g.beginPath(); g.moveTo(48, 104); g.lineTo(48, 76); g.quadraticCurveTo(60, 64, 72, 76); g.lineTo(72, 104); g.closePath(); g.fill();
        g.fillStyle = 'rgba(200,20,40,.9)'; g.beginPath(); g.arc(60, 22, 12, 0, Math.PI * 2); g.fill(); // 血月
        g.fillStyle = 'rgba(40,0,8,.6)'; g.beginPath(); g.arc(64, 20, 10, 0, Math.PI * 2); g.fill();
        for (const [x, y] of [[20, 70], [100, 66], [30, 88]]) line(g, x, y, x + 8, y + 6, 'rgba(200,30,50,.8)', 1.2); // 墙上的血纹
        break;
      case 'qianghun': // 枪魂冢：一座青灰石冢，冢上冢边插满残枪，正中一杆银枪发着冷光
        shape(g, '#4a5058', s => { s.moveTo(6, 104); s.quadraticCurveTo(60, 28, 114, 104); s.closePath(); });
        g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.moveTo(60, 50); g.quadraticCurveTo(100, 64, 114, 104); g.lineTo(70, 104); g.closePath(); g.fill();
        for (const [x, y, a] of [[18, 92, -0.5], [32, 74, -0.3], [88, 72, 0.35], [102, 90, 0.55], [46, 64, -0.15], [74, 62, 0.2]]) { // 残枪
          const ex = x + Math.sin(a) * 40, ey = y - Math.cos(a) * 40;
          line(g, x, y, ex, ey, '#3a2e24', 2.2);
          shape(g, '#9aa2aa', s => { s.moveTo(ex - 3, ey + 2); s.lineTo(ex + Math.sin(a) * 10, ey - Math.cos(a) * 10); s.lineTo(ex + 3, ey + 2); s.closePath(); }, 1);
          g.fillStyle = '#a83030'; g.beginPath(); g.arc(ex, ey + 4, 2.4, 0, Math.PI * 2); g.fill(); // 红缨
        }
        g.fillStyle = 'rgba(190,220,255,.35)'; g.beginPath(); g.ellipse(60, 30, 16, 30, 0, 0, Math.PI * 2); g.fill(); // 银枪的冷光
        line(g, 60, 78, 60, 8, '#e8eef6', 3);                                                  // 正中的银枪
        shape(g, '#f4f8ff', s => { s.moveTo(55, 12); s.lineTo(60, -2); s.lineTo(65, 12); s.closePath(); }, 1.2);
        shape(g, '#5a6068', s => { s.moveTo(46, 104); s.lineTo(46, 80); s.quadraticCurveTo(60, 72, 74, 80); s.lineTo(74, 104); s.closePath(); }, 1.6); // 石碑
        g.fillStyle = '#d8e8ff'; g.font = '900 15px serif'; g.textAlign = 'center'; g.fillText('枪', 60, 98);
        break;
      case 'yaoding': // 药鼎：一只青铜三足鼎，鼎里冒着青绿的药气
        line(g, 44, 104, 40, 88, '#6a6040', 3.5); line(g, 76, 104, 80, 88, '#6a6040', 3.5); line(g, 60, 104, 60, 92, '#6a6040', 3.5); // 三足
        shape(g, '#8a7a48', s => { s.moveTo(34, 64); s.quadraticCurveTo(34, 96, 60, 96); s.quadraticCurveTo(86, 96, 86, 64); s.closePath(); });
        shape(g, '#a8925a', s => s.ellipse(60, 64, 27, 7, 0, 0, Math.PI * 2), 1.4);       // 鼎口
        g.fillStyle = '#4a9a5a'; g.beginPath(); g.ellipse(60, 64, 22, 5, 0, 0, Math.PI * 2); g.fill(); // 药汤
        for (const x of [36, 84]) shape(g, '#8a7a48', s => rr(s, x - 4, 50, 8, 14, 2), 1.2); // 鼎耳
        g.strokeStyle = 'rgba(60,50,20,.5)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(40, 76); g.lineTo(80, 76); g.stroke(); // 纹饰
        for (const [x, y, r] of [[54, 50, 6], [64, 40, 7], [58, 28, 8]]) { g.fillStyle = 'rgba(150,230,160,.5)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } // 药气
        break;
      case 'yufupu': // 鱼腹浦八阵：八堆乱石围成一圈，正中一块刻着太极的圆石台，泛着金光
        g.fillStyle = 'rgba(255,214,120,.18)'; g.beginPath(); g.ellipse(60, 84, 50, 16, 0, 0, Math.PI * 2); g.fill();
        shape(g, '#6a6458', s => s.ellipse(60, 84, 22, 8, 0, 0, Math.PI * 2), 1.4);            // 石台
        g.fillStyle = '#e8d8a8'; g.beginPath(); g.arc(60, 84, 6, Math.PI / 2, Math.PI * 1.5); g.fill(); // 太极
        g.fillStyle = '#2a2620'; g.beginPath(); g.arc(60, 84, 6, -Math.PI / 2, Math.PI / 2); g.fill();
        for (let i = 0; i < 8; i++) { // 八堆乱石：后面的画小、前面的画大
          const a = -Math.PI / 2 + i * Math.PI / 4, x = 60 + Math.cos(a) * 46, y = 84 + Math.sin(a) * 16, k = 0.75 + 0.25 * (Math.sin(a) + 1) / 2, h = 26 * k, w = 12 * k;
          shape(g, i % 2 ? '#7a7466' : '#8a8474', s => { s.moveTo(x - w, y); s.lineTo(x - w * 0.6, y - h); s.lineTo(x + w * 0.2, y - h * 1.15); s.lineTo(x + w, y - h * 0.5); s.lineTo(x + w, y); s.closePath(); }, 1.2);
        }
        g.fillStyle = 'rgba(160,220,200,.35)'; for (const [x, y, r] of [[30, 50, 7], [92, 44, 8], [62, 34, 9]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } // 石缝里的青雾
        break;
      case 'qixingdeng': // 七星灯：小石座上一盏青铜油灯，灯焰金黄
        shape(g, '#6a6458', s => s.ellipse(60, 98, 26, 7, 0, 0, Math.PI * 2), 1.4);
        shape(g, '#8a7a48', s => { s.moveTo(52, 98); s.lineTo(56, 66); s.lineTo(64, 66); s.lineTo(68, 98); s.closePath(); }, 1.4);
        shape(g, '#a8925a', s => s.ellipse(60, 64, 18, 6, 0, 0, Math.PI * 2), 1.4);
        g.fillStyle = 'rgba(255,214,120,.35)'; g.beginPath(); g.arc(60, 46, 20, 0, Math.PI * 2); g.fill();
        shape(g, '#ffd36a', s => { s.moveTo(60, 26); s.quadraticCurveTo(70, 48, 60, 62); s.quadraticCurveTo(50, 48, 60, 26); s.closePath(); }, 1);
        g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(60, 52, 3.5, 6, 0, 0, Math.PI * 2); g.fill();
        break;
      case 'bailang': // 白狼山：雪山脚下一座营帐，山间飘着幽蓝的鬼火
        g.fillStyle = 'rgba(120,200,255,.18)'; g.beginPath(); g.ellipse(60, 66, 56, 40, 0, 0, Math.PI * 2); g.fill();
        shape(g, '#5a6470', s => { s.moveTo(4, 104); s.lineTo(44, 30); s.lineTo(62, 52); s.lineTo(80, 22); s.lineTo(116, 104); s.closePath(); });
        shape(g, '#eef4f8', s => { s.moveTo(36, 45); s.lineTo(44, 30); s.lineTo(52, 42); s.lineTo(46, 46); s.closePath(); }, 1);
        shape(g, '#eef4f8', s => { s.moveTo(72, 36); s.lineTo(80, 22); s.lineTo(90, 38); s.lineTo(82, 42); s.closePath(); }, 1);
        shape(g, '#c8b88a', s => { s.moveTo(34, 104); s.lineTo(54, 70); s.lineTo(74, 104); s.closePath(); });
        shape(g, '#2a1e14', s => { s.moveTo(50, 104); s.lineTo(54, 86); s.lineTo(58, 104); s.closePath(); }, 1.2);
        line(g, 54, 70, 54, 56, '#4a3a2a', 2);
        shape(g, '#2a4a6a', s => rr(s, 54, 56, 14, 8, 1), 1);
        g.fillStyle = 'rgba(140,210,255,.55)'; for (const [x, y, r] of [[26, 58, 6], [96, 50, 7], [86, 74, 5]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
        break;
      case 'jinnang': // 锦囊：一只扎口的红锦袋，袋口系金绳，罩着一层幽蓝的光
        g.fillStyle = 'rgba(140,210,255,.35)'; g.beginPath(); g.arc(60, 72, 26, 0, Math.PI * 2); g.fill();
        shape(g, '#6a6458', s => s.ellipse(60, 100, 20, 5, 0, 0, Math.PI * 2), 1.2);
        shape(g, '#b8302a', s => { s.moveTo(46, 98); s.quadraticCurveTo(38, 70, 52, 56); s.lineTo(68, 56); s.quadraticCurveTo(82, 70, 74, 98); s.closePath(); }, 1.4);
        shape(g, '#d8b040', s => rr(s, 50, 52, 20, 6, 2), 1);
        shape(g, '#b8302a', s => { s.moveTo(52, 52); s.lineTo(48, 40); s.lineTo(60, 46); s.lineTo(72, 40); s.lineTo(68, 52); s.closePath(); }, 1.2);
        g.strokeStyle = '#e8c860'; g.lineWidth = 1.5; g.beginPath(); g.arc(60, 78, 8, 0, Math.PI * 2); g.stroke();
        break;
      case 'yuquan': // 玉泉山：山坡上一座红墙绿瓦的关帝庙，庙前立着青龙偃月刀，四周青光
        g.fillStyle = 'rgba(90,240,170,.18)'; g.beginPath(); g.ellipse(60, 70, 56, 40, 0, 0, Math.PI * 2); g.fill();
        shape(g, '#4a5a44', s => { s.moveTo(2, 104); s.quadraticCurveTo(60, 50, 118, 104); s.closePath(); });    // 山坡
        g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.moveTo(60, 70); g.quadraticCurveTo(100, 78, 118, 104); g.lineTo(70, 104); g.closePath(); g.fill();
        wallBlock(g, 36, 56, 48, 30, '#a8322a');                                                                  // 庙墙
        roof(g, 26, 38, 68, 20, '#2a6a4a');                                                                       // 绿琉璃瓦
        shape(g, '#c9a046', s => rr(s, 52, 64, 16, 22, 2), 1.2);                                                // 庙门
        line(g, 96, 92, 96, 30, '#5a3a20', 2.6);                                                                  // 青龙偃月刀
        shape(g, '#bfeedd', s => { s.moveTo(96, 30); s.quadraticCurveTo(110, 26, 108, 44); s.quadraticCurveTo(102, 38, 96, 40); s.closePath(); }, 1);
        g.fillStyle = 'rgba(150,255,210,.45)'; g.beginPath(); g.ellipse(102, 36, 12, 14, 0, 0, Math.PI * 2); g.fill();
        break;
      case 'tushan': // 袁绍的高橹：一座黄土堆起的土山，山顶一座木橹，挂袁字旗
        shape(g, '#8a7048', s => { s.moveTo(14, 104); s.quadraticCurveTo(60, 56, 106, 104); s.closePath(); });
        g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(60, 70); g.quadraticCurveTo(92, 82, 106, 104); g.lineTo(66, 104); g.closePath(); g.fill();
        line(g, 46, 80, 50, 30, '#5a3e26', 4); line(g, 74, 80, 70, 30, '#5a3e26', 4);
        line(g, 48, 66, 72, 50, '#6b4a2e', 2.2); line(g, 72, 66, 48, 50, '#6b4a2e', 2.2);
        wallBlock(g, 42, 20, 36, 14, '#7a5a3a');
        for (const x of [48, 58, 68]) shape(g, '#15110c', s => rr(s, x, 24, 4, 6, 1), 0.8);
        line(g, 76, 20, 76, 2, '#4a3a2a', 1.6);
        shape(g, '#c9a046', s => { s.moveTo(77, 3); s.lineTo(96, 6); s.lineTo(92, 11); s.lineTo(96, 16); s.lineTo(77, 15); s.closePath(); }, 1);
        break;
      case 'wuchao': // 乌巢粮囤：两座草顶圆仓、堆成小山的粮袋，插着袁字旗
        for (const [x, w, c] of [[16, 40, '#b89a6a'], [62, 44, '#c4a676']]) {
          wallBlock(g, x, 58, w, 44, c);
          shape(g, '#c9a862', s => { s.moveTo(x - 6, 62); s.quadraticCurveTo(x + w / 2, 20, x + w + 6, 62); s.closePath(); });
        }
        for (const [x, y] of [[30, 98], [46, 98], [62, 98], [78, 98], [38, 90], [54, 90], [70, 90], [46, 82], [62, 82]]) shape(g, '#e8d8a8', s => s.ellipse(x, y, 9, 6, 0, 0, Math.PI * 2), 1.1);
        line(g, 104, 100, 104, 30, '#4a3a2a', 2);
        shape(g, '#a8322a', s => { s.moveTo(105, 31); s.lineTo(118, 34); s.lineTo(114, 40); s.lineTo(118, 46); s.lineTo(105, 45); s.closePath(); }, 1);
        break;
      case 'xuetongying': // 血瞳营：黑木栅栏围着的营门，门楼上悬一只血红的独眼，两边插血红大旗
        g.fillStyle = 'rgba(235,40,40,.16)'; g.beginPath(); g.ellipse(60, 66, 56, 40, 0, 0, Math.PI * 2); g.fill();
        for (let x = 6; x <= 110; x += 9) { if (x > 40 && x < 80) continue; shape(g, '#2a1a16', s => { s.moveTo(x, 104); s.lineTo(x, 66); s.lineTo(x + 3.5, 58); s.lineTo(x + 7, 66); s.lineTo(x + 7, 104); s.closePath(); }, 1); } // 削尖的木栅
        wallBlock(g, 40, 50, 40, 54, '#3a1e1a');                                                                 // 营门楼
        roof(g, 32, 34, 56, 18, '#1a1012');
        shape(g, '#120a0a', s => rr(s, 50, 78, 20, 26, 2), 1.2);                                                // 门洞
        g.fillStyle = 'rgba(255,60,60,.45)'; g.beginPath(); g.arc(60, 60, 12, 0, Math.PI * 2); g.fill();         // 门楼上的血瞳
        shape(g, '#f0e2d8', s => s.ellipse(60, 60, 10, 6, 0, 0, Math.PI * 2), 1);
        shape(g, '#c01818', s => s.arc(60, 60, 4.5, 0, Math.PI * 2), 0.8);
        g.fillStyle = '#1a0204'; g.beginPath(); g.ellipse(60, 60, 1.3, 4, 0, 0, Math.PI * 2); g.fill();
        for (const x of [24, 96]) { line(g, x, 100, x, 26, '#2a1a12', 2); shape(g, '#a81818', s => { s.moveTo(x + 1, 27); s.lineTo(x + 16, 30); s.lineTo(x + 12, 36); s.lineTo(x + 16, 42); s.lineTo(x + 1, 41); s.closePath(); }, 1); } // 血红大旗
        break;
      case 'wanchengying': // 宛城魔营：营火映红的木栅营门，门楼烧着，门前交叉插着一对铁戟，两边插暗红「典」字牙门旗
        g.fillStyle = 'rgba(255,110,40,.16)'; g.beginPath(); g.ellipse(60, 66, 56, 40, 0, 0, Math.PI * 2); g.fill();
        for (let x = 6; x <= 110; x += 9) { if (x > 40 && x < 80) continue; shape(g, '#3a2214', s => { s.moveTo(x, 104); s.lineTo(x, 66); s.lineTo(x + 3.5, 58); s.lineTo(x + 7, 66); s.lineTo(x + 7, 104); s.closePath(); }, 1); }
        wallBlock(g, 40, 50, 40, 54, '#4a2a1a');                                                                 // 营门楼
        roof(g, 32, 34, 56, 18, '#22140e');
        shape(g, '#140a06', s => rr(s, 50, 78, 20, 26, 2), 1.2);                                                // 门洞
        g.fillStyle = 'rgba(255,120,40,.55)'; for (const [x, y, r] of [[44, 34, 7], [60, 28, 9], [76, 34, 7]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } // 门楼上的火
        g.fillStyle = 'rgba(255,220,140,.8)'; for (const [x, y, r] of [[44, 35, 3], [60, 29, 4], [76, 35, 3]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
        for (const [x0, x1] of [[46, 74], [74, 46]]) line(g, x0, 104, x1, 70, '#2a1a10', 2.5);                    // 门前交叉的一对铁戟
        for (const [x, y] of [[74, 70], [46, 70]]) shape(g, '#c8ccd0', s => { s.moveTo(x, y - 6); s.lineTo(x - 3, y + 2); s.lineTo(x + 3, y + 2); s.closePath(); }, 0.8);
        for (const x of [22, 98]) { line(g, x, 100, x, 24, '#2a1a12', 2); shape(g, '#a8281a', s => { s.moveTo(x + 1, 25); s.lineTo(x + 18, 28); s.lineTo(x + 14, 35); s.lineTo(x + 18, 42); s.lineTo(x + 1, 41); s.closePath(); }, 1); }
        break;
      case 'liangqun': // 粮囷：圆仓身、几道箍、草顶
        shape(g, '#b88a50', s => rr(s, 36, 56, 48, 46, 4), 1.2);
        for (const y of [68, 80, 92]) line(g, 36, y, 84, y, '#8a6438', 2);
        shape(g, '#d8b860', s => { s.moveTo(28, 58); s.lineTo(60, 26); s.lineTo(92, 58); s.closePath(); }, 1.2);
        break;
      case 'luoshuiyuan': // 洛水魔渊：一汪黑水，岸边乱石，一条黑鳞水蛇从水里探出 S 形的身子，岸上插两面暗紫幡
        g.fillStyle = 'rgba(80,200,170,.14)'; g.beginPath(); g.ellipse(60, 70, 56, 38, 0, 0, Math.PI * 2); g.fill();
        shape(g, '#0c1a1c', s => s.ellipse(60, 82, 44, 20, 0, 0, Math.PI * 2), 1.4);                                                   // 黑水
        g.strokeStyle = 'rgba(120,220,190,.5)'; g.lineWidth = 1.2;
        for (const r of [14, 26, 36]) { g.beginPath(); g.ellipse(60, 82, r, r * 0.45, 0, 0, Math.PI * 2); g.stroke(); }                 // 水纹
        for (const [x, y, s] of [[18, 88, 9], [100, 86, 10], [30, 98, 7], [92, 98, 8], [14, 76, 6]]) shape(g, '#4a5258', q => q.ellipse(x, y, s, s * 0.7, 0, 0, Math.PI * 2), 1); // 乱石
        g.lineCap = 'round';
        for (const [c, w] of [['#0e2a26', 10], ['#2a6a5a', 4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(52, 84); g.bezierCurveTo(40, 64, 74, 56, 62, 36); g.stroke(); } // 水蛇的身子
        shape(g, '#0e2a26', s => s.ellipse(63, 32, 9, 6, -0.3, 0, Math.PI * 2), 1);                                                    // 蛇头
        g.fillStyle = '#7ae0c0'; g.beginPath(); g.arc(66, 30, 1.6, 0, Math.PI * 2); g.fill();                                             // 蛇眼
        for (const x of [22, 98]) { line(g, x, 96, x, 30, '#2a2030', 2); shape(g, '#4a2a5a', s => { s.moveTo(x + 1, 31); s.lineTo(x + 15, 34); s.lineTo(x + 11, 40); s.lineTo(x + 15, 46); s.lineTo(x + 1, 45); s.closePath(); }, 1); } // 暗紫幡
        break;
      case 'shrine': // 神祠：台基 + 双层檐
        shape(g, '#8a8070', s => rr(s, 16, 88, 88, 16, 2));
        wallBlock(g, 34, 52, 52, 36, '#a8322a');
        roof(g, 22, 34, 76, 20, '#2a3a3a');
        roof(g, 34, 12, 52, 20, '#2a3a3a');
        shape(g, '#c9a046', s => rr(s, 52, 60, 16, 22, 2), 1.2);
        shape(g, '#e0c040', s => s.arc(60, 8, 3.5, 0, Math.PI * 2), 1);
        break;
    }
  }

  // ---------- 铁蒺藜（俯视，带金属高光） ----------
  function caltrop(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(1.5, 2, s * 0.9, s * 0.5, 0, 0, Math.PI * 2); g.fill();
    // 四根粗尖刺，一半亮面一半暗面，像立体的铁蒺藜
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + (i % 2 ? 0.2 : 0), b = 0.62;
      const tip = [Math.cos(a) * s, Math.sin(a) * s];
      const l = [Math.cos(a + b) * s * 0.34, Math.sin(a + b) * s * 0.34], r = [Math.cos(a - b) * s * 0.34, Math.sin(a - b) * s * 0.34];
      g.beginPath(); g.moveTo(0, 0); g.lineTo(l[0], l[1]); g.lineTo(tip[0], tip[1]); g.closePath();
      g.fillStyle = '#d4d8dc'; g.fill();
      g.beginPath(); g.moveTo(0, 0); g.lineTo(r[0], r[1]); g.lineTo(tip[0], tip[1]); g.closePath();
      g.fillStyle = '#6d7278'; g.fill();
      g.beginPath(); g.moveTo(l[0], l[1]); g.lineTo(tip[0], tip[1]); g.lineTo(r[0], r[1]);
      g.strokeStyle = INK; g.lineWidth = Math.max(1, s * 0.09); g.lineJoin = 'round'; g.stroke();
    }
    g.fillStyle = '#4a4e54'; g.beginPath(); g.arc(0, 0, s * 0.24, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = Math.max(1, s * 0.08); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(-s * 0.07, -s * 0.07, s * 0.08, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  return { draw, horse, building, caltrop, BOX_W, BOX_H, BLD_W, BLD_H };
})();
