// Slow fireflies behind the board. They stand still when the visitor prefers less motion.
export function fireflies(canvas, calm) {
  const ctx = canvas.getContext('2d')
  const flies = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random() * .9, a: Math.random() * 6.3, b: Math.random() * 6.3, r: 1.2 + Math.random() * 1.8 }))
  let w = 0, h = 0
  const draw = now => {
    ctx.clearRect(0, 0, w, h)
    for (const f of flies) {
      const t = now / 1000, x = f.x * w + Math.sin(t * .23 + f.a) * 46, y = f.y * h + Math.cos(t * .19 + f.b) * 34, lit = Math.max(.06, Math.sin(t * .8 + f.a * 3)) * .8
      const halo = ctx.createRadialGradient(x, y, 0, x, y, f.r * 8)
      halo.addColorStop(0, `rgba(255,214,110,${lit})`); halo.addColorStop(.18, `rgba(255,170,50,${lit * .5})`); halo.addColorStop(1, 'rgba(255,150,30,0)')
      ctx.fillStyle = halo; ctx.fillRect(x - f.r * 8, y - f.r * 8, f.r * 16, f.r * 16)
    }
    if (!calm.matches) requestAnimationFrame(draw)
  }
  new ResizeObserver(() => { const d = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); if (calm.matches) draw(2000) }).observe(canvas)
  requestAnimationFrame(draw)
}
