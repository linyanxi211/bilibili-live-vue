<template>
  <div class="gift-area">
    <div class="gift-area-title">赠送礼物</div>

    <!--
      事件委托的 Vue 写法：
      不在每个 gift-card 上绑定 @click，
      而是在父容器绑定，通过 handleGiftClick 判断点的是哪张卡
      和原生 JS 的 e.target.closest('.gift-card') 思路相同
    -->
    <div class="gift-grid" @click="handleGiftClick">

      <!--
        v-for 遍历礼物列表
        :data-gift 和 :data-icon 绑定到真实 DOM 的 data 属性
        handleGiftClick 里用 card.dataset.gift 读取
      -->
      <div
        v-for="gift in giftList"
        :key="gift.name"
        class="gift-card"
        :data-gift="gift.name"
        :data-icon="gift.icon"
      >
        <div class="gc-icon">{{ gift.icon }}</div>
        <div class="gc-name">{{ gift.name }}</div>
        <div class="gc-price">{{ gift.price }}</div>
      </div>

    </div>
  </div>
</template>

<script setup>
// ============================================================
// emit：子组件向父组件传递事件
// 子组件不直接修改数据，而是通知父组件"发生了什么"
// 父组件决定怎么处理
// ============================================================

// defineEmits 声明这个组件会触发哪些事件
const emit = defineEmits(['send-gift'])

// 礼物数据（静态数据直接写在组件里）
const giftList = [
  { name: '小心心',  icon: '❤️',  price: '1金瓜子' },
  { name: '辣条',    icon: '🌶️', price: '10银瓜子' },
  { name: '摩天大楼', icon: '🏙️', price: '1400金瓜子' },
  { name: '舰长',    icon: '⚓',  price: '198元' },
]

// 点击礼物卡片
function handleGiftClick(e) {
  // closest 向上找最近的 .gift-card 祖先元素
  // 因为用户可能点的是 .gc-icon 或 .gc-name，不是 .gift-card 本身
  const card = e.target.closest('.gift-card')
  if (!card) return

  // 读取 data 属性
  const name = card.dataset.gift
  const icon = card.dataset.icon

  // emit 触发事件，把礼物信息传给父组件 App.vue
  // App.vue 里用 @send-gift="onSendGift" 监听
  emit('send-gift', { name, icon })
}
</script>