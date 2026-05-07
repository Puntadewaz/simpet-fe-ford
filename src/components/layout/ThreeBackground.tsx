'use client'

import { useEffect, useRef } from "react"

interface Props {
  dark: boolean
}

export default function ThreeBackground({ dark }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    let animId = 0
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let renderer: any = null
    const mount = mountRef.current
    if (!mount) return

    async function setup() {
      const THREE = await import("three")
      if (!active || !mount) return

      const W = window.innerWidth
      const H = window.innerHeight

      const scene = new THREE.Scene()
      const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 0.1, 10)
      camera.position.z = 1

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false })
      renderer.setSize(W, H)
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))
      renderer.setClearColor(0x000000, 0)
      mount.appendChild(renderer.domElement)

      const N = 90
      const dotColor = dark ? 0x67e8f9 : 0x0891b2
      const lineColor = dark ? 0x22d3ee : 0x0891b2

      // Particle positions & velocities
      const pos = new Float32Array(N * 3)
      const vel: number[] = []
      for (let i = 0; i < N; i++) {
        pos[i * 3]     = (Math.random() - 0.5) * W
        pos[i * 3 + 1] = (Math.random() - 0.5) * H
        pos[i * 3 + 2] = 0
        vel.push((Math.random() - 0.5) * 0.35, (Math.random() - 0.5) * 0.35)
      }

      const dotGeo = new THREE.BufferGeometry()
      dotGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3))
      const dotMat = new THREE.PointsMaterial({
        color: dotColor,
        size: 2.5,
        transparent: true,
        opacity: dark ? 0.75 : 0.55,
        sizeAttenuation: false,
      })
      const dotsMesh = new THREE.Points(dotGeo, dotMat)
      scene.add(dotsMesh)

      // Line geometry pre-alloc
      const maxLines = (N * (N - 1)) / 2
      const linePos = new Float32Array(maxLines * 6)
      const lineGeo = new THREE.BufferGeometry()
      lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3))
      const lineMat = new THREE.LineBasicMaterial({
        color: lineColor,
        transparent: true,
        opacity: dark ? 0.14 : 0.09,
      })
      const linesMesh = new THREE.LineSegments(lineGeo, lineMat)
      scene.add(linesMesh)

      const MAX_DIST = Math.min(W, H) * 0.17

      function animate() {
        if (!active) return
        animId = requestAnimationFrame(animate)

        for (let i = 0; i < N; i++) {
          pos[i * 3]     += vel[i * 2]
          pos[i * 3 + 1] += vel[i * 2 + 1]
          if (pos[i * 3] >  W / 2 || pos[i * 3] < -W / 2) vel[i * 2]     *= -1
          if (pos[i * 3 + 1] >  H / 2 || pos[i * 3 + 1] < -H / 2) vel[i * 2 + 1] *= -1
        }

        let lp = 0
        for (let i = 0; i < N; i++) {
          for (let j = i + 1; j < N; j++) {
            const dx = pos[i * 3] - pos[j * 3]
            const dy = pos[i * 3 + 1] - pos[j * 3 + 1]
            if (Math.sqrt(dx * dx + dy * dy) < MAX_DIST) {
              linePos[lp++] = pos[i * 3];     linePos[lp++] = pos[i * 3 + 1]; linePos[lp++] = 0
              linePos[lp++] = pos[j * 3];     linePos[lp++] = pos[j * 3 + 1]; linePos[lp++] = 0
            }
          }
        }

        lineGeo.setDrawRange(0, lp / 3)
        dotGeo.attributes.position.needsUpdate  = true
        lineGeo.attributes.position.needsUpdate = true
        renderer.render(scene, camera)
      }

      animate()

      function onResize() {
        if (!renderer || !active) return
        const nW = window.innerWidth, nH = window.innerHeight
        camera.left = -nW / 2; camera.right  = nW / 2
        camera.top  =  nH / 2; camera.bottom = -nH / 2
        camera.updateProjectionMatrix()
        renderer.setSize(nW, nH)
      }
      window.addEventListener("resize", onResize)
      renderer._onResize = onResize
    }

    setup()

    return () => {
      active = false
      cancelAnimationFrame(animId)
      if (renderer) {
        if (renderer._onResize) window.removeEventListener("resize", renderer._onResize)
        renderer.dispose()
        renderer.domElement?.remove()
      }
    }
  }, [dark])

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 pointer-events-none select-none"
      style={{ zIndex: 0 }}
      aria-hidden="true"
    />
  )
}
