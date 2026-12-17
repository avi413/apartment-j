/* Interior design kit for the common areas: warm-modern finishes (travertine, white oak slats, dark stone, bronze,
   limewash plaster), designer lighting cues (downlight pools, wall washes, coves) and a few furniture pieces.
   All textures are drawn on canvases at load time; sizes are given in cm of the real surface. */
window.INTERIORS = (() => {
  let T = null;
  function textures(THREE) {
    if (T) return T;
    let sd = 19; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    const mk = (w, h, draw) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    };
    const blot = (g, w, h, n, col, a, s0, s1) => {
      for (let i = 0; i < n; i++) {
        const x = r() * w, y = r() * h, s = s0 + r() * (s1 - s0), gr = g.createRadialGradient(x, y, 0, x, y, s);
        gr.addColorStop(0, col.replace('A', (a * (.5 + r() * .5)).toFixed(3))); gr.addColorStop(1, col.replace('A', '0'));
        g.fillStyle = gr; g.fillRect(x - s, y - s, 2 * s, 2 * s);
      }
    };
    const vein = (g, w, h, n, col, a, lw, horiz) => {
      g.strokeStyle = col;
      for (let i = 0; i < n; i++) {
        g.globalAlpha = a * (.35 + r() * .65); g.lineWidth = lw * (.4 + r());
        g.beginPath(); let x = horiz ? -10 : r() * w, y = horiz ? r() * h : -10; g.moveTo(x, y);
        while (horiz ? x < w + 10 : y < h + 10) {
          if (horiz) { x += w * (.04 + r() * .06); y += (r() - .5) * h * .05; } else { y += h * (.04 + r() * .07); x += (r() - .5) * w * .14; }
          g.lineTo(x, y);
        }
        g.stroke();
      }
      g.globalAlpha = 1;
    };
    T = {
      // 120 x 60 cm honed travertine, laid in a stretcher bond (the texture holds two rows)
      travertine: mk(512, 512, (g, w, h) => {
        for (let row = 0; row < 2; row++) for (let k = -1; k < 2; k++) {
          const x0 = k * w + (row ? w / 2 : 0), y0 = row * h / 2, t = .94 + r() * .08;
          g.fillStyle = `rgb(${216 * t | 0},${200 * t | 0},${176 * t | 0})`; g.fillRect(x0, y0, w, h / 2);
        }
        for (let i = 0; i < 900; i++) {                         // the bedding: fine horizontal streaks
          g.globalAlpha = .05 + r() * .12; g.fillStyle = r() < .5 ? '#c9b89c' : '#f4ede2';
          g.fillRect(r() * w, r() * h, 20 + r() * 140, .6 + r() * 1.6);
        }
        for (let i = 0; i < 260; i++) { g.globalAlpha = .18 + r() * .25; g.fillStyle = '#b7a283'; g.beginPath(); g.ellipse(r() * w, r() * h, 1 + r() * 5, .5 + r() * 1.2, 0, 0, 7); g.fill(); }
        g.globalAlpha = 1; g.fillStyle = '#b8aa94';
        g.fillRect(0, 0, w, 1.5); g.fillRect(0, h / 2, w, 1.5);
        g.fillRect(0, 0, 1.5, h / 2); g.fillRect(w / 2, h / 2, 1.5, h / 2);
      }),
      // white oak slats, 4 cm wide with 1.7 cm shadow gaps, 40 x 80 cm of wall
      oakSlats: mk(256, 512, (g, w, h) => {
        g.fillStyle = '#2b2119'; g.fillRect(0, 0, w, h);
        const n = 7, p = w / n, sw = p * .7;
        for (let i = 0; i < n; i++) {
          const x = i * p + (p - sw) / 2, t = .9 + r() * .16;
          g.fillStyle = `rgb(${176 * t | 0},${132 * t | 0},${92 * t | 0})`; g.fillRect(x, 0, sw, h);
          for (let k = 0; k < 18; k++) { g.globalAlpha = .08 + r() * .14; g.fillStyle = r() < .6 ? '#7f5733' : '#d4ad80'; g.fillRect(x + r() * sw, 0, .6 + r() * 1.4, h); }
          g.globalAlpha = .35; g.fillStyle = '#e2c49d'; g.fillRect(x, 0, 2, h); g.fillStyle = '#4b3523'; g.fillRect(x + sw - 3, 0, 3, h); g.globalAlpha = 1;
        }
      }),
      // limewash plaster, 200 x 200 cm
      plaster: mk(512, 512, (g, w, h) => {
        g.fillStyle = '#ddd3c3'; g.fillRect(0, 0, w, h);
        blot(g, w, h, 60, 'rgba(240,233,222,A)', .5, 30, 120); blot(g, w, h, 50, 'rgba(208,196,178,A)', .22, 30, 110);
        for (let i = 0; i < 1500; i++) { g.globalAlpha = .05; g.fillStyle = r() < .5 ? '#fff' : '#b9ab95'; g.fillRect(r() * w, r() * h, 2, 2); }
        g.globalAlpha = 1;
      }),
      // dark stone (a warm grey with gold-white veins), 120 x 240 cm book-matched panels
      stone: mk(512, 1024, (g, w, h) => {
        g.fillStyle = '#4a4139'; g.fillRect(0, 0, w, h);
        blot(g, w, h, 40, 'rgba(110,96,82,A)', .35, 40, 160); blot(g, w, h, 30, 'rgba(40,34,29,A)', .4, 40, 140);
        vein(g, w / 2, h, 9, '#e4d6bf', .45, 2.2, false); vein(g, w / 2, h, 25, '#a99478', .3, 1, false);
        g.save(); g.translate(w, 0); g.scale(-1, 1); g.drawImage(g.canvas, 0, 0, w / 2, h, 0, 0, w / 2, h); g.restore();   // book-match the two halves
        g.fillStyle = '#231e1a'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h);
      }),
      // bronze mailbox doors, a 6 x 8 grid on 120 x 160 cm
      mail: mk(512, 512, (g, w, h) => {
        g.fillStyle = '#2a211a'; g.fillRect(0, 0, w, h);
        const cx = 6, cy = 8, pw = w / cx, ph = h / cy;
        for (let i = 0; i < cx; i++) for (let j = 0; j < cy; j++) {
          const x = i * pw + 3, y = j * ph + 3, gr = g.createLinearGradient(x, y, x + pw, y + ph);
          gr.addColorStop(0, '#9c7a52'); gr.addColorStop(1, '#6f5236'); g.fillStyle = gr; g.fillRect(x, y, pw - 6, ph - 6);
          g.fillStyle = '#d8bb8c'; g.fillRect(x + pw - 18, y + ph / 2 - 6, 3, 12);
          g.fillStyle = 'rgba(30,22,15,.6)'; g.fillRect(x + 10, y + 10, pw - 40, 3);
        }
      }),
      // wool rug with a tone-on-tone border, 300 x 240 cm
      rug: mk(512, 512, (g, w, h) => {
        g.fillStyle = '#d6cab7'; g.fillRect(0, 0, w, h);
        for (let i = 0; i < 9000; i++) { g.globalAlpha = .12; g.fillStyle = r() < .5 ? '#efe7da' : '#b5a68f'; g.fillRect(r() * w, r() * h, 1.5, 1.5); }
        g.globalAlpha = 1; g.strokeStyle = '#b39f84'; g.lineWidth = 10; g.strokeRect(34, 34, w - 68, h - 68);
        g.strokeStyle = '#c8b9a3'; g.lineWidth = 3; g.strokeRect(54, 54, w - 108, h - 108);
      }),
      // an abstract painting in earth tones
      art: mk(512, 384, (g, w, h) => {
        g.fillStyle = '#e6dccb'; g.fillRect(0, 0, w, h); blot(g, w, h, 20, 'rgba(200,184,160,A)', .4, 40, 140);
        g.fillStyle = '#b9643f'; g.beginPath(); g.arc(w * .34, h * .62, h * .28, Math.PI, 0); g.lineTo(w * .34 + h * .28, h); g.lineTo(w * .34 - h * .28, h); g.fill();
        g.fillStyle = '#d8a454'; g.beginPath(); g.arc(w * .66, h * .34, h * .16, 0, 7); g.fill();
        g.fillStyle = '#8c9a82'; g.fillRect(w * .58, h * .56, w * .26, h * .44);
        g.strokeStyle = '#2c2723'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * .12, h * .2); g.bezierCurveTo(w * .4, h * .05, w * .5, h * .45, w * .88, h * .18); g.stroke();
        for (let i = 0; i < 3000; i++) { g.globalAlpha = .05; g.fillStyle = r() < .5 ? '#fff' : '#000'; g.fillRect(r() * w, r() * h, 2, 2); }
        g.globalAlpha = 1;
      }),
      // light: a downlight pool on the floor and the scallop a wall washer draws on a wall (used additively)
      pool: mk(256, 256, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }),
      scallop: mk(256, 512, (g, w, h) => {
        g.save(); g.translate(w / 2, h * .04); g.scale(1, 2.6);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, w * .5);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.4, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(-w, -h, 2 * w, 2 * h); g.restore();
      }),
      wash: mk(16, 256, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h);
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gr; g.fillRect(0, 0, w, h);
      }),
    };
    return T;
  }

  /* materials. `k` is how much of its own light a finish carries: these rooms have no windows and are lit by their own lamps,
     which are not real lights (they would shine through walls), so the finishes carry it */
  function materials(THREE) {
    const t = textures(THREE), std = (o, k = 0) => {
      const m = new THREE.MeshStandardMaterial(o);
      if (k) { m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = k; if (m.map) m.emissiveMap = m.map; else m.emissive.copy(m.color); }
      m.envMapIntensity = m.metalness > .3 ? .55 : .12;   // the environment map is the outdoors: keep it out of these windowless rooms
      return m;
    };
    const glow = (map, color, opacity) => new THREE.MeshBasicMaterial({ map, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    return {
      trav: std({ map: t.travertine, roughness: .42 }, .13), oak: std({ map: t.oakSlats, roughness: .62 }, .17),
      plaster: std({ map: t.plaster, roughness: .95 }, .15), stone: std({ map: t.stone, roughness: .28, metalness: .05 }, .16),
      mail: std({ map: t.mail, roughness: .35, metalness: .55 }, .22), rug: std({ map: t.rug, roughness: 1 }, .2), art: std({ map: t.art, roughness: .9 }, .3),
      ceil: std({ color: 0xece6dc, roughness: .95 }, .2), bronze: std({ color: 0x8d6b45, roughness: .32, metalness: .75 }, .1),
      oakSolid: std({ color: 0xb08359, roughness: .55 }, .2), boucle: std({ color: 0xe3d9c9, roughness: 1 }, .14), leather: std({ color: 0x7a4f33, roughness: .55 }, .16),
      travSolid: std({ color: 0xd8c8af, roughness: .35 }, .14), charcoal: std({ color: 0x2f2b28, roughness: .6 }, .1), linen: std({ color: 0xf6ead4, roughness: .9, emissive: 0xffd9a0, emissiveIntensity: .7 }),
      leaf: std({ color: 0x5f7a4c, roughness: .85, flatShading: true }, .12), planter: std({ color: 0xcfc3b1, roughness: .9 }, .2),
      lamp: new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff1d6, emissiveIntensity: 2.2 }),
      globe: new THREE.MeshStandardMaterial({ color: 0xfff3dd, emissive: 0xffd9a0, emissiveIntensity: 1.6, roughness: .2 }),
      mat: std({ color: 0x3a3632, roughness: 1 }, .08),
      pool: glow(t.pool, 0xffd8a8, .5), scallop: glow(t.scallop, 0xffdcae, .28), wash: glow(t.wash, 0xffdcae, .3),
    };
  }

  /* geometry in plan cm (x, y) and height in cm; world = ((x-OX)*S, z*S, (y-OY)*S) */
  function kit(env) {
    const { THREE, OX, OY, S, parent } = env;
    const put = (m, x, z, y) => { m.position.set((x - OX) * S, z * S, (y - OY) * S); parent.add(m); return m; };
    const box = (x0, x1, y0, y1, z0, z1, mat) => put(new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) * S, (z1 - z0) * S, (y1 - y0) * S), mat), (x0 + x1) / 2, (z0 + z1) / 2, (y0 + y1) / 2);
    const cyl = (x, y, r0, r1, z0, z1, mat, seg = 32) => put(new THREE.Mesh(new THREE.CylinderGeometry(r0 * S, r1 * S, (z1 - z0) * S, seg), mat), x, (z0 + z1) / 2, y);
    const ball = (x, y, z, rr, mat, seg = 20) => put(new THREE.Mesh(new THREE.SphereGeometry(rr * S, seg, seg * .7 | 0), mat), x, z, y);
    const uvScale = (g, su, sv) => { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return g; };
    // a horizontal surface, textured at u x v cm a repeat
    const floor = (x0, x1, y0, y1, z, mat, u = 100, v = 100) => {
      const g = uvScale(new THREE.PlaneGeometry((x1 - x0) * S, (y1 - y0) * S), (x1 - x0) / u, (y1 - y0) / v), m = new THREE.Mesh(g, mat);
      m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return put(m, (x0 + x1) / 2, z, (y0 + y1) / 2);
    };
    const ceilF = (x0, x1, y0, y1, z, mat) => { const m = floor(x0, x1, y0, y1, z, mat); m.rotation.x = Math.PI / 2; return m; };
    // a vertical surface: on the line x = at (axis 'x') or y = at (axis 'y'), from a0 to a1 along it, facing toward +1 or -1
    const face = (axis, at, a0, a1, z0, z1, dir, mat, u = 100, v = 100) => {
      const w = a1 - a0, g = uvScale(new THREE.PlaneGeometry(w * S, (z1 - z0) * S), w / u, (z1 - z0) / v), m = new THREE.Mesh(g, mat);
      m.userData.hang = true;   // wall finishes: the cut-away plan view hides them with the rest of what hangs on walls
      if (axis === 'x') { m.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; return put(m, at, (z0 + z1) / 2, (a0 + a1) / 2); }
      m.rotation.y = dir > 0 ? 0 : Math.PI; return put(m, (a0 + a1) / 2, (z0 + z1) / 2, at);
    };
    // a soft block: a rounded rectangle footprint extruded upward with a bevel (sofa cushions, ottomans)
    const soft = (x0, x1, y0, y1, z0, z1, rr, mat) => {
      const w = (x1 - x0) * S, d = (y1 - y0) * S, h = (z1 - z0) * S, rad = Math.min(rr * S, w / 2 - .001, d / 2 - .001, h / 2 - .001), b = rad * .9;
      const sh = new THREE.Shape(), a = w / 2 - b, c = d / 2 - b, q = Math.max(.001, rad - b);
      sh.moveTo(-a + q, -c); sh.lineTo(a - q, -c); sh.quadraticCurveTo(a, -c, a, -c + q); sh.lineTo(a, c - q); sh.quadraticCurveTo(a, c, a - q, c);
      sh.lineTo(-a + q, c); sh.quadraticCurveTo(-a, c, -a, c - q); sh.lineTo(-a, -c + q); sh.quadraticCurveTo(-a, -c, -a + q, -c);
      const g = new THREE.ExtrudeGeometry(sh, { depth: Math.max(.001, h - 2 * b), bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 4 });
      g.rotateX(-Math.PI / 2); g.translate(0, b, 0);
      const m = new THREE.Mesh(g, mat); m.position.set(((x0 + x1) / 2 - OX) * S, z0 * S, ((y0 + y1) / 2 - OY) * S); parent.add(m); return m;
    };
    return { box, cyl, ball, floor, ceilF, face, soft, put, S };
  }

  /* furniture, placed by its footprint; `f` = the direction it faces: '+x', '-x', '+y', '-y' */
  function furniture(K, M) {
    return {
      sofa(x0, x1, y0, y1, z, f) {        // a low sofa in bouclé on a recessed plinth; back along the side opposite `f`
        const X = f === '+x' || f === '-x', d = 92, len = X ? y1 - y0 : x1 - x0;
        const R = (a0, a1, b0, b1, h0, h1, rr, m) => X ? K.soft(f === '+x' ? x0 + a0 : x1 - a1, f === '+x' ? x0 + a1 : x1 - a0, y0 + b0, y0 + b1, z + h0, z + h1, rr, m)
                                                     : K.soft(x0 + b0, x0 + b1, f === '+y' ? y0 + a0 : y1 - a1, f === '+y' ? y0 + a1 : y1 - a0, z + h0, z + h1, rr, m);
        R(6, d - 6, 6, len - 6, 0, 10, 2, M.charcoal);                 // plinth, set back so the sofa floats
        R(0, d, 0, len, 10, 40, 6, M.boucle);                          // base
        R(0, 24, 0, len, 40, 74, 10, M.boucle);                        // back
        const n = 3, cw = (len - 8) / n;
        for (let i = 0; i < n; i++) R(22, d - 2, 4 + i * cw + 1, 4 + (i + 1) * cw - 1, 40, 52, 6, M.boucle);   // seat cushions
        R(4, 20, len * .18, len * .18 + 46, 52, 92, 8, M.leather); R(4, 20, len * .82 - 46, len * .82, 52, 92, 8, M.leather);   // two leather pillows against the back
      },
      chair(cx, cy, z, f) {               // a round-backed lounge chair
        const s = f === '+x' ? [1, 0] : f === '-x' ? [-1, 0] : f === '+y' ? [0, 1] : [0, -1], bk = 30;
        K.soft(cx - 38, cx + 38, cy - 38, cy + 38, z + 8, z + 40, 14, M.boucle);
        K.soft(cx - s[0] * bk - (s[0] ? 10 : 38), cx - s[0] * bk + (s[0] ? 10 : 38), cy - s[1] * bk - (s[1] ? 10 : 38), cy - s[1] * bk + (s[1] ? 10 : 38), z + 30, z + 76, 9, M.boucle);
        for (const [a, b] of [[-28, -28], [28, -28], [-28, 28], [28, 28]]) K.cyl(cx + a, cy + b, 1.5, 1.5, z, z + 8, M.bronze, 10);
      },
      coffee(cx, cy, z, rr = 52) { K.cyl(cx, cy, rr, rr, z + 36, z + 42, M.travSolid, 40); K.cyl(cx, cy, rr * .5, rr * .62, z, z + 36, M.bronze, 32); },
      side(cx, cy, z) { K.cyl(cx, cy, 22, 22, z + 52, z + 55, M.travSolid); K.cyl(cx, cy, 2, 2, z, z + 52, M.bronze, 10); K.cyl(cx, cy, 16, 16, z, z + 1.5, M.bronze); },
      floorLamp(cx, cy, z) { K.cyl(cx, cy, 15, 15, z, z + 2, M.bronze); K.cyl(cx, cy, 1.2, 1.2, z, z + 150, M.bronze, 8); K.cyl(cx, cy, 20, 24, z + 140, z + 170, M.linen); },
      olive(cx, cy, z, s = 1) {           // an olive tree in a stone planter
        K.cyl(cx, cy, 30 * s, 24 * s, z, z + 55 * s, M.planter);
        K.cyl(cx, cy, 4 * s, 6 * s, z + 55 * s, z + 150 * s, M.leather, 8);
        for (const [a, b, h, rr] of [[0, 0, 190, 34], [24, 10, 172, 26], [-20, 14, 178, 26], [8, -22, 200, 24], [-12, -8, 214, 22], [18, -6, 222, 18], [-24, -14, 196, 20], [4, 20, 206, 20]])
          K.put(new THREE_.Mesh(new THREE_.IcosahedronGeometry(rr * s * K.S, 2), M.leaf), cx + a * s, z + h * s, cy + b * s);
      },
      vase(cx, cy, z) { K.cyl(cx, cy, 10, 7, z, z + 36, M.charcoal, 24); K.cyl(cx, cy, .6, .6, z + 36, z + 90, M.leather, 6); K.ball(cx + 6, cy, z + 92, 7, M.leaf, 8); },
      pendants(cx, cy, zc, spread = 45) {  // a cluster of hand-blown globes on thin bronze rods
        for (const [a, b, d, rr] of [[0, 0, 70, 16], [spread, 10, 95, 12], [-spread * .8, 18, 85, 13], [12, -spread * .9, 110, 11], [-14, spread * .7, 120, 10]]) {
          K.cyl(cx + a, cy + b, .4, .4, zc - d, zc, M.bronze, 6); K.ball(cx + a, cy + b, zc - d - rr, rr, M.globe, 18);
        }
        K.cyl(cx, cy, 22, 22, zc - 2, zc, M.bronze);
      },
    };
  }
  let THREE_ = null;

  /* the residents' lobby on the ground floor, from the developer's ground-floor plan (cm):
     a 3 m wide hall from the Hankin St. doors west to the end wall, the mailbox and lounge bay at its west end,
     and the corridor in front of the four lifts */
  function groundLobby(env) {
    const { THREE, z0, H, A, B, C, V, CORE, lifts } = env; THREE_ = THREE;
    const M = materials(THREE), K = kit(env), F = furniture(K, M), zc = z0 + H;
    // floors and ceilings
    for (const [x0, x1, y0, y1] of [A, B, C, V]) {
      K.floor(x0, x1, y0, y1, z0 + .4, M.trav, 120, 120);
      K.ceilF(x0, x1, y0, y1, zc, M.ceil);
      K.box(x0, x1, y0, y1, zc, zc + 20, M.ceil);
    }
    // walls: structure in plaster, the finishes on top of it
    const P = (axis, at, a0, a1, dir, mat = M.plaster, u = 200, v = 200, zt = zc) => K.face(axis, at, a0, a1, z0, zt, dir, mat, u, v);
    // the long south wall of the hall: white oak slats, washed from a cove at the ceiling
    P('x', A[0] + .5, A[2], A[3], 1, M.oak, 40, 80);
    K.face('x', A[0] + 1.2, A[2], A[3], z0 + H * .25, zc, 1, M.wash, 100, H * .75);
    K.box(A[0], A[0] + 22, A[2], A[3], zc - 12, zc, M.ceil); K.box(A[0] + 20, A[0] + 22, A[2], A[3], zc - 14, zc - 12, M.lamp);   // the cove
    // the end wall of the hall and the lounge bay: book-matched dark stone, washed from above
    P('y', A[2] + .5, A[0], B[1], 1, M.stone, 120, 240);
    for (let x = A[0] + 90; x < B[1] - 40; x += 120) K.face('y', A[2] + 1.2, x - 55, x + 55, z0 + 60, zc, 1, M.scallop, 110, H - 60);
    // the mailbox wall (on the safe-room wall): bronze doors in an oak frame
    P('x', B[1] - .5, B[2], B[3], -1);
    K.box(B[1] - 42, B[1], B[2] + 10, B[3] - 10, z0, z0 + 12, M.charcoal);
    K.box(B[1] - 40, B[1], B[2] + 10, B[3] - 10, z0 + 12, z0 + 222, M.oakSolid);
    K.face('x', B[1] - 40.5, B[2] + 22, B[3] - 22, z0 + 30, z0 + 200, -1, M.mail, 120, 160);
    K.box(B[1] - 44, B[1] - 40, B[2] + 10, B[3] - 10, z0 + 204, z0 + 208, M.lamp);
    // the lift corridor: dark stone on the lift wall, plaster with a long bench and a painting opposite
    const front = [CORE[0]]; for (const l of lifts) front.push(l.c0 - 8, l.c1 + 8); front.push(CORE[1]);
    for (let i = 0; i < front.length; i += 2) if (front[i + 1] > front[i]) K.face('y', C[3] - .5, front[i], front[i + 1], z0, zc, -1, M.stone, 120, 240);
    for (const l of lifts) K.face('y', C[3] - .5, l.c0 - 8, l.c1 + 8, z0 + 222, zc, -1, M.stone, 120, 240);
    K.face('y', C[3] - .5, C[0], CORE[0], z0, zc, -1, M.plaster, 200, 200);
    P('y', C[2] + .5, B[1], C[1], 1); P('x', C[1] - .5, C[2], C[3], -1);
    const ax = (B[1] + C[1]) / 2;
    K.box(ax - 110, ax + 110, C[2], C[2] + 3, z0 + 125, z0 + 255, M.charcoal); K.face('y', C[2] + 3.5, ax - 106, ax + 106, z0 + 129, z0 + 251, 1, M.art, 212, 122);
    K.face('y', C[2] + 1.2, ax - 130, ax + 130, z0 + 60, zc, 1, M.scallop, 260, H - 60);
    K.box(ax - 150, ax + 150, C[2] + 2, C[2] + 44, z0 + 40, z0 + 46, M.oakSolid); K.box(ax - 150, ax + 150, C[2] + 2, C[2] + 44, z0 + 46, z0 + 54, M.leather);
    // the north wall of the hall (trash room, stairs): plaster, flush oak doors with bronze pulls, a console and a painting
    P('x', A[1] - .5, C[3], A[3], -1);
    for (const [a, b] of [[1030, 1166], [1302, 1410]]) {
      K.box(A[1] - 3, A[1], a - 4, b + 4, z0, z0 + 234, M.bronze); K.box(A[1] - 4, A[1] - 3, a, b, z0, z0 + 230, M.oakSolid);
      K.box(A[1] - 8, A[1] - 4, b - 14, b - 11, z0 + 90, z0 + 150, M.bronze);
    }
    const ay = (1450 + A[3]) / 2;
    K.box(A[1] - 3, A[1], ay - 120, ay + 120, z0 + 125, z0 + 255, M.charcoal); K.face('x', A[1] - 3.5, ay - 116, ay + 116, z0 + 129, z0 + 251, -1, M.art, 232, 122);
    K.face('x', A[1] - 1.2, ay - 140, ay + 140, z0 + 60, zc, -1, M.scallop, 280, H - 60);
    K.box(A[1] - 40, A[1], ay - 110, ay + 110, z0 + 74, z0 + 80, M.travSolid); K.box(A[1] - 36, A[1] - 4, ay - 100, ay + 100, z0 + 20, z0 + 74, M.oakSolid);
    F.vase(A[1] - 20, ay + 70, z0 + 80);
    // the street wall, the vestibule (oak slats), the doors
    P('y', A[3] - .5, A[0], V[0], -1); P('y', A[3] - .5, V[1], A[1], -1);
    K.face('x', V[0] + .5, V[2], V[3], z0, zc, 1, M.oak, 40, 80); K.face('x', V[1] - .5, V[2], V[3], z0, zc, -1, M.oak, 40, 80);
    K.floor(V[0] + 10, V[1] - 10, V[2] + 15, V[3] - 15, z0 + .8, M.mat);
    for (const y of [V[2] + 2, V[3] - 6]) {
      K.box(V[0], V[1], y, y + 4, z0 + 260, zc, M.bronze);
      K.box(V[0], V[0] + 5, y, y + 4, z0, z0 + 260, M.bronze); K.box(V[1] - 5, V[1], y, y + 4, z0, z0 + 260, M.bronze);
    }
    // lounge in the west bay, against the stone wall: a long sofa, two chairs, a travertine table, a rug, globes overhead
    const lx = (A[0] + B[1]) / 2 - 20;
    K.floor(lx - 190, lx + 190, A[2] + 25, A[2] + 315, z0 + .9, M.rug, 380, 290);
    F.sofa(lx - 140, lx + 140, A[2] + 30, A[2] + 122, z0, '+y');
    F.coffee(lx, A[2] + 190, z0); F.chair(lx - 95, A[2] + 268, z0, '-y'); F.chair(lx + 95, A[2] + 268, z0, '-y');
    F.side(lx + 175, A[2] + 70, z0); F.floorLamp(lx - 180, A[2] + 60, z0);
    F.pendants(lx, A[2] + 190, zc);
    F.olive(A[0] + 50, A[2] + 55, z0, 1.05);
    // along the oak wall: a floating bench with a leather pad, an olive tree by the doors
    K.box(A[0] + 2, A[0] + 46, 1050, 1600, z0 + 40, z0 + 46, M.oakSolid); K.box(A[0] + 4, A[0] + 44, 1060, 1590, z0 + 46, z0 + 54, M.leather);
    K.box(A[0] + 2, A[0] + 6, 1060, 1590, z0 + 30, z0 + 40, M.lamp);
    F.olive(A[0] + 45, A[3] - 55, z0, .95); F.olive(A[1] - 40, A[3] - 50, z0, .8);
    // ceiling: downlights with their pools of light on the floor
    const dl = [];
    for (let y = A[2] + 360; y < A[3] - 60; y += 170) dl.push([(A[0] + A[1]) / 2 + 30, y]);
    for (let x = B[1] + 40; x < C[1] - 40; x += 160) dl.push([x, (C[2] + C[3]) / 2]);
    dl.push([B[0] + 260, (B[2] + B[3]) / 2]);
    for (const [x, y] of dl) {
      K.cyl(x, y, 6, 6, zc - .5, zc, M.lamp, 20); K.cyl(x, y, 8, 8, zc - .2, zc, M.bronze, 20);
      K.floor(x - 85, x + 85, y - 85, y + 85, z0 + 1.2, M.pool, 170, 170);
    }
    return M;
  }

  /* the floor lobby on the typical floor: the same finishes, laid over the existing walls */
  function floorLobby(env) {
    const { THREE } = env; THREE_ = THREE;
    const M = materials(THREE), K = kit(env), F = furniture(K, M), H = env.H;
    // the lift wall in dark stone, between and over the lift portals
    const xs = [1167]; for (const [a, b] of env.portals) xs.push(a - 8, b + 8); xs.push(1957);
    for (let i = 0; i < xs.length; i += 2) if (xs[i + 1] > xs[i]) K.face('y', 921.5, xs[i], xs[i + 1], 0, H, -1, M.stone, 120, 240);
    for (const [a, b] of env.portals) K.face('y', 921.5, a - 8, b + 8, 230, H, -1, M.stone, 120, 240);
    // opposite the lifts: oak slats washed from a cove, a long bench
    K.face('y', 717.5, 1167, 1957, 0, H, 1, M.oak, 40, 80);
    K.face('y', 718.2, 1167, 1957, H * .25, H, 1, M.wash, 100, H * .75);
    K.box(1167, 1957, 717, 735, H - 10, H, M.ceil); K.box(1167, 1957, 733, 735, H - 12, H - 10, M.lamp);
    K.box(1300, 1820, 718, 760, 40, 46, M.oakSolid); K.box(1302, 1818, 720, 758, 46, 54, M.leather);
    F.olive(1205, 760, 0, .7); F.olive(1920, 760, 0, .7);
    // pools of light under the downlights
    for (const [x, y] of env.downlights) K.floor(x - 70, x + 70, y - 70, y + 70, .8, M.pool, 140, 140);
    return M;
  }

  return { textures, materials, kit, groundLobby, floorLobby };
})();
