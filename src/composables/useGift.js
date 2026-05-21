// ============================================================
// composables/useGift.js
// 可复用的礼物弹窗逻辑
// ============================================================

const MAX_SHOW      = 3
const SHOW_DURATION = 3000

export function useGift(layer) {
  const queue = []
  let showing = 0

  function showGift(userName, giftName, icon) {
    if (showing >= MAX_SHOW) {
      queue.push({ userName, giftName, icon })
      return
    }

    showing++

    const el = document.createElement('div')
    el.className = 'gift-popup'
    el.innerHTML = `
      <span class="g-icon">${icon}</span>
      <span class="g-user">${userName}</span>
      <span class="g-text">&nbsp;赠出了&nbsp;</span>
      <span class="g-name">${giftName}</span>
    `
    layer.appendChild(el)

    setTimeout(() => {
      // 启用过渡动画，0.3秒从opacity 1 到 0
      el.style.transition = 'opacity 0.3s ease'
      // 0.3秒后，移除元素
      el.style.opacity = '0'
      setTimeout(() => {
        el.remove()
        showing--
        if (queue.length > 0) {
          const next = queue.shift()
          showGift(next.userName, next.giftName, next.icon)
        }
      }, 300)
    }, SHOW_DURATION)
  }

  return { showGift }
}