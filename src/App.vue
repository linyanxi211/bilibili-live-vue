<template>
    <div class="app-wrap">

        <!--顶部导航栏-->
        <header class="topbar">
            <div class="logo">Bilibili</div>
            <div class="topbar-title">小林的直播间-分享日常</div>
            <div class="avatar-small">我</div>
        </header>

        <!--主题布局-->
        <div class="main-layout">
            <!--
                :danmakuQueue 把响应式数组传给 VideoArea
                VideoArea 内部监听它的变化，触发弹幕飞行
            -->
            <VideoArea :danmaku-queue="danmakuQueue"/>
        

        <!--底部输入-->
        <!--
          v-model 双向绑定：inputText 变化时输入框自动更新，
          输入框输入时 inputText 自动更新，不需要手动读 .value
        -->
        <div class="input-bar">
            <input 
                v-model="inputText"
                type = "text" 
                @keydown.enter="sendDanmaku" 
                placeholder="发个弹幕吧~" 
                maxlength="50"
            />
            <button class="gift-quick-btn" @click="onQuickGift">🎁送礼</button>
            <button class="send-btn" @click="sendDanmaku">发送</button>
        </div>

        <!--右侧弹幕栏-->
        <aside class="sidebar">
            <!--主播信息-->
            <div class="streamer-info">
                <div class="streamer-avatar">小</div>
                <div class="streamer-text">
                    <div class="streamer-name">小林&直播间</div>
                    <!--观看人数，响应式数据，viewers变化时自动更新-->
                    <div class="stream-fans">👁{{ viewers.toLocaleString() }}人观看</div>
                </div>
                <button class="follow-btn">+关注</button>
            </div>

            <!--标签页-->
            <div class="sidebar-tabs">
                <div class="table-item active">弹幕</div>
                <div class="table-item">礼物</div>
            </div>

            <!--
            MsgList 组件：接收 messages 数组，用 v-for 渲染列表
            父组件管理数据，子组件只负责展示
            -->
            <MsgList :messages="messages" />

            <!--
                礼物展示
                用户点击礼物后，通过@send-gift通知父组件
                父组件决定后续逻辑（更新弹幕、消息列表、礼物提示）
            -->
            <GiftPanel @send-gift="onSendGift" />
        </aside>
        </div>
    </div>
</template>

<script setup>
// ============================================================
// script setup 是 Vue3 组合式 API 的语法糖
// 在这里定义的变量和函数，模板里可以直接用
// ============================================================
import {ref, onMounted, onUnmounted} from 'vue'
import VideoArea from './components/VideoArea.vue'
import GiftPanel from './components/GiftPanel.vue'
import MsgList from './components/MsgList.vue'

const inputText = ref('')
const messages = ref([])
//弹幕飞行队列：VideoArea监听这个数组，有新元素就触发飞行
//格式：{id, text, color}
const danmakuQueue = ref([])

const viewers = ref(12384)
// ============================================================
// 工具函数
// ============================================================
const LV_COLOR = ['#7eb5f5', '#7dd898', '#f5a0e0']

function addToList(name, text, IvIdx) {
    const lv = IvIdx !== undefined ? IvIdx : Math.floor(Math.random() * 3) 
    messages.value.push({
        id: Date.now() + Math.random(),
        name,
        text,
        IvIdx: lv,
        color: LV_COLOR[lv]
    })
    if (messages.value.length > 100) messages.value.shift()
}

// 飞行
function fireDanmaku(text, color = '#ffffff') {
    danmakuQueue.value.push({
        id: Date.now + Math.random() * 3,
        text,
        color
    })
}

// ============================================================
// 用户交互：发弹幕
// ============================================================
function sendDanmaku() {
    const text = inputText.value.trim()
    if (!text) return

    fireDanmaku(text, '#ffffff')
    addToList('我', text, 0)
    inputText.value = ''
}

// ============================================================
// 用户交互：送礼
// GiftPanel 触发 send-gift 事件，payload 是 { name, icon }
// ============================================================
function onSendGift({ name, icon }) {
    fireDanmaku(`我 赠出了 ${icon} ${name}`, '#ffffff')
    addToList( '我', `赠出了  ${icon} ${name}`, 1 )
}

function onQuickGift() {
    onSendGift({name: '小心心', icon: '❤️'})
}

// ============================================================
// 模拟服务端推送（真实项目换成 WebSocket）
// ============================================================
const MOCK_NAMES  = ['路人甲', '二次元少女', '前端大佬', '老粉了', '萌新一枚', '弹幕机器人']
const MOCK_TEXTS  = ['666', '主播加油！', '冲冲冲', '牛！', '今天又来了', '哈哈哈哈', '学到了！']
const MOCK_COLORS = ['#ffffff', '#ffd700', '#fb7299', '#7fffd4', '#87ceeb']
const MOCK_GIFTS  = [{ name: '小心心', icon: '❤️' }, { name: '辣条', icon: '🌶️' }, { name: '摩天大楼', icon: '🏙️' }]

function randomDanmaku() {
  const name  = MOCK_NAMES[Math.floor(Math.random() * MOCK_NAMES.length)]
  const text  = MOCK_TEXTS[Math.floor(Math.random() * MOCK_TEXTS.length)]
  const color = MOCK_COLORS[Math.floor(Math.random() * MOCK_COLORS.length)]
  fireDanmaku(`${name}：${text}`, color)
  addToList(name, text)
}
 
function randomGift() {
  const user = MOCK_NAMES[Math.floor(Math.random() * MOCK_NAMES.length)]
  const g    = MOCK_GIFTS[Math.floor(Math.random() * MOCK_GIFTS.length)]
  fireDanmaku(`${user} 赠出了 ${g.icon} ${g.name}`, '#ffd700')
  addToList(user, `赠出了 ${g.icon}${g.name}`, 2)
}

// ============================================================
// 生命周期：onMounted / onUnmounted
// onMounted：DOM 挂载完成后执行（相当于原生 JS 的 DOMContentLoaded）
// onUnmounted：组件销毁时执行，清除定时器防止内存泄漏
// ============================================================
// 用来存放setInterval的ID
let timers = []

onMounted (() => {
    // 页面加载后立刻发几条弹幕
    for (let i = 0; i < 5; i++) {
        // 执行一次，延迟 i * 400 毫秒后执行
        setTimeout(randomDanmaku, 500 + i * 400)
    }

    // 持续模拟弹幕
    timers.push(setInterval(randomDanmaku, 1500 + Math.random() * 1500))

    // 随即礼物
    timers.push(setInterval(() => {
        if (Math.random() < 0.3) randomGift()
    }, 5000))

    // 观看人数波动
    timers.push(setInterval(() => {
        viewers.value += Math.floor((Math.random() - 0.4) * 30)
    }, 3000))
})

onUnmounted(() => {
    timers.forEach(t => clearInterval(t))
})
</script>