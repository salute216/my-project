<template>
  <a-card title="用户管理" :bordered="false">
    <!-- 添加用户按钮（仅管理员可见） -->
    <template #extra>
      <a-space v-if="isAdmin">
        <a-button type="primary" @click="showAddModal = true">添加用户</a-button>
      </a-space>
    </template>

    <!-- 用户列表 -->
    <a-table
      :columns="columns"
      :data-source="users"
      :loading="loading"
      row-key="id"
      :pagination="{ pageSize: 10 }"
    >
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'role'">
          <a-tag :color="record.role === 'admin' ? 'red' : 'blue'">
            {{ record.role === 'admin' ? '管理员' : '普通用户' }}
          </a-tag>
        </template>
        <template v-if="column.key === 'createdAt'">
          {{ formatDate(record.created_at) }}
        </template>
        <template v-if="column.key === 'actions'">
          <a-space>
            <a-button type="link" size="small" @click="handleEdit(record)" :disabled="!canEditUser(record)">编辑</a-button>
            <a-button type="link" size="small" danger @click="handleDelete(record)" :disabled="!canDeleteUser(record)">删除</a-button>
          </a-space>
        </template>
      </template>
    </a-table>

    <!-- 添加/编辑用户模态框 -->
    <a-modal
      v-model:visible="showModal"
      :title="modalTitle"
      @ok="handleModalOk"
      @cancel="handleModalCancel"
      :confirm-loading="modalLoading"
    >
      <a-form
        ref="modalFormRef"
        :model="modalForm"
        :rules="modalRules"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="用户名" name="username">
          <a-input v-model:value="modalForm.username" :disabled="isEditing" />
        </a-form-item>
        <a-form-item label="密码" name="password" v-if="!isEditing">
          <a-input v-model:value="modalForm.password" type="password" />
        </a-form-item>
        <a-form-item label="确认密码" name="confirmPassword" v-if="!isEditing">
          <a-input v-model:value="modalForm.confirmPassword" type="password" />
        </a-form-item>
        <a-form-item label="角色" name="role" v-if="isAdmin">
          <a-select v-model:value="modalForm.role">
            <a-select-option value="user">普通用户</a-select-option>
            <a-select-option value="admin">管理员</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </a-card>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useLostFoundStore } from '../store'
import { message, Modal } from 'ant-design-vue'

const store = useLostFoundStore()
const loading = ref(false)
const users = ref([])
const showModal = ref(false)
const modalLoading = ref(false)
const isEditing = ref(false)
const editingUserId = ref(null)
const modalFormRef = ref()

// 表单数据
const modalForm = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  role: 'user'
})

// 表单验证规则
const modalRules = {
  username: [
    { required: true, message: '请输入用户名' },
    { min: 3, max: 20, message: '用户名长度应在3-20个字符之间' }
  ],
  password: [
    {
      required: true,
      message: '请输入密码',
      validator: (rule, value) => {
        if (!isEditing.value && !value) {
          return Promise.reject('请输入密码')
        }
        return Promise.resolve()
      }
    },
    { min: 6, message: '密码长度至少6位' }
  ],
  confirmPassword: [
    {
      validator: (rule, value) => {
        if (!isEditing.value && value !== modalForm.password) {
          return Promise.reject('两次输入的密码不一致')
        }
        return Promise.resolve()
      }
    }
  ],
  role: [{ required: true, message: '请选择角色' }]
}

// 表格列定义
const columns = [
  {
    title: 'ID',
    dataIndex: 'id',
    width: 80
  },
  {
    title: '用户名',
    dataIndex: 'username',
    width: 150
  },
  {
    title: '角色',
    key: 'role',
    width: 100
  },
  {
    title: '创建时间',
    key: 'createdAt',
    width: 180
  },
  {
    title: '操作',
    key: 'actions',
    width: 150
  }
]

// 计算属性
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

const currentUserId = computed(() => {
  const userStr = localStorage.getItem('user')
  if (!userStr) return null
  try {
    const user = JSON.parse(userStr)
    return user ? user.id : null
  } catch (e) {
    return null
  }
})

const modalTitle = computed(() => {
  return isEditing.value ? '编辑用户' : '添加用户'
})

// 权限检查
const canEditUser = (user) => {
  // 管理员可以编辑任何用户，普通用户只能编辑自己
  if (isAdmin.value) return true
  return user.id === currentUserId.value
}

const canDeleteUser = (user) => {
  // 管理员可以删除其他用户（但不能删除自己）
  if (isAdmin.value) {
    return user.id !== currentUserId.value
  }
  // 普通用户不能删除任何用户
  return false
}

// 格式化日期
const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleString()
}

// 加载用户列表
const loadUsers = async () => {
  loading.value = true
  try {
    users.value = await store.fetchAllUsers()
  } catch (error) {
    message.error('加载用户列表失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

// 编辑用户
const handleEdit = (user) => {
  isEditing.value = true
  editingUserId.value = user.id
  modalForm.username = user.username
  modalForm.role = user.role
  modalForm.password = ''
  modalForm.confirmPassword = ''
  showModal.value = true
}

// 删除用户
const handleDelete = (user) => {
  // 不能删除自己
  if (user.id === currentUserId.value) {
    message.error('不能删除自己的账户')
    return
  }

  const modal = Modal.confirm({
    title: '确认删除',
    content: `确定要删除用户"${user.username}"吗？此操作不可恢复。`,
    okText: '确认删除',
    cancelText: '取消',
    async onOk() {
      try {
        await store.deleteUser(user.id)
        message.success('删除成功')
        await loadUsers()
      } catch (error) {
        message.error('删除失败: ' + error.message)
      } finally {
        modal.destroy()
      }
    },
    onCancel() {
      modal.destroy()
    }
  })
}

// 模态框确定
const handleModalOk = async () => {
  try {
    await modalFormRef.value.validateFields()
    modalLoading.value = true

    if (isEditing.value) {
      // 编辑用户
      const updates = {
        username: modalForm.username,
        role: modalForm.role
      }
      // 如果密码不为空，也更新密码
      if (modalForm.password) {
        updates.password = modalForm.password
      }
      await store.updateUser(editingUserId.value, updates)
      message.success('用户更新成功')
    } else {
      // 添加用户
      await store.createUser(modalForm.username, modalForm.password, modalForm.role)
      message.success('用户创建成功')
    }

    showModal.value = false
    await loadUsers()
  } catch (error) {
    console.error('保存失败:', error)
    if (error.message) {
      message.error('保存失败: ' + error.message)
    }
  } finally {
    modalLoading.value = false
  }
}

// 模态框取消
const handleModalCancel = () => {
  showModal.value = false
  resetModalForm()
}

// 重置模态框表单
const resetModalForm = () => {
  modalFormRef.value?.resetFields()
  modalForm.username = ''
  modalForm.password = ''
  modalForm.confirmPassword = ''
  modalForm.role = 'user'
  isEditing.value = false
  editingUserId.value = null
}

// 组件挂载时加载数据
onMounted(() => {
  if (isAdmin.value) {
    loadUsers()
  } else {
    message.error('只有管理员可以访问用户管理页面')
  }
})
</script>