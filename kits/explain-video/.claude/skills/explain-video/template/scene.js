import * as THREE from 'three'
const W = 1080, H = 1920, FPS = 24
const clamp = (v) => Math.min(1, Math.max(0, v))
const ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v) }
const rnd = (i) => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x) } // 毎回同じ乱数

export function createScene(times) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  r.setSize(W, H); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap
  const s = new THREE.Scene()
  s.background = new THREE.Color('#cfe3ea'); s.fog = new THREE.Fog('#cfe3ea', 16, 34)
  const cam = new THREE.PerspectiveCamera(38, W / H, 0.1, 60)
  const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 })
  const add = (g, m, x, y, z, p = s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o }
  s.add(new THREE.HemisphereLight('#eaf6ff', '#8a7a63', 1.5))
  const sunL = new THREE.DirectionalLight('#fff1d6', 2.6); sunL.position.set(-5, 9, 5); sunL.castShadow = true
  sunL.shadow.mapSize.set(2048, 2048); Object.assign(sunL.shadow.camera, { left: -7, right: 7, top: 9, bottom: -7 }); s.add(sunL)

  // 海・砂浜・山・木
  const seaG = new THREE.PlaneGeometry(40, 40, 90, 90); seaG.rotateX(-Math.PI / 2)
  const sea = add(seaG, new THREE.MeshStandardMaterial({ color: '#3f8fa6', roughness: 0.55, flatShading: true }), 0, 0, 0); sea.castShadow = false
  const base = seaG.attributes.position.array.slice()
  add(new THREE.CylinderGeometry(2.5, 3.1, 0.7, 40), mat('#d9c08f'), 1.7, 0.05, -2.4)
  add(new THREE.ConeGeometry(1.7, 2.7, 9), mat('#6f8f5c'), 2.1, 1.7, -3)
  add(new THREE.ConeGeometry(1.1, 1.8, 8), mat('#82a26a'), 0.7, 1.25, -2.7)
  for (let i = 0; i < 9; i++) { const x = 0.3 + rnd(i) * 2.8, z = -1.4 + rnd(i + 40) * 0.8, k = 0.7 + rnd(i + 9) * 0.5
    add(new THREE.CylinderGeometry(0.035, 0.05, 0.3 * k, 6), mat('#7a5a3e'), x, 0.5, z); add(new THREE.ConeGeometry(0.19 * k, 0.55 * k, 7), mat('#4f7a4c'), x, 0.8, z) }

  const sunM = new THREE.MeshBasicMaterial({ color: '#ffd27a', fog: false }); const sun = add(new THREE.SphereGeometry(0.85, 32, 32), sunM, -1.9, 0, -5); sun.castShadow = false
  const vapM = new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0, roughness: 1 })
  const vap = [...Array(70)].map((_, i) => { const o = add(new THREE.SphereGeometry(0.03 + rnd(i) * 0.035, 10, 10), vapM, 0, 0, 0); o.castShadow = false; return o })
  const cloud = new THREE.Group(); s.add(cloud); const clM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: '#7d8f9a', emissiveIntensity: 0.45 })
  for (let i = 0; i < 18; i++) { const a = rnd(i) * 6.28, q = Math.sqrt(rnd(i + 20)); add(new THREE.SphereGeometry(0.42 + (1 - q) * 0.5, 20, 16), clM, Math.cos(a) * q * 1.75, rnd(i + 60) * 0.4 + (1 - q) * 0.3, Math.sin(a) * q * 0.8, cloud) }
  const rainM = new THREE.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, opacity: 0 })
  const rain = [...Array(130)].map(() => { const o = add(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), rainM, 0, 0, 0); o.castShadow = o.receiveShadow = false; return o })

  const at = Object.fromEntries(times.map((v) => [v.scene, v.from])) // 場面の始まり（秒）
  return { canvas: r.domElement, draw(frame) {
    const t = frame / FPS, since = (n) => t - at[n]
    const a = seaG.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, Math.sin(base[i * 3] * 1.3 + t * 1.5) * 0.05 + Math.cos(base[i * 3 + 2] * 1.7 + t * 1.1) * 0.05); a.needsUpdate = true
    const up = ease(since('sun') / 1.6), cl = ease((since('cloud') - 0.2) / 2.2), wet = ease(since('rain') / 1.2)
    sun.position.y = 4.4 + up * 0.8; sun.scale.setScalar(Math.max(up, 0.001))
    sunL.intensity = 1.7 + up * 1.1 - wet * 1.5
    s.background.set('#cfe3ea').lerp(new THREE.Color('#9fb0b8'), wet); s.fog.color.copy(s.background)
    vapM.opacity = ease(since('vapor') / 0.8) * 0.7 * (1 - cl)
    vap.forEach((o, i) => { const p = (rnd(i) + Math.max(0, since('vapor')) * (0.16 + rnd(i + 5) * 0.08)) % 1; o.position.set(-2 + rnd(i + 70) * 2.6 + Math.sin(t + i) * 0.12 + p * 0.5, p * 4.4, 0.6 - rnd(i + 30) * 2) })
    cloud.visible = cl > 0.001; cloud.scale.setScalar(Math.max(cl, 0.001)); cloud.position.set(0.1 + wet * 0.8, 4.5, -1.7)
    clM.color.set('#ffffff').lerp(new THREE.Color('#8d9aa3'), wet)
    rainM.opacity = wet * 0.8
    rain.forEach((o, i) => { const p = (rnd(i) + t * (1.3 + rnd(i + 8) * 0.3)) % 1; o.position.set(cloud.position.x + (rnd(i + 50) - 0.5) * 3.2, 4.3 - p * 4.2, -1.7 + (rnd(i + 90) - 0.5) * 1.4) })
    const c = 0.35 + t * 0.018; cam.position.set(Math.sin(c) * 13.2 - 1.2, 4.4 - up * 0.5, Math.cos(c) * 13.2); cam.lookAt(0.75, 2.5, -1.4)
    r.render(s, cam)
  } }
}
