<template>
  <!--
    消息列表容器
    ref="listRef" 用于在数据更新后自动滚到底部
  -->
  <div ref="listRef" class="msg-list">

    <!--
      v-for 遍历 messages 数组，每条数据渲染一个 .msg-item
      :key 必须写，给 Vue 用来追踪每个节点，提升更新性能
      key 用 msg.id（唯一值），不要用 index（index 会变化）
    -->
    <div
      v-for="msg in messages"
      :key="msg.id"
      class="msg-item"
    >
      <!-- 等级徽章：根据 lvIdx 动态绑定 class -->
      <span :class="['lv-badge', LV_CLASS[msg.lvIdx]]">
        {{ LV_LABEL[msg.lvIdx] }}
      </span>

      <!-- 用户名：动态绑定颜色 -->
      <span class="msg-name" :style="{ color: msg.color }">
        {{ msg.name }}
      </span>

      <!-- 弹幕内容 -->
      <span class="msg-text">{{ msg.text }}</span>
    </div>

  </div>
</template>

<script setup>
// ============================================================
// watch + nextTick 实现自动滚底
// ============================================================
import { ref, watch, nextTick } from 'vue'

const props = defineProps({
  // messages 数组由父组件 App.vue 传入
  messages: {
    type: Array,
    required: true
  }
})

const LV_CLASS = ['lv1', 'lv2', 'lv3']
const LV_LABEL = ['LV5', 'LV12', 'LV20']

// 模板引用：拿到消息列表的真实 DOM，用于控制滚动
const listRef = ref(null)

// 监听 messages 数组变化
// 每次有新消息时，等 Vue 更新完 DOM（nextTick），再滚到底部
watch(
  () => props.messages.length,
  async () => {
    // nextTick：等 Vue 把新的 DOM 渲染完再执行
    // 如果不等，scrollHeight 还是旧的值，滚不到最新位置
    await nextTick()
    if (listRef.value) {
      listRef.value.scrollTop = listRef.value.scrollHeight
    }
  }
)
</script>