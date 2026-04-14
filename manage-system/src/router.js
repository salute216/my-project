import { createRouter, createWebHashHistory } from "vue-router";
const router = createRouter({
  history: createWebHashHistory(),
  routes: [
  // 路由重定向
  { path: '/', redirect: '/login' },
  // 登录页
  { path: '/login', component: () => import('./components/Login.vue') },
  // 后台首页（嵌套路由）
  {
    path: '/home',
    component: () => import('./components/Home.vue'),
    redirect: '/home/users',
    // 子路由（嵌套路由）
    children: [
      { path: 'users', component: () => import('./components/subcomponents/MyUsers.vue') },
      { path: 'rights', component: () => import('./components/subcomponents/MyRights.vue') },
      { path: 'goods', component: () => import('./components/subcomponents/MyGoods.vue') },
    ]
  }
]
})
// 简单的路由守卫 - 检查登录状态
router.beforeEach((to, _from, next) => {
  // 检查用户是否已登录（这里简单用localStorage模拟）
  const isLoggedIn = localStorage.getItem('isLoggedIn')

  // 如果前往登录页，直接放行
  if (to.path === '/login') {
    next()
    return
  }

  // 如果未登录且不是前往登录页，重定向到登录页
  if (!isLoggedIn && to.path !== '/login') {
    next('/login')
    return
  }

  // 已登录，正常访问
  next()
})

export default router