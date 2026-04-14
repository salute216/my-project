<script setup>
import { ref } from 'vue'

// 模拟权限数据
const rights = ref([
  { id: 1, name: '用户管理', code: 'user:manage', description: '可以管理用户信息', status: '启用' },
  { id: 2, name: '角色管理', code: 'role:manage', description: '可以管理角色和权限', status: '启用' },
  { id: 3, name: '商品管理', code: 'goods:manage', description: '可以管理商品信息', status: '启用' },
  { id: 4, name: '订单管理', code: 'order:manage', description: '可以查看和处理订单', status: '禁用' },
  { id: 5, name: '数据统计', code: 'stats:view', description: '可以查看系统统计数据', status: '启用' },
])

const search = ref('')

// 过滤权限
const filteredRights = ref([...rights.value])

const handleSearch = () => {
  if (!search.value) {
    filteredRights.value = [...rights.value]
    return
  }
  filteredRights.value = rights.value.filter(right =>
    right.name.includes(search.value) ||
    right.code.includes(search.value) ||
    right.description.includes(search.value)
  )
}
</script>

<template>
  <div class="rights-container">
    <div class="header">
      <h2>权限管理</h2>
      <div class="search-box">
        <el-input
          v-model="search"
          placeholder="搜索权限..."
          style="width: 300px; margin-right: 10px;"
          @input="handleSearch"
        />
        <el-button type="primary">添加权限</el-button>
      </div>
    </div>

    <el-table :data="filteredRights" style="width: 100%; margin-top: 20px;">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="权限名称" width="150" />
      <el-table-column prop="code" label="权限代码" width="150" />
      <el-table-column prop="description" label="描述" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === '启用' ? 'success' : 'danger'">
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
        :total="filteredRights.length"
      />
    </div>
  </div>
</template>

<style scoped>
.rights-container {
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