import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  // 路由重定向
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/publish',
    name: 'Publish',
    component: () => import('../views/PublishView.vue')
  },
  {
    path: '/detail/:id',
    name: 'Detail',
    component: () => import('../views/DetailView.vue')
  },
  {
    path: '/users',
    name: 'UserManagement',
    component: () => import('../views/UserManagement.vue'),
    meta: { requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 简单的路由守卫 - 检查登录状态和管理员权限
router.beforeEach((to, _from, next) => {
  // 检查用户是否已登录（这里简单用localStorage模拟）
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true'
  console.log(`路由守卫: 前往 ${to.path}, 登录状态: ${isLoggedIn} (原始值: ${localStorage.getItem('isLoggedIn')})`)

  // 如果前往登录页，直接放行
  if (to.path === '/login') {
    console.log('路由守卫: 前往登录页，直接放行')
    next()
    return
  }

  // 如果未登录且不是前往登录页，重定向到登录页
  if (!isLoggedIn && to.path !== '/login') {
    console.log(`路由守卫: 未登录，重定向到 /login`)
    next('/login')
    return
  }

  // 检查是否需要管理员权限
  if (to.meta?.requiresAdmin) {
    const userStr = localStorage.getItem('user')
    if (!userStr) {
      console.log('路由守卫: 需要管理员权限但用户信息不存在')
      next('/home')
      return
    }

    try {
      const user = JSON.parse(userStr)
      if (user.role !== 'admin') {
        console.log(`路由守卫: 用户角色为 ${user.role}，需要管理员权限`)
        next('/home')
        return
      }
    } catch (e) {
      console.log('路由守卫: 解析用户信息失败')
      next('/home')
      return
    }
  }

  // 已登录，正常访问
  console.log('路由守卫: 已登录，正常访问')
  next()
})

export default router


