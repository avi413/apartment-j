/* The person who walks through the flat: a skinned figure (lib/avatar-man.js / lib/avatar-woman.js, loaded on first use)
   with three motion loops - standing, walking, walking fast - blended by speed. The step follows the distance covered,
   so the feet do not slide. Units: the group is in metres, the figure's data in centimetres. */
window.AVATAR = (function () {
  'use strict';
  const files = {};
  const need = name => files[name] || (files[name] = new Promise((ok, no) => {
    if (window.AVATARS && AVATARS[name]) return ok(AVATARS[name]);
    const s = document.createElement('script'); s.src = `lib/avatar-${name}.js`;
    s.onload = () => ok(AVATARS[name]); s.onerror = () => { delete files[name]; no(new Error('avatar ' + name)); };
    document.head.append(s);
  }));
  const texture = (THREE, url, srgb) => new Promise((ok, no) => new THREE.TextureLoader().load(url, t => { if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; ok(t); }, undefined, no));

  async function create(THREE, name) {
    const D = await need(name), raw = atob(D.bin), bytes = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
    const arr = (T, k) => new T(bytes.buffer, D.off[k][0], D.off[k][1]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr(Float32Array, 'pos'), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(arr(Int8Array, 'nor'), 4, true));
    geo.setAttribute('uv', new THREE.BufferAttribute(arr(Float32Array, 'uv'), 2));
    geo.setAttribute('skinIndex', new THREE.BufferAttribute(arr(Uint8Array, 'si'), 4));
    geo.setAttribute('skinWeight', new THREE.BufferAttribute(arr(Uint8Array, 'sw'), 4, true));
    geo.setIndex(new THREE.BufferAttribute(arr(Uint16Array, 'idx'), 1));
    let o = 0; D.groups.forEach((n, i) => { geo.addGroup(o, n, i); o += n; });
    const [body, head, bodyN, headN, hair] = await Promise.all([texture(THREE, D.tex.body, 1), texture(THREE, D.tex.head, 1), texture(THREE, D.tex.bodyN), texture(THREE, D.tex.headN), texture(THREE, D.tex.hair, 1)]);
    const ns = new THREE.Vector2(.9, .9);
    const mats = [
      new THREE.MeshStandardMaterial({ map: body, normalMap: bodyN, normalScale: ns, roughness: .86 }),
      new THREE.MeshStandardMaterial({ map: head, normalMap: headN, normalScale: ns, roughness: .62 }),
      new THREE.MeshStandardMaterial({ map: hair, alphaTest: .35, side: THREE.DoubleSide, roughness: .7 }),
    ];
    const bones = D.bones.map(b => { const n = new THREE.Bone(); n.name = b.n; n.position.fromArray(b.t); n.quaternion.fromArray(b.q); return n; });
    const inner = new THREE.Group(); inner.scale.setScalar(.01);
    D.bones.forEach((b, i) => (b.p < 0 ? inner : bones[b.p]).add(bones[i]));
    const group = new THREE.Group(); group.add(inner);
    const rig = new THREE.Group(); D.bones.forEach((b, i) => { if (b.p < 0) rig.add(bones[i]); });   // inverse binds in the figure's own space (cm)
    rig.updateMatrixWorld(true);
    const skel = new THREE.Skeleton(bones);
    D.bones.forEach((b, i) => { if (b.p < 0) inner.add(bones[i]); });
    const mesh = new THREE.SkinnedMesh(geo, mats);
    mesh.bindMode = 'attached'; inner.add(mesh); mesh.bind(skel, new THREE.Matrix4());
    mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;

    const clip = k => ({ ...D.clips[k], q: arr(Int16Array, 'q_' + k), r: arr(Float32Array, 'r_' + k) });
    const C = { idle: clip('idle'), walk: clip('walk'), fast: clip('fast') }, nb = bones.length;
    const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), acc = bones.map(() => new THREE.Quaternion()), root = new THREE.Vector3();
    const st = { idle: 0, step: 0, speed: 0 };
    function add(c, ph, w, total) {   // pose of a loop at phase ph (0..1), blended in with weight w
      if (w < 1e-3) return total;
      const f = (ph % 1) * (c.n - 1), i = Math.floor(f), j = Math.min(c.n - 1, i + 1), k = f - i, t = w / (total + w);
      for (let b = 0; b < nb; b++) {
        qa.fromArray(c.q, (i * nb + b) * 4).normalize(); qb.fromArray(c.q, (j * nb + b) * 4).normalize(); qa.slerp(qb, k);
        if (total) acc[b].slerp(qa, t); else acc[b].copy(qa);
      }
      for (let a = 0; a < 3; a++) { const v = c.r[i * 3 + a] * (1 - k) + c.r[j * 3 + a] * k; root.setComponent(a, total ? root.getComponent(a) * (1 - t) + v * t : v); }
      return total + w;
    }
    function update(dt, cmps) {   // cmps: ground speed in cm/s
      st.speed += (cmps - st.speed) * Math.min(1, dt * 9); if (st.speed < 1) st.speed = 0;
      const v = st.speed, vw = C.walk.stride / C.walk.dur, vf = C.fast.stride / C.fast.dur;
      const move = Math.min(1, v / (vw * .6)), fast = Math.max(0, Math.min(1, (v - vw * 1.15) / (vf * 1.25 - vw * 1.15)));
      const stride = C.walk.stride * (1 - fast) + C.fast.stride * fast;
      st.idle = (st.idle + dt / C.idle.dur) % 1; st.step = (st.step + cmps * dt / stride) % 1;
      let n = add(C.idle, st.idle, 1 - move, 0); n = add(C.walk, st.step, move * (1 - fast), n); add(C.fast, st.step, move * fast, n);
      for (let b = 0; b < nb; b++) bones[b].quaternion.copy(acc[b]);
      bones[0].position.copy(root);
    }
    update(0, 0);
    return { group, mesh, mats, update, state: st, dispose() { geo.dispose(); mats.forEach(m => { m.map && m.map.dispose(); m.normalMap && m.normalMap.dispose(); m.dispose(); }); } };
  }
  return { create };
})();
