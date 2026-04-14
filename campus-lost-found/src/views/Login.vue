<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { message } from 'ant-design-vue'
import api from '../api/index'

const username = ref('')
const password = ref('')
const rememberMe = ref(false)
const loading = ref(false)
const router = useRouter()

// 初始化：如果记住我，预填充用户名
const initFromStorage = () => {
  const savedUsername = localStorage.getItem('savedUsername')
  if (savedUsername) {
    username.value = savedUsername
    rememberMe.value = true
  }
}
initFromStorage()

const handleLogin = async () => {
  // 简单的验证
  if (!username.value.trim()) {
    message.error('请输入用户名')
    return
  }
  if (!password.value.trim()) {
    message.error('请输入密码')
    return
  }

  loading.value = true

  try {
    const response = await api.post('/users/login', {
      username: username.value,
      password: password.value
    })

    // 保存认证信息
    const { user, token } = response
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('isLoggedIn', 'true')
    localStorage.setItem('username', user.username)

    // 如果记住我，保存用户名
    if (rememberMe.value) {
      localStorage.setItem('savedUsername', username.value)
    } else {
      localStorage.removeItem('savedUsername')
    }

    // 登录成功，跳转到首页
    message.success('登录成功')
    router.push('/home')
  } catch (error) {
    message.error(error.message || '用户名或密码错误')
  } finally {
    loading.value = false
  }
}

const handleRegister = async () => {
  // 注册功能
  if (!username.value.trim()) {
    message.error('请输入用户名')
    return
  }
  if (!password.value.trim()) {
    message.error('请输入密码')
    return
  }

  loading.value = true

  try {
    const response = await api.post('/users/register', {
      username: username.value,
      password: password.value
    })

    // 注册成功后自动登录
    const { user, token } = response
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('isLoggedIn', 'true')
    localStorage.setItem('username', user.username)

    // 如果记住我，保存用户名
    if (rememberMe.value) {
      localStorage.setItem('savedUsername', username.value)
    } else {
      localStorage.removeItem('savedUsername')
    }

    message.success('注册成功，已自动登录')
    router.push('/home')
  } catch (error) {
    message.error(error.message || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <h2>校园失物招领平台登录</h2>
      <a-form
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
        style="margin-top: 20px;"
      >
        <a-form-item label="用户名">
          <a-input v-model:value="username" placeholder="请输入用户名" />
        </a-form-item>
        <a-form-item label="密码">
          <a-input-password v-model:value="password" placeholder="请输入密码" />
        </a-form-item>
        <a-form-item :wrapper-col="{ offset: 6, span: 16 }">
          <div style="display: flex; justify-content: space-between; align-items: center; width: 100%;">
            <a-checkbox v-model:checked="rememberMe">记住我</a-checkbox>
            <a-button type="link" @click="handleRegister" style="padding: 0;">注册账号</a-button>
          </div>
        </a-form-item>
        <a-form-item :wrapper-col="{ offset: 6, span: 16 }">
          <a-button type="primary" @click="handleLogin" :loading="loading" style="width: 100%;">登录</a-button>
        </a-form-item>
      </a-form>
      <p class="tip">测试账号: admin / 123456</p>
      <p class="register-tip">
        还没有账号？<a-button type="link" @click="handleRegister" style="padding: 0; margin-left: 4px;">立即注册</a-button>
      </p>
    </div>
  </div>
</template>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f7fa;
}

.login-card {
  width: 400px;
  padding: 40px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.login-card h2 {
  text-align: center;
  margin-bottom: 30px;
  color: #303133;
}

.tip {
  text-align: center;
  margin-top: 20px;
  color: #909399;
  font-size: 14px;
}

.register-tip {
  text-align: center;
  margin-top: 15px;
  color: #606266;
  font-size: 14px;
}
</style>