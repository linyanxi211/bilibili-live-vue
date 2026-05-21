// ============================================================
// main.js — Vue3 应用入口
// 职责：创建 Vue 应用实例，挂载到 index.html 的 #app 节点
// ============================================================
import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
 
createApp(App).mount('#app')