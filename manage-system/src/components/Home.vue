<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const activeIndex = ref('users')

const handleSelect = (key) => {
  router.push(`/home/${key}`)
}

const handleLogout = () => {
  // 清除登录状态
  localStorage.removeItem('isLoggedIn')
  // 退出登录，跳转到登录页
  router.push('/login')
}
</script>

<template>
  <div class="home-container">
    <!-- 顶部导航栏 -->
    <el-menu
      :default-active="activeIndex"
      class="el-menu-demo"
      mode="horizontal"
      @select="handleSelect"
      background-color="#545c64"
      text-color="#fff"
      active-text-color="#ffd04b"
    >
      <el-menu-item index="users">用户管理</el-menu-item>
      <el-menu-item index="rights">权限管理</el-menu-item>
      <el-menu-item index="goods">商品管理</el-menu-item>
      <el-menu-item style="float: right;" @click="handleLogout">退出登录</el-menu-item>
    </el-menu>

    <!-- 主内容区 -->
    <div class="main-content">
      <!-- 嵌套路由出口 -->
      <router-view />
    </div>
  </div>
</template>

<style scoped>
.home-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.el-menu-demo {
  flex-shrink: 0;
}

.main-content {
  flex: 1;
  padding: 20px;
  overflow: auto;
  background-color: #f0f2f5;
}
</style>