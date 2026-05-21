<template>
  <section class="video-section">

    <!-- 视频占位，真实项目换成 <video> 标签 -->
    <div class="video-placeholder">
      <div class="play-icon">
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
          <polygon points="8,5 24,14 8,23" fill="rgba(255,255,255,0.7)"/>
        </svg>
      </div>
    </div>

    <!-- 直播标识 -->
    <div class="live-badge">
      <div class="live-dot"></div>
      直播中
    </div>

    <!--
      弹幕飞行层
      ref="danmakuRef" 让我们在 onMounted 里拿到这个真实 DOM 节点
      弹幕动画必须操作真实 DOM，不能用 Vue 的响应式来做
      pointer-events: none 写在 CSS 里，保证不阻挡点击
    -->
    <div ref="danmakuRef" class="danmaku-layer"></div>

    <!-- 礼物弹出层 -->
    <div ref="giftRef" class="gift-layer"></div>

  </section>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useDanmaku } from '../composables/useDanmaku.js'
import { useGift }    from '../composables/useGift.js'

// ============================================================
// Props：父组件传入的数据
// danmakuQueue：弹幕队列，每次 push 新元素时触发飞行
// ============================================================
const props = defineProps({
  danmakuQueue: {
    type: Array,
    required: true
  }
})

// ============================================================
// 模板引用：拿到真实 DOM 节点
// ref="danmakuRef" 对应模板里的 ref 属性
// onMounted 之后才有值，onMounted 之前是 null
// ============================================================
const danmakuRef = ref(null)
const giftRef    = ref(null)

// ============================================================
// onMounted：DOM 挂载完成后初始化弹幕引擎和礼物系统
// 必须在 onMounted 里，因为 setup() 执行时 DOM 还不存在
// ============================================================
onMounted(() => {
  const { fire } = useDanmaku(danmakuRef.value)
  const { showGift } = useGift(giftRef.value)

  // ============================================================
  // watch：监听 danmakuQueue 数组的变化
  // 每当父组件 push 一条新弹幕，这里就触发一次 fire()
  // { deep: true } 表示深度监听数组内部的变化
  // ============================================================
  watch(
    () => props.danmakuQueue,
    (queue) => {
      if (queue.length === 0) return
      const latest = queue[queue.length - 1]
      fire(danmakuRef.value, latest.text, latest.color)

      // 如果文字包含"赠出了"，同时触发礼物弹窗
      if (latest.text.includes('赠出了')) {
        const match = latest.text.match(/(.+?) 赠出了 (.+?) (.+)/)
        if (match) showGift(match[1], match[3], match[2])
      }
    },
    { deep: true }
  )
})
</script>