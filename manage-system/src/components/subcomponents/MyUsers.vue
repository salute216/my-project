<script setup>
import { ref } from 'vue'

// 模拟用户数据
const users = ref([
  { id: 1, name: '张三', email: 'zhangsan@example.com', role: '管理员', status: '正常' },
  { id: 2, name: '李四', email: 'lisi@example.com', role: '编辑', status: '正常' },
  { id: 3, name: '王五', email: 'wangwu@example.com', role: '查看者', status: '禁用' },
  { id: 4, name: '赵六', email: 'zhaoliu@example.com', role: '编辑', status: '正常' },
  { id: 5, name: '钱七', email: 'qianqi@example.com', role: '查看者', status: '正常' },
])

const search = ref('')

// 过滤用户
const filteredUsers = ref([...users.value])

const handleSearch = () => {
  if (!search.value) {
    filteredUsers.value = [...users.value]
    return
  }
  filteredUsers.value = users.value.filter(user =>
    user.name.includes(search.value) ||
    user.email.includes(search.value) ||
    user.role.includes(search.value)
  )
}
</script>

<template>
  <div class="users-container">
    <div class="header">
      <h2>用户管理</h2>
      <div class="search-box">
        <el-input
          v-model="search"
          placeholder="搜索用户..."
          style="width: 300px; margin-right: 10px;"
          @input="handleSearch"
        />
        <el-button type="primary">添加用户</el-button>
      </div>
    </div>

    <el-table :data="filteredUsers" style="width: 100%; margin-top: 20px;">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="email" label="邮箱" />
      <el-table-column prop="role" label="角色" width="120" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === '正常' ? 'success' : 'danger'">
            {{ scope.row.status }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default>
          <el-button size="small" type="primary">编辑</el-button>
          <el-button size="small" type="danger">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination">
      <el-pagination
        :page-size="5"
        :pager-count="5"
        layout="prev, pager, next"
        :total="filteredUsers.length"
      />
    </div>
  </div>
</template>

<style scoped>
.users-container {
  background-color: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-box {
  display: flex;
  align-items: center;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}
</style>