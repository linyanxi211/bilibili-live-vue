export function useDanmaku() {
  const TRACK_COUNT = 10
  const TRACK_HEIGHT = 32
  const MAX_DOM = 60
  const trackFreeAt = new Array(TRACK_COUNT).fill(0)

  function getFreeTrack(duration) {
    const now = Date.now()
    for (let i = 0; i < TRACK_COUNT; i++) {
      if (trackFreeAt[i] < now) {
        trackFreeAt[i] = now + 1000 * duration * 0.55
        return i
      }
    }
    let minIdx = 0
    for (let i = 1; i < TRACK_COUNT; i++) {
      if (trackFreeAt[i] < trackFreeAt[minIdx]) minIdx = i
    }
    return minIdx
  }

  function fire(container, text, color) {
    if (!container) return

    // 清理多余 DOM
    const all = container.querySelectorAll('.dm-item')
    if (all.length > MAX_DOM) all[0].remove()

    const duration = 6 + Math.random() * 3
    const track = getFreeTrack(duration)
    const containerW = container.offsetWidth || 800
    const dist = -(containerW + 300)

    const el = document.createElement('div')
    el.className = 'dm-item'
    el.textContent = text
    el.style.top = `${track * TRACK_HEIGHT + 8}px`
    el.style.left = `${containerW}px`
    el.style.color = color || '#fff'

    container.appendChild(el)

    // ★ Web Animations API：不依赖 @keyframes 和 CSS 变量
    const anim = el.animate(
      [
        { transform: 'translateX(0)' },
        { transform: `translateX(${dist}px)` }
      ],
      {
        duration: duration * 1000,
        easing: 'linear',
        fill: 'forwards'
      }
    )

    anim.onfinish = () => el.remove()
  }

  return { fire }
}