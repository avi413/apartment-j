/* The tower around the flat: built from the developer plans (Hankin St., Holon, 28.04.2025) by lib/building-data.js.
   Everything here is in the flat's own plan frame (cm): world = ((x-OX)*S, height, (y-OY)*S).
   The facade is schematic (a window grid), the outlines, balconies and storey heights follow the plans;
   the ground-floor lobby is drawn from the plan's circulation, not from its walls. */
window.TOWER = (() => {
  const FLOOR = 3.45, F1 = -25 * FLOOR, BAY = 3.4;      // m: typical storey (from the developer's section: roof +103.5 m, 27 storeys), level of floor 1 (floor 26 lands on y = 0)
  const fy = n => F1 + (n - 1) * FLOOR;
  // Ground floor, from the developer's ground-floor plan (1:200): the residents' lobby is an L — a hall along the street wall and a mailbox strip in front of the four lifts.
  // Measured off the plan: the hall runs 3.0 m wide and 14.5 m from the Hankin St. doors west to the end wall; at its west end a 4.5 x 3.0 m
  // bay (mailboxes, against the safe room) and, past it, the 2.3 m corridor in front of the four lifts. The trash room and the stairs are not lobby.
  const HALL = [[492, 791, 404, 1859], [791, 1240, 404, 704], [791, 1934, 704, 934]];   // walkable rectangles (cm): hall, west bay, lift corridor
  const LOBBY = { x0: 492, x1: 1934, y0: 404, y1: 1859 };   // bounding box (for the map)
  const CORE = [1170, 1920, 930, 1520];                     // lift core, not walkable
  // Compass, from the developer's ground-floor plan (sheet: up = plan +x, right = plan +y): plan +x is NORTH (Ha-Histadrut St.),
  // +y is EAST (Hankin St., residents' entrance), -y is WEST (Dganya St., offices; the balconies face this way), -x is SOUTH (car-park ramp).
  const VEST = { x0: 546, x1: 710, y0: 1859, y1: 1971 };    // residents' entrance from Hankin St. (east face, plan +y): a short vestibule into the hall
  const RAMP = { x0: -532, x1: 228, y0: -2600, y1: 1971, depth: 6.6 };   // car-park ramp along the south face: in from Dganya St. (west), down toward Hankin St. to -6.6 m; two lanes, truck clearance
  const PODIUM = { x0: 228, x1: 2727, y0: -2450, y1: 1971 };
  const SITE = [-1200, 3400, -3200, 3700];
  const inRect = (x, y, [a, b, c, d]) => x >= a && x <= b && y >= c && y <= d;

  function build(env) {
    const { THREE, scene, OX, OY, S, M, DATA, GROUND_Y, outdoor } = env;
    const W = (x, y) => [(x - OX) * S, (y - OY) * S];
    const root = new THREE.Group(); root.name = 'tower'; scene.add(root);
    const lobby = new THREE.Group(); lobby.name = 'lobby'; scene.add(lobby);
    const mats = [], nightMats = [];
    const reg = (m, night) => { outdoor.push(m); mats.push(m); if (night) nightMats.push(night); return m; };
    const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

    /* ---------- textures ---------- */
    const tex = (c, rx = 1, ry = 1) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    function facadeTex(kind) {
      const nx = kind === 'shop' ? 8 : 8, ny = kind === 'shop' ? 1 : 4, cw = 128, ch = 128;
      const mk = lit => {
        const c = document.createElement('canvas'); c.width = nx * cw; c.height = ny * ch; const g = c.getContext('2d');
        g.fillStyle = lit ? '#000' : kind === 'shop' ? '#3d474b' : '#ece8df'; g.fillRect(0, 0, c.width, c.height);
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const X = i * cw, Y = j * ch;     // canvas y grows downward; the slab strip is the bottom of each storey
          if (kind === 'shop') {
            if (lit) { if (rnd() < .7) { g.fillStyle = '#ffd9a0'; g.fillRect(X + 6, Y + 8, cw - 12, ch - 20); } continue; }
            g.fillStyle = '#6f8a93'; g.fillRect(X + 4, Y + 6, cw - 8, ch - 18);
            g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(X + 4, Y + 6, cw - 8, 26);
            g.fillStyle = '#2d3436'; g.fillRect(X, Y, 4, ch); g.fillRect(X, Y + ch - 12, cw, 12); g.fillRect(X, Y, cw, 6);
            continue;
          }
          const ww = cw * (rnd() < .25 ? .46 : .27), wx = X + (cw - ww) / 2 + (rnd() - .5) * cw * .1, wy = Y + ch * .2, wh = ch * (rnd() < .2 ? .36 : .5);
          if (lit) { if (rnd() < .3) { const k = 170 + rnd() * 70; g.fillStyle = `rgb(255,${k * .86 | 0},${k * .5 | 0})`; g.fillRect(wx, wy, ww, wh); } continue; }
          g.fillStyle = 'rgba(120,110,95,.10)'; g.fillRect(X, Y + ch - 5, cw, 2);            // slab joint in the stone
          g.fillStyle = '#d9d3c6'; g.fillRect(wx - 2, wy - 2, ww + 4, wh + 4);                // reveal
          g.fillStyle = rnd() < .5 ? '#3f464a' : '#59534a'; g.fillRect(wx, wy, ww, wh);       // dark glazing
          g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(wx, wy, ww, wh * .25);
          g.fillStyle = '#e8e4da'; g.fillRect(wx + ww / 2 - 1, wy, 2, wh);
        }
        return tex(c);
      };
      return { map: mk(false), emi: mk(true), nx, ny };
    }
    const FT = facadeTex('tower'), ST = facadeTex('shop');
    const matFacade = reg(new THREE.MeshStandardMaterial({ map: FT.map, emissiveMap: FT.emi, emissive: 0xffffff, emissiveIntensity: 0, roughness: .8, side: THREE.DoubleSide }), 1);
    const matShop = reg(new THREE.MeshStandardMaterial({ map: ST.map, emissiveMap: ST.emi, emissive: 0xffffff, emissiveIntensity: 0, roughness: .35, metalness: .15, side: THREE.DoubleSide }), 1);
    const matConc = reg(new THREE.MeshStandardMaterial({ color: 0xf3f0ea, roughness: .85, side: THREE.DoubleSide }));
    const matDark = reg(new THREE.MeshStandardMaterial({ color: 0x353b3e, roughness: .7, side: THREE.DoubleSide }));
    const matBack = reg(new THREE.MeshStandardMaterial({ color: 0x2b3134, emissive: 0xffc98a, emissiveIntensity: 0, roughness: .9 }), 1);
    const matGlass = reg(new THREE.MeshStandardMaterial({ color: 0xb9d4dc, roughness: .08, metalness: .2, transparent: true, opacity: .26, depthWrite: false, side: THREE.DoubleSide }));
    const matRail = reg(new THREE.MeshStandardMaterial({ color: 0xdfe3e4, roughness: .4, metalness: .6, side: THREE.DoubleSide }));
    const matRoof = reg(new THREE.MeshStandardMaterial({ color: 0xb8b4aa, roughness: 1, side: THREE.DoubleSide }));
    const matSolar = reg(new THREE.MeshStandardMaterial({ color: 0x1d2a3d, roughness: .25, metalness: .6 }));
    const matAsph = reg(new THREE.MeshStandardMaterial({ color: 0x3a3d3f, roughness: .95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
    const matPave = reg(new THREE.MeshStandardMaterial({ color: 0x8f8b84, roughness: .9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    const matLine = reg(new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: .8, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }));
    const matGreen = reg(new THREE.MeshStandardMaterial({ color: 0x4f6b3f, roughness: 1, flatShading: true }));
    const matTrunk = reg(new THREE.MeshStandardMaterial({ color: 0x6a5a48, roughness: 1 }));
    const matLamp = reg(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff0cf, emissiveIntensity: 0 }), 1);

    /* ---------- geometry helpers (cm polygons -> world) ---------- */
    const area2 = pts => { let a = 0; for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length]; a += x0 * z1 - x1 * z0; } return a; };
    function walls(poly, y0, y1, { uvx = BAY, uvy = FLOOR, ny = 4, nx = 8, flip = false } = {}) {
      const pts = poly.map(([x, y]) => W(x, y)), ccw = area2(pts) > 0, pos = [], nor = [], uv = [], idx = [];
      let u = 0;
      for (let i = 0; i < pts.length; i++) {
        const [ax, az] = pts[i], [bx, bz] = pts[(i + 1) % pts.length], dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz);
        if (len < 1e-4) continue;
        let nxn = dz / len, nzn = -dx / len; if (!ccw) { nxn = -nxn; nzn = -nzn; }
        const k = pos.length / 3, v1 = (y1 - y0) / (uvy * ny), u0 = u / (uvx * nx), u1 = (u + len) / (uvx * nx);
        pos.push(ax, y0, az, bx, y0, bz, bx, y1, bz, ax, y1, az);
        for (let j = 0; j < 4; j++) nor.push(nxn, 0, nzn);
        uv.push(u0, 0, u1, 0, u1, v1, u0, v1);
        idx.push(k, k + 1, k + 2, k, k + 2, k + 3); u += len;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
    }
    function cap(poly, y) {
      const pts = poly.map(([x, yy]) => W(x, yy)), v2 = pts.map(([x, z]) => new THREE.Vector2(x, z));
      const tri = THREE.ShapeUtils.triangulateShape(v2, []), pos = [], nor = [];
      for (const p of pts) { pos.push(p[0], y, p[1]); nor.push(0, 1, 0); }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setIndex(tri.flat()); return g;
    }
    function ribbon(edges, y0, h) {   // a vertical strip along each free edge: [x0,y0,x1,y1] in cm
      const pos = [], nor = [], idx = [];
      for (const [x0, yy0, x1, yy1] of edges) {
        const [ax, az] = W(x0, yy0), [bx, bz] = W(x1, yy1), dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, k = pos.length / 3;
        pos.push(ax, y0, az, bx, y0, bz, bx, y0 + h, bz, ax, y0 + h, az); for (let j = 0; j < 4; j++) nor.push(dz / l, 0, -dx / l);
        idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
    }
    const edgesOf = poly => poly.map((p, i) => [p[0], p[1], poly[(i + 1) % poly.length][0], poly[(i + 1) % poly.length][1]]);
    const add = (g, mat, parent = root, shadow = false) => { const m = new THREE.Mesh(g, mat); m.castShadow = shadow; m.receiveShadow = false; parent.add(m); return m; };
    const wbox = (parent, x0, x1, y0, y1, z0, z1, mat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry((x1 - x0) * S, (z1 - z0) * S, (y1 - y0) * S), mat);
      m.position.set(((x0 + x1) / 2 - OX) * S, (z0 + z1) / 2 * S, ((y0 + y1) / 2 - OY) * S); parent.add(m); return m;
    };

    /* ---------- the tower: storey bands, balconies, roof ---------- */
    const bands = DATA.bands;
    for (const b of bands) {
      const last = b.top ? b.b - 1 : b.b;                       // the top storey of the flat's band is built apart (the flat itself fills it)
      const y0 = fy(b.a), y1 = fy(last) + FLOOR - .02;
      for (const poly of b.mass) { add(walls(poly, y0, y1), matFacade); if (!b.top) add(cap(poly, y1), matRoof); }
      // the rest of the flat's own storey: only its outside edges are facade; edges inside the outline (the core, the corridors) are interior walls
      const outer = (x, y) => x < 40 || x > 2670 || y < 40 || y > 2190;
      if (b.top) for (const poly of b.top.mass) poly.forEach((p, i) => {
        const q = poly[(i + 1) % poly.length];
        if (outer(...p) || outer(...q)) add(walls([p, q, [q[0] + .01, q[1] + .01]], fy(b.b), fy(b.b) + FLOOR - .02), matFacade);
      });
      const balc = (list, floors) => {
        for (const { p, e } of list) {
          const slab = new THREE.BufferGeometry(), gs = [walls(p, -.2, 0, { uvx: 1, uvy: 1, ny: 1, nx: 1 }), cap(p, 0), cap(p, -.2)];
          // merge the three parts into one geometry
          const pos = [], nor = [], uv = [], ix = []; let off = 0;
          for (const g of gs) {
            const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, I = g.index.array;
            for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); uv.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0); }
            for (const i of I) ix.push(i + off); off += P.count;
          }
          slab.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); slab.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
          slab.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); slab.setIndex(ix);
          const rg = ribbon(e, 0, 1.05), hg = ribbon(e, 1.0, .08);
          const n = floors.length;
          for (const [g, mat] of [[slab, matConc], [rg, matGlass], [hg, matRail]]) {
            const im = new THREE.InstancedMesh(g, mat, n), m4 = new THREE.Matrix4();
            floors.forEach((f, i) => im.setMatrixAt(i, m4.makeTranslation(0, fy(f), 0)));
            im.frustumCulled = false; root.add(im);
          }
        }
      };
      const fl = []; for (let f = b.a; f <= last; f++) fl.push(f);
      balc(b.bal, fl);
      if (b.top) balc(b.top.bal, [b.b]);
    }
    {   // roof
      const top = fy(28), R = DATA.roof;
      for (const poly of R.mass) { add(cap(poly, top), matRoof); add(ribbon(edgesOf(poly), top, 1.1), matConc); }
      const [rx0, ry0, rx1, ry1] = R.room[0]; wbox(root, rx0, rx1, ry0, ry1, top * 100, top * 100 + 375, matConc);
      const [sx0, sy0, sx1, sy1] = R.solar, n = Math.floor((sx1 - sx0) / 260), im = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, .06, (sy1 - sy0) * S), matSolar, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -.42));
      for (let i = 0; i < n; i++) im.setMatrixAt(i, m4.compose(new THREE.Vector3((sx0 + 130 + i * 260 - OX) * S, top + .55, ((sy0 + sy1) / 2 - OY) * S), q, new THREE.Vector3(1, 1, 1)));
      root.add(im);
    }

    /* ---------- the ground floor: podium with shopfronts, lobby entrance ---------- */
    const P = PODIUM, GH = F1 - GROUND_Y;           // podium height (m)
    const g0 = GROUND_Y + .08;                      // pavement level
    const podH = F1 - .02;
    const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const faceSeg = (ax, ay, bx, by, mat) => {
      const g = walls([[ax, ay], [bx, by], [bx + .01, by + .01]], g0, podH, { uvx: 4, uvy: GH, ny: 1, nx: 8 }); add(g, mat);
    };
    const Z0 = g0 * 100, Z3 = (g0 + 3.0) * 100, ZP = podH * 100;
    faceSeg(P.x0, P.y0, P.x1, P.y0, matShop); faceSeg(P.x1, P.y0, P.x1, P.y1, matShop); faceSeg(P.x0, P.y0, P.x0, P.y1, matShop);   // west, north, south faces
    faceSeg(P.x0, P.y1, 520, P.y1, matShop); faceSeg(520, P.y1, P.x0, P.y1, matShop); faceSeg(760, P.y1, P.x1, P.y1, matShop); faceSeg(P.x1, P.y1, 760, P.y1, matShop);   // east face, open at the entrance
    // residents' entrance on the east facade (Hankin St.), straight into the residents' lobby: an open doorway between glass panes, a lintel above
    wbox(root, 530, 560, P.y1 - 4, P.y1, Z0, Z3, matGlass);
    wbox(root, 720, 750, P.y1 - 4, P.y1, Z0, Z3, matGlass);
    wbox(root, 520, 760, P.y1 - 8, P.y1, Z3, ZP, matDark);
    wbox(root, 520, 530, P.y1 - 6, P.y1, Z0, ZP, matDark); wbox(root, 750, 760, P.y1 - 6, P.y1, Z0, ZP, matDark);
    // offices' entrance on the west facade (Dganya St.), into the low wing by the public lobby: closed glass doors
    wbox(root, 380, 780, P.y0, P.y0 + 4, Z0, Z3, matGlass);
    wbox(root, 370, 790, P.y0, P.y0 + 6, Z3, ZP, matDark);
    wbox(root, 370, 380, P.y0, P.y0 + 6, Z0, Z3, matDark); wbox(root, 780, 790, P.y0, P.y0 + 6, Z0, Z3, matDark); wbox(root, 575, 585, P.y0, P.y0 + 6, Z0, Z3, matDark);
    add(cap(rect(P.x0, P.x1, P.y0, P.y1), podH), matRoof);
    // the shops behind the glass: dark boxes that glow at night
    const back = (x0, x1, y0, y1) => wbox(root, x0 + 60, x1 - 60, y0 + 60, y1 - 60, Z0, ZP, matBack);
    back(P.x0, 492, P.y0, P.y1); back(492, 1170, P.y0, 394); back(800, 1170, 1520, P.y1);
    back(1170, 1940, P.y0, 730); back(1170, 1940, 1520, P.y1); back(1940, P.x1, P.y0, P.y1);
    // pavement, streets, kerbs.  Hankin St. runs north-south on the east (+y), Ha-Histadrut St. east-west on the north (+x), Dganya St. on the west (-y)
    const flat = (x0, x1, y0, y1, y, mat) => { const m = new THREE.Mesh(new THREE.PlaneGeometry((x1 - x0) * S, (y1 - y0) * S), mat); m.rotation.x = -Math.PI / 2; m.position.set(((x0 + x1) / 2 - OX) * S, y, ((y0 + y1) / 2 - OY) * S); m.receiveShadow = true; root.add(m); return m; };
    const R = RAMP;
    flat(SITE[0], R.x0, SITE[2], SITE[3], g0 - .02, matPave); flat(R.x1, SITE[1], SITE[2], SITE[3], g0 - .02, matPave);   // the site, with the ramp cut out
    flat(R.x0, R.x1, SITE[2], R.y0, g0 - .02, matPave); flat(R.x0, R.x1, R.y1, SITE[3], g0 - .02, matPave);
    flat(-6500, 9000, 2500, 3240, g0 - .005, matAsph);                       // Hankin St. (east), 7.4 m
    flat(3400, 4100, -9000, 6500, g0 - .005, matAsph);                       // Ha-Histadrut St. (north), 7 m
    flat(-6500, 9000, -4920, -2650, g0 - .025, matPave);                     // Dganya St. (west), 22.7 m between the parcel lines (parcel map): pavements ...
    flat(-6500, 9000, -4400, -3150, g0 - .006, matAsph);                     // ... and a 12.5 m carriageway
    for (let x = -3000; x < 6000; x += 600) if (x + 300 < 3400 || x > 4100) flat(x, x + 300, 2860, 2880, g0 + .003, matLine);
    for (let y = -6000; y < 6000; y += 600) if (y + 300 < 2500 || y > 3240) flat(3740, 3760, y, y + 300, g0 + .003, matLine);
    /* ---------- the car-park ramp (south): in from Dganya St. (west), down toward Hankin St. (east) to -6.6 m, two lanes, open to the sky; a garbage truck needs 4.5 m clear ---------- */
    {
      const zb = g0 - R.depth, ys = R.y0, ye = 1800;                            // slope from ys (street level) down to ye, then a level landing to the portal
      const zAt = y => y <= ys ? g0 : y >= ye ? zb : g0 + (zb - g0) * (y - ys) / (ye - ys);
      const quad = (pts, mat) => {                                               // pts: [x, y, z(m)] x4, double-sided material
        const g = new THREE.BufferGeometry(), pos = [];
        for (const i of [0, 1, 2, 0, 2, 3]) { const [x, y, z] = pts[i]; pos.push((x - OX) * S, z, (y - OY) * S); }
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
        g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2));
        const m = new THREE.Mesh(g, mat); m.receiveShadow = true; root.add(m); return m;
      };
      const rampFloor = reg(new THREE.MeshStandardMaterial({ color: 0x4a4d4f, roughness: .95, side: THREE.DoubleSide }));
      const wallC = reg(new THREE.MeshStandardMaterial({ color: 0xc9c4b9, roughness: .9, side: THREE.DoubleSide }));
      const stops = [R.y0, ye, R.y1], lx = (R.x0 + R.x1) / 2;
      for (let i = 0; i < 2; i++) {
        const ya = stops[i], yb = stops[i + 1];
        quad([[R.x0, ya, zAt(ya)], [R.x1, ya, zAt(ya)], [R.x1, yb, zAt(yb)], [R.x0, yb, zAt(yb)]], rampFloor);
        for (const x of [R.x0, R.x1]) quad([[x, ya, zAt(ya)], [x, yb, zAt(yb)], [x, yb, g0], [x, ya, g0]], wallC);     // retaining walls
        quad([[lx - 8, ya, zAt(ya) + .01], [lx + 8, ya, zAt(ya) + .01], [lx + 8, yb, zAt(yb) + .01], [lx - 8, yb, zAt(yb) + .01]], matLine);   // lane divider
      }
      flat(R.x0, R.x1, -3150, R.y0, g0 - .004, matAsph);                          // the driveway across the pavement from Dganya St.
      flat(lx - 8, lx + 8, -3150, R.y0, g0 + .003, matLine);
      wbox(root, R.x0 - 20, R.x0, R.y0, R.y1, Z0, Z0 + 110, wallC);              // parapet on the open (south) side
      // the portal into the car park at the foot of the ramp (east end, under the Hankin St. side): 6.6 m wide, 4.6 m clear for a garbage truck
      const zf = zb * 100, open = 460;
      wbox(root, R.x0, R.x1, R.y1, R.y1 + 25, zf + open, Z0, wallC);
      wbox(root, R.x0, R.x0 + 50, R.y1, R.y1 + 25, zf, zf + open, wallC); wbox(root, R.x1 - 50, R.x1, R.y1, R.y1 + 25, zf, zf + open, wallC);
      wbox(root, R.x0 + 50, R.x1 - 50, R.y1 + 25, R.y1 + 600, zf, zf + open, matBack);   // the dark car park beyond
      wbox(root, R.x0 + 50, R.x1 - 50, R.y1, R.y1 + 2, zf + open, zf + open + 40, matDark);  // clearance beam
    }
    // trees, lamps, cars
    const trees = [[300, 2380], [950, 2380], [1400, 2380], [1850, 2380], [2300, 2380], [2700, 2380], [-600, 3450], [200, 3450], [1000, 3450], [1800, 3450], [2600, 3450],
                   [3250, -2000], [3250, -1000], [3250, 0], [3250, 1000], [3250, 1900], [600, -2950], [1300, -2950], [2000, -2950], [2650, -2950], [-900, -1500], [-900, 0], [-900, 1500]];
    const tg = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), matGreen, trees.length), tk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .18, 1, 6), matTrunk, trees.length), m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion();
    trees.forEach(([x, y], i) => { const s = 2.1 + rnd() * .8, [wx, wz] = W(x, y); tg.setMatrixAt(i, m4.compose(new THREE.Vector3(wx, g0 + 3 + s * .7, wz), q0, new THREE.Vector3(s, s * 1.1, s))); tk.setMatrixAt(i, m4.compose(new THREE.Vector3(wx, g0 + 1.5, wz), q0, new THREE.Vector3(1, 3, 1))); });
    root.add(tg, tk);
    const lampsAt = []; for (let x = -400; x <= 2800; x += 800) lampsAt.push([x, 2450]), lampsAt.push([x + 300, 3290]);
    for (let y = -2400; y <= 2000; y += 900) lampsAt.push([3350, y]);
    const lp = new THREE.InstancedMesh(new THREE.CylinderGeometry(.05, .07, 7, 6), matDark, lampsAt.length), lh = new THREE.InstancedMesh(new THREE.SphereGeometry(.28, 8, 6), matLamp, lampsAt.length);
    lampsAt.forEach(([x, y], i) => { const [wx, wz] = W(x, y); lp.setMatrixAt(i, m4.makeTranslation(wx, g0 + 3.5, wz)); lh.setMatrixAt(i, m4.makeTranslation(wx, g0 + 7, wz)); });
    root.add(lp, lh);
    const cars = []; for (let i = 0; i < 12; i++) { const x = -2300 + i * 420 + (rnd() * 60 | 0); cars.push([x, 2610]); }   // parked along Hankin St.
    for (let i = 0; i < 6; i++) cars.push([-2100 + i * 800 + (rnd() * 80 | 0), 3100]);
    for (let i = cars.length; i--;) if (cars[i][1] === 2610 && Math.abs(cars[i][0] - 640) < 430) cars.splice(i, 1);   // no parking in front of the entrance
    const carAt = (x, y, m = 0) => cars.some(([a, b]) => Math.abs(x - a) < 220 + m && Math.abs(y - b) < 90 + m);
    const cb = new THREE.InstancedMesh(new THREE.BoxGeometry(1.8, .7, 4.4), new THREE.MeshStandardMaterial({ roughness: .4, metalness: .5 }), cars.length), cc = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, .55, 2.4), matGlass, cars.length);
    const pal = [0xb7bcc0, 0x2d3a4a, 0xa43a33, 0xe8e6e1, 0x2c2f31, 0x5d7a62], col = new THREE.Color(), q90 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2), one = new THREE.Vector3(1, 1, 1);
    cars.forEach(([x, y], i) => { const [wx, wz] = W(x, y); cb.setMatrixAt(i, m4.compose(new THREE.Vector3(wx, g0 + .55, wz), q90, one)); cc.setMatrixAt(i, m4.compose(new THREE.Vector3(wx, g0 + 1.15, wz), q90, one)); cb.setColorAt(i, col.setHex(pal[i % pal.length])); });
    root.add(cb, cc); reg(cb.material);
    /* ---------- the residents' lobby: walls in plaster, the design (lib/interiors.js) laid over them ---------- */
    const LH = 4.0, y00 = g0, cz0 = y00 * 100, lifts = env.LIFTS;
    const L = new THREE.MeshStandardMaterial({ color: 0xe8e0d3, roughness: .95, emissive: 0xe8e0d3, emissiveIntensity: .2 });
    const lbox = (x0, x1, y0, y1, z0, z1, mat) => wbox(lobby, x0, x1, y0, y1, z0, z1, mat);
    const [A, B, C] = HALL, wallH = [cz0, cz0 + LH * 100];
    lbox(A[0] - 10, A[0], A[2] - 10, A[3] + 10, ...wallH, L);                       // south wall of the hall
    lbox(A[0], B[1] + 10, A[2] - 10, A[2], ...wallH, L);                             // the end wall (west)
    lbox(B[1], B[1] + 10, B[2], C[2], ...wallH, L);                                  // the safe room's wall (mailboxes)
    lbox(B[1], C[1] + 10, C[2] - 10, C[2], ...wallH, L); lbox(C[1], C[1] + 10, C[2], C[3] + 12, ...wallH, L);
    lbox(A[1], CORE[0], C[3], C[3] + 10, ...wallH, L);                               // the trash room's wall
    lbox(A[1], A[1] + 10, C[3], A[3] + 10, ...wallH, L);                             // north wall of the hall (trash room, stairs)
    lbox(A[0], VEST.x0, A[3], A[3] + 10, ...wallH, L); lbox(VEST.x1, A[1], A[3], A[3] + 10, ...wallH, L);   // the street wall, open to the vestibule
    lbox(VEST.x0 - 10, VEST.x0, VEST.y0, VEST.y1, ...wallH, L); lbox(VEST.x1, VEST.x1 + 10, VEST.y0, VEST.y1, ...wallH, L);
    // lift core: front wall with four openings in bronze portals, side and back walls
    const front = [CORE[0]]; for (const l of lifts) front.push(l.c0, l.c1); front.push(CORE[1]);
    for (let i = 0; i < front.length; i += 2) if (front[i + 1] > front[i]) lbox(front[i], front[i + 1], 944, 956, cz0, cz0 + LH * 100, L);
    for (const l of lifts) lbox(l.c0, l.c1, 944, 956, cz0 + 222, cz0 + LH * 100, L);
    const BRZ = new THREE.MeshStandardMaterial({ color: 0x8d6b45, roughness: .32, metalness: .75, emissive: 0x8d6b45, emissiveIntensity: .1 });
    for (const l of lifts) { lbox(l.c0 - 8, l.c0, 932, 960, cz0, cz0 + 222, BRZ); lbox(l.c1, l.c1 + 8, 932, 960, cz0, cz0 + 222, BRZ); lbox(l.c0 - 8, l.c1 + 8, 932, 960, cz0 + 214, cz0 + 222, BRZ); lbox(l.c0, l.c1, 930, 960, cz0, cz0 + 1, BRZ); }
    lbox(CORE[0], CORE[0] + 20, 944, CORE[3], cz0, cz0 + LH * 100, L);
    lbox(CORE[0], CORE[1], CORE[3] - 20, CORE[3], cz0, cz0 + LH * 100, L);
    if (window.INTERIORS) INTERIORS.groundLobby({ THREE, OX, OY, S, parent: lobby, z0: cz0, H: LH * 100, A, B, C, V: [VEST.x0, VEST.x1, VEST.y0, VEST.y1], CORE, lifts });
    // the cars: same footprint as the flat's lift cars on the 26th floor, with their own sliding doors
    const gdoors = [];
    for (const l of lifts) {
      const x0 = l.x0, x1 = l.x1, y0 = 960, y1 = l.y1, t = 5, hh = l.h, z = cz0;
      lbox(x0 - t, x0, y0, y1 + t, z, z + hh + 25, M.carWall); lbox(x1, x1 + t, y0, y1 + t, z, z + hh + 25, M.carWall);
      lbox(x0 - t, x1 + t, y1, y1 + t, z, z + hh + 25, M.carGlass);
      lbox(x0, x1, y0, y1, z - 1, z + 1, M.carFloor); lbox(x0, x1, y0, y1, z + hh, z + hh + 8, M.carCeil);
      lbox((x0 + x1) / 2 - 30, (x0 + x1) / 2 + 30, (y0 + y1) / 2 - 30, (y0 + y1) / 2 + 30, z + hh - 2, z + hh, M.lobbyLight);
      lbox(x0, x0 + 3, (y0 + y1) / 2 - 8, (y0 + y1) / 2 + 8, z + 90, z + 110, M.inox);
      const cx = (l.c0 + l.c1) / 2, pw = (l.c1 - l.c0) / 2 + 2, leaves = [];
      for (const s of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(pw * S, hh * S, 2 * S), M.inox); p.position.set((cx + s * pw / 2 - OX) * S, (z + hh / 2) * S, (948 - OY) * S); lobby.add(p); leaves.push({ p, x: p.position.x, s });
      }
      gdoors.push({ name: `מעלית ${l.n}`, call: 'דלתות המעלית', kind: 'lift', ground: true, lift: l, leaves, t: 0, target: 0, rect: [l.c0, l.c1, 900, 944], mid: [cx, 930] });
    }
    const lamps = [];
    // signs over the two entrances
    const mkSign = (text, x, y, ry, h = 3.55) => {
      const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const g = cv.getContext('2d');
      g.fillStyle = '#2d3436'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#fff'; g.font = '600 46px Rubik, Assistant, sans-serif'; g.textAlign = 'center'; g.direction = 'rtl'; g.fillText(text, 256, 64);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.05), new THREE.MeshStandardMaterial({ map: tex(cv), roughness: .6 })); sg.position.set((x - OX) * S, g0 + h, (y - OY) * S); sg.rotation.y = ry; root.add(sg); reg(sg.material);
    };
    mkSign('חנקין · חולון', 640, P.y1 + 8, 0);                   // faces east, to Hankin St.
    mkSign('כניסה למשרדים', 580, P.y0 - 8, Math.PI);             // faces west, to Dganya St.
    mkSign('חניון · גובה מעבר 4.6 מ׳', (RAMP.x0 + RAMP.x1) / 2, RAMP.y1 - 2, Math.PI, -RAMP.depth + 5.3);   // over the car-park portal, facing the way down

    /* ---------- walkable zones and lift-door animation ---------- */
    const carOk = (x, y) => lifts.some(l => inRect(x, y, [l.x0 + 4, l.x1 - 4, 960, l.y1 - 4]) || inRect(x, y, [l.c0, l.c1, 944, 962]));
    const FURN = [[700, 1000, 420, 715], [492, 545, 1050, 1600], [748, 791, 1530, 1770], [492, 560, 1750, 1859], [735, 791, 1760, 1859], [492, 560, 404, 520], [1196, 1240, 414, 694], [1437, 1737, 704, 748]];   // the lounge, the bench, the console, trees, mailboxes (lib/interiors.js)
    const lobbyOk = (x, y) => carOk(x, y) || (HALL.some(r => inRect(x, y, r)) && !inRect(x, y, CORE) && !FURN.some(r => inRect(x, y, r))) || inRect(x, y, [VEST.x0, VEST.x1, VEST.y0 - 1, VEST.y1 + 1]);
    const free = (x, y) => inRect(x, y, SITE) && !inRect(x, y, [RAMP.x0, RAMP.x1, RAMP.y0, RAMP.y1]) && !carAt(x, y) && (!inRect(x, y, [P.x0, P.x1, P.y0, P.y1]) || lobbyOk(x, y));
    const RAD = 21, ring = [[0, 0], [RAD, 0], [-RAD, 0], [0, RAD], [0, -RAD], [RAD * .7, RAD * .7], [-RAD * .7, RAD * .7], [RAD * .7, -RAD * .7], [-RAD * .7, -RAD * .7]];
    const blockedAt = (x, y) => { for (const [a, b] of ring) if (!free(x + a, y + b)) return true; return false; };
    const where = (x, y) => carOk(x, y) ? 'מעלית' : lobbyOk(x, y) ? 'לובי הבניין' : y >= 2500 && y <= 3240 ? 'רחוב חנקין' : x >= 3400 && x <= 4100 ? 'רחוב ההסתדרות' : y <= -3150 ? 'רחוב דגניה' : y > P.y1 ? 'מדרכה · חנקין' : x > P.x1 ? 'מדרכה · ההסתדרות' : y < P.y0 ? 'מדרכה · דגניה' : x < RAMP.x0 ? 'ליד רמפת החניון' : 'מדרכה';
    function poseGround(d) {
      const half = (d.lift.c1 - d.lift.c0) / 2 + 1, k = d.t < .5 ? 2 * d.t * d.t : 1 - Math.pow(-2 * d.t + 2, 2) / 2;
      d.leaves.forEach(({ p, x, s }) => { p.position.x = x + s * half * k * S; });
    }
    function nightSet(v) {
      for (const m of nightMats) m.emissiveIntensity = m === matLamp ? Math.min(1, v * 2) : m === matBack ? v * .5 : v;
    }
    /* ---------- performance: a few hundred small meshes become a handful (one per material) ---------- */
    // Static meshes are baked into one geometry per material. Moving parts (lift leaves) and per-instance coloured sets (cars, trees) stay as they are.
    const keep = new Set(gdoors.flatMap(d => d.leaves.map(l => l.p)));
    function bake(group, parts) {
      group.updateMatrixWorld(true);
      const buckets = new Map(), drop = [], m4 = new THREE.Matrix4(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
      const put = (mesh, matrix) => {
        const g = mesh.geometry, pos = g.attributes.position; if (!pos || !g.attributes.normal) return false;
        const part = parts ? parts(mesh, matrix) : 0, key = mesh.material.uuid + '|' + part + '|' + (mesh.receiveShadow ? 1 : 0);
        let b = buckets.get(key); if (!b) buckets.set(key, b = { mat: mesh.material, part, rs: mesh.receiveShadow, pos: [], nor: [], uv: [], ix: [], n: 0 });
        nm.getNormalMatrix(matrix); const nor = g.attributes.normal, uv = g.attributes.uv;
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i).applyMatrix4(matrix); b.pos.push(v.x, v.y, v.z);
          v.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); b.nor.push(v.x, v.y, v.z);
          b.uv.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0);
        }
        if (g.index) for (const i of g.index.array) b.ix.push(i + b.n); else for (let i = 0; i < pos.count; i++) b.ix.push(i + b.n);
        b.n += pos.count; return true;
      };
      group.traverse(o => {
        if (!o.isMesh || keep.has(o) || o.castShadow || o.renderOrder || o.material.transparent || o.material.opacity < 1 || o.material.map || o.material.emissiveMap) return;
        if (o.isInstancedMesh) {
          if (o.instanceColor) return;
          let ok = true; const m = new THREE.Matrix4();
          for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); ok = put(o, m4.multiplyMatrices(o.matrixWorld, m)) && ok; }
          if (ok) drop.push(o);
        } else if (put(o, o.matrixWorld)) drop.push(o);
      });
      for (const o of drop) o.parent.remove(o);
      const out = [];
      for (const b of buckets.values()) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
        g.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2)); g.setIndex(b.n > 65535 ? new THREE.Uint32BufferAttribute(b.ix, 1) : new THREE.Uint16BufferAttribute(b.ix, 1));
        const mesh = new THREE.Mesh(g, b.mat); mesh.receiveShadow = b.rs; mesh.matrixAutoUpdate = false; out.push([b.part, mesh]);
      }
      return out;
    }
    // the tower above the podium goes into its own group so it can be hidden while the visitor is inside the lobby
    const upper = new THREE.Group(); upper.name = 'tower-upper'; scene.add(upper);
    const aboveDeck = (m, mat) => { const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); return mat.elements[13] + g.boundingBox.max.y > podH + .5 ? 1 : 0; };
    for (const [part, mesh] of bake(root, aboveDeck)) (part ? upper : root).add(mesh);
    for (const [, mesh] of bake(lobby, null)) lobby.add(mesh);
    return { root, upper, RAMP, lobby, gdoors, poseGround, blockedAt, carAt, free, where, setNight: nightSet, lamps, g0, LOBBY, HALL, VEST, CORE, PODIUM, SITE, levelBase: g0 * 100, fy };
  }
  return { build, FLOOR, F1, fy, LOBBY, CORE, PODIUM, SITE, RAMP };
})();
