<template>
  <div v-if="route.path === '/login'">
    <router-view />
  </div>
  <a-layout v-else>
    <a-layout-header style="background: #fff; padding: 0 20px; box-shadow: 0 2px 8px #f0f1f2">
      <div style="display: flex; align-items: center; justify-content: space-between;">
        <div style="display: flex; align-items: center;">
          <h2 style="margin: 0; color: #1890ff;">校园失物招领</h2>
          <a-menu
            v-model:selectedKeys="selectedKeys"
            mode="horizontal"
            style="margin-left: 40px; border-bottom: none;"
          >
            <a-menu-item key="home">
              <router-link to="/home">首页</router-link>
            </a-menu-item>
            <a-menu-item key="publish">
              <router-link to="/publish">发布信息</router-link>
            </a-menu-item>
            <a-menu-item v-if="isAdmin" key="users">
              <router-link to="/users">用户管理</router-link>
            </a-menu-item>
          </a-menu>
        </div>
        <div style="display: flex; align-items: center;">
          <a-input-search
            placeholder="搜索失物/招领"
            style="width: 200px; margin-right: 20px;"
            @search="onSearch"
          />
          <a-button type="primary" @click="$router.push('/publish')" style="margin-right: 20px;">发布信息</a-button>

          <!-- 用户登录状态 -->
          <div v-if="isLoggedIn" class="user-menu-container" style="position: relative;">
            <a-button type="text" @click="toggleUserMenu" style="display: flex; align-items: center; padding: 4px 8px;">
              <a-avatar style="margin-right: 8px; background-color: #1890ff;">
                {{ currentUser ? currentUser.charAt(0).toUpperCase() : 'U' }}
              </a-avatar>
              <span>{{ currentUser || '用户' }}</span>
            </a-button>

            <!-- 用户下拉菜单 -->
            <div v-if="userMenuVisible" style="position: absolute; top: 100%; right: 0; background: white; border: 1px solid #d9d9d9; border-radius: 4px; box-shadow: 0 2px 8px rgba(0,0,0,.15); z-index: 1000; min-width: 120px;">
              <div style="padding: 12px 16px; border-bottom: 1px solid #f0f0f0; color: #333; font-weight: 500;">
                欢迎，{{ currentUser }}
              </div>
              <a-menu mode="vertical" style="border: none;">
                <a-menu-item key="profile">
                  <UserOutlined />
                  <span>个人中心</span>
                </a-menu-item>
                <a-menu-item key="my-posts">
                  <FileTextOutlined />
                  <span>我的发布</span>
                </a-menu-item>
                <a-menu-divider />
                <a-menu-item key="logout" @click="handleLogout">
                  <LogoutOutlined />
                  <span>退出登录</span>
                </a-menu-item>
              </a-menu>
            </div>
          </div>

          <a-button v-else type="link" @click="handleLogin" style="margin-left: 8px;">
            登录/注册
          </a-button>
        </div>
      </div>
    </a-layout-header>
    <a-layout-content style="padding: 24px; min-height: calc(100vh - 64px);">
      <router-view />
    </a-layout-content>
  </a-layout>
</template>

<script setup>
import { ref, watch, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import router from '../router/router'
import { UserOutlined, FileTextOutlined, LogoutOutlined } from '@ant-design/icons-vue'

const route = useRoute()
const selectedKeys = ref(['home'])
const userMenuVisible = ref(false)

// 响应式登录状态和用户名
const isLoggedInState = ref(localStorage.getItem('isLoggedIn') === 'true')
const currentUserState = ref(localStorage.getItem('username') || '')

// 检查登录状态
const isLoggedIn = computed(() => isLoggedInState.value)

// 获取当前用户名
const currentUser = computed(() => currentUserState.value)

// 检查是否为管理员
const isAdmin = computed(() => {
  const userStr = localStorage.getItem('user')
  if (!userStr) return false
  try {
    const user = JSON.parse(userStr)
    return user && user.role === 'admin'
  } catch (e) {
    return false
  }
})

// 点击外部关闭用户菜单
const handleClickOutside = (event) => {
  const userMenu = document.querySelector('.user-menu-container')
  if (userMenu && !userMenu.contains(event.target)) {
    userMenuVisible.value = false
  }
}

// 更新登录状态函数
const updateAuthState = () => {
  isLoggedInState.value = localStorage.getItem('isLoggedIn') === 'true'
  currentUserState.value = localStorage.getItem('username') || ''
}

// storage事件处理函数
const handleStorageChange = (event) => {
  if (event.key === 'isLoggedIn' || event.key === 'username') {
    updateAuthState()
  }
}

onMounted(() => {
  // 初始化认证状态
  updateAuthState()
  // 添加点击事件监听器
  document.addEventListener('click', handleClickOutside)
  // 添加storage事件监听器
  window.addEventListener('storage', handleStorageChange)
})

onUnmounted(() => {
  // 移除点击事件监听器
  document.removeEventListener('click', handleClickOutside)
  // 移除storage事件监听器
  window.removeEventListener('storage', handleStorageChange)
})

const handleLogout = () => {
  // 清除登录状态
  localStorage.removeItem('isLoggedIn')
  localStorage.removeItem('username')
  // 更新组件状态
  updateAuthState()
  // 退出登录，跳转到登录页
  router.push('/login')
}

const handleLogin = () => {
  router.push('/login')
}

const toggleUserMenu = () => {
  userMenuVisible.value = !userMenuVisible.value
}

watch(() => route.path, (path) => {
  if (path === '/home') {
    selectedKeys.value = ['home']
  } else if (path === '/publish') {
    selectedKeys.value = ['publish']
  } else if (path === '/users') {
    selectedKeys.value = ['users']
  } else {
    selectedKeys.value = []
  }
}, { immediate: true })

const onSearch = (value) => {
  // 搜索逻辑，将在列表页面实现
  console.log('search:', value)
}
</script>