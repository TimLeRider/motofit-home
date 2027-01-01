import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { POSES } from './poses'

const V = THREE.Vector3
function parse(pose: string, front: boolean) {
  const p = pose.split(' ').map(s => s.split(',').map(n => +n / 10))
  if (p.length === 7) p.push(...p.slice(3))
  const [head, chest, hip, e1, h1, k1, f1, e2, h2, k2, f2] = p
  const v = (a: number[], z = 0) => new V(a[0], a[1], front ? 0 : z)
  // 0 tête, 1 buste, 2 bassin, puis par côté : épaule, coude, main, hanche, genou, pied
  return [v(head), v(chest), v(hip),
    v(chest, .22), v(e1, .27), v(h1, .25), v(hip, .14), v(k1, .17), v(f1, .17),
    v(chest, -.22), v(e2, -.27), v(h2, -.25), v(hip, -.14), v(k2, -.17), v(f2, -.17)]
}
const BONES = [[0, 1], [1, 2], ...[3, 9].flatMap(o => [[1, o], [o, o + 1], [o + 1, o + 2], [2, o + 3], [o + 3, o + 4], [o + 4, o + 5]])]

export default function Mannequin({ name, mirror, paused }: { name: string; mirror?: boolean; paused?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const stop = useRef(paused)
  stop.current = paused
  useEffect(() => {
    const row = POSES.split('\n').map(l => l.split('|')).find(r => r[0] === name)
    const el = box.current
    if (!row || !el) return
    const a = parse(row[2], row[1] === '1'), b = parse(row[3], row[1] === '1')
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    renderer.setSize(el.clientWidth, el.clientHeight)
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene(), body = new THREE.Group()
    body.scale.z = mirror ? -1 : 1
    scene.add(body, new THREE.HemisphereLight(0xffffff, 0x8890a0, 2.6))
    const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(2, 4, 3); scene.add(sun)
    const floor = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.MeshBasicMaterial({ color: 0xdfe3ea }))
    floor.rotation.x = -Math.PI / 2; floor.position.y = -.05; scene.add(floor)
    const mat = (c: number) => new THREE.MeshStandardMaterial({ color: c, roughness: .55 })
    const navy = mat(0x1c2940), orange = mat(0xf04a23)
    const ball = new THREE.SphereGeometry(1, 20, 16), tube = new THREE.CylinderGeometry(1, 1, 1, 14)
    const joints = a.map((_, i) => {
      const m = new THREE.Mesh(ball, i >= 3 && i < 9 ? orange : navy)
      m.scale.setScalar(i === 0 ? .15 : i < 3 ? .11 : .07); body.add(m); return m
    })
    const bones = BONES.map(([, to]) => {
      const m = new THREE.Mesh(tube, to >= 3 && to < 9 ? orange : navy); body.add(m); return m
    })
    const camera = new THREE.PerspectiveCamera(35, el.clientWidth / el.clientHeight, .1, 20)
    camera.position.set(1.3, 1.5, 4.3)
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.target.set(0, .8, 0); controls.enableZoom = false; controls.enablePan = false; controls.update()
    const up = new V(0, 1, 0), dir = new V()
    let time = 0, last = performance.now()
    renderer.setAnimationLoop(now => {
      if (!stop.current) time += Math.min(now - last, 100)
      last = now
      const t = (1 - Math.cos(time / 550)) / 2
      joints.forEach((j, i) => j.position.lerpVectors(a[i], b[i], t))
      bones.forEach((bone, n) => {
        const [i, j] = BONES[n], p = joints[i].position, q = joints[j].position, thick = n < 2 ? .11 : .055
        dir.subVectors(q, p)
        bone.scale.set(thick, dir.length(), thick)
        bone.position.addVectors(p, q).multiplyScalar(.5)
        bone.quaternion.setFromUnitVectors(up, dir.normalize())
      })
      if (name === 'Ouvre-ferme mains') [5, 11].forEach(i => joints[i].scale.setScalar(.05 + .06 * ((1 + Math.sin(time / 90)) / 2)))
      renderer.render(scene, camera)
    })
    return () => {
      renderer.setAnimationLoop(null); controls.dispose(); renderer.dispose(); renderer.forceContextLoss()
      ball.dispose(); tube.dispose(); renderer.domElement.remove()
    }
  }, [name, mirror])
  return <div className="stage" ref={box} role="img" aria-label={`Animation : ${name}`} />
}
