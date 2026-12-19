// Party poppers: two confetti bursts from the bottom corners, drawn on a throwaway canvas over the page.
const COLOURS = ['#00a86b', '#ffd166', '#ef476f', '#118ab2', '#f78c6b', '#ffffff']
const LIFE_MS = 4500

export function popConfetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const c = document.createElement('canvas')
  c.setAttribute('aria-hidden', 'true')
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:50'
  document.body.append(c)
  const W = innerWidth, H = innerHeight, dpr = devicePixelRatio || 1
  c.width = W * dpr
  c.height = H * dpr
  const g = c.getContext('2d')!
  g.scale(dpr, dpr)
  // Paper, not stones: a fast pop, then air drag slows it to a gentle flutter down. Per 60 fps frame; with these,
  // pieces climb a third to two thirds of the screen and take 3 to 4.5 s to come down.
  const GRAVITY = 0.1, DRAG = 0.955
  const bits = Array.from({ length: 160 }, (_, i) => {
    const left = i % 2 === 0
    const a = ((left ? -62 : -118) + (Math.random() - 0.5) * 40) * (Math.PI / 180) // up and inward
    const v = H * 0.042 * (0.6 + Math.random() * 0.5)
    return {
      x: left ? 0 : W, y: H, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
      w: 6 + Math.random() * 6, h: 4 + Math.random() * 4, colour: COLOURS[i % COLOURS.length],
    }
  })
  const t0 = performance.now()
  let last = t0
  const frame = (now: number) => {
    const dt = Math.min(3, (now - last) / (1000 / 60)) // in 60 fps frames, so speed doesn't depend on the display
    last = now
    g.clearRect(0, 0, W, H)
    g.globalAlpha = Math.min(1, (t0 + LIFE_MS - now) / 600) // fade out over the last 0.6 s
    for (const b of bits) {
      b.vx *= DRAG ** dt
      b.vy = b.vy * DRAG ** dt + GRAVITY * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      b.r += b.vr * dt
      g.save()
      g.translate(b.x, b.y)
      g.rotate(b.r)
      g.scale(1, Math.cos(b.r * 2)) // flutter
      g.fillStyle = b.colour
      g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h)
      g.restore()
    }
    if (now - t0 < LIFE_MS) requestAnimationFrame(frame)
    else c.remove()
  }
  requestAnimationFrame(frame)
}
