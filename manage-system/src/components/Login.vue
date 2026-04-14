<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const username = ref('')
const password = ref('')
const router = useRouter()

const handleLogin = () => {
  // 简单的验证
  if (username.value && password.value) {
    // 设置登录状态
    localStorage.setItem('isLoggedIn', 'true')
    // 登录成功，跳转到首页
    router.push('/home')
  } else {
    alert('请输入用户名和密码')
  }
}
</script>

<template>
  <div class="login-container">
    <div class="login-card">
      <h2>管理系统登录</h2>
      <el-form label-width="80px" style="margin-top: 20px;">
        <el-form-item label="用户名">
          <el-input v-model="username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleLogin" style="width: 100%;">登录</el-button>
        </el-form-item>
      </el-form>
      <p class="tip">测试账号: admin / 123456</p>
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
</style>