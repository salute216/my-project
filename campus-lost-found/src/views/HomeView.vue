<template>
  <div>
    <!-- 用户导航栏 -->
    <a-row :gutter="[16, 16]" style="margin-bottom: 16px;">
      <a-col :span="24">
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 16px; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
          <div style="font-size: 18px; font-weight: bold;">校园失物招领平台</div>
          <div style="display: flex; align-items: center; gap: 16px;">
            <template v-if="store.isLoggedIn">
              <span>欢迎，{{ username }}</span>
              <a-tag :color="isAdmin ? 'red' : 'blue'">{{ isAdmin ? '管理员' : '普通用户' }}</a-tag>
              <a-button @click="handleLogout" size="small">注销</a-button>
              <a-button type="primary" @click="$router.push('/publish')" size="small">发布信息</a-button>
            </template>
            <template v-else>
              <a-button @click="$router.push('/login')" size="small">登录</a-button>
              <a-button type="primary" @click="$router.push('/publish')" size="small">发布信息</a-button>
            </template>
          </div>
        </div>
      </a-col>
    </a-row>

    <a-row :gutter="[16, 16]" style="margin-bottom: 24px;">
      <a-col :span="24">
        <a-card title="平台简介" :bordered="false">
          <p>发布和寻找校园内的失物与招领信息，帮助物品回归失主。</p>
        </a-card>
      </a-col>
    </a-row>

    <a-row :gutter="[16, 16]" style="margin-bottom: 24px;">
      <a-col :span="8">
        <a-card :bordered="false" hoverable>
          <template #title>
            <span style="color: #1890ff;">丢失物品</span>
          </template>
          <div style="font-size: 32px; font-weight: bold; text-align: center;">
            {{ lostCount }}
          </div>
          <div style="text-align: center; color: #999;">待寻找的物品</div>
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card :bordered="false" hoverable>
          <template #title>
            <span style="color: #52c41a;">招领物品</span>
          </template>
          <div style="font-size: 32px; font-weight: bold; text-align: center;">
            {{ foundCount }}
          </div>
          <div style="text-align: center; color: #999;">待认领的物品</div>
        </a-card>
      </a-col>
      <a-col :span="8">
        <a-card :bordered="false" hoverable>
          <template #title>
            <span style="color: #722ed1;">成功归还</span>
          </template>
          <div style="font-size: 32px; font-weight: bold; text-align: center;">
            {{ returnedCount }}
          </div>
          <div style="text-align: center; color: #999;">已归还的物品</div>
        </a-card>
      </a-col>
    </a-row>

    <a-card title="信息列表" :bordered="false">
      <template #extra>
        <a-space>
          <a-select
            v-model:value="filter.type"
            style="width: 120px;"
            placeholder="全部类型"
            @change="handleFilterChange"
          >
            <a-select-option value="all">全部类型</a-select-option>
            <a-select-option value="lost">丢失</a-select-option>
            <a-select-option value="found">招领</a-select-option>
          </a-select>
          <a-select
            v-model:value="filter.category"
            style="width: 120px;"
            placeholder="全部分类"
            @change="handleFilterChange"
          >
            <a-select-option value="">全部分类</a-select-option>
            <a-select-option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</a-select-option>
          </a-select>
          <a-input-search
            v-model:value="filter.keyword"
            placeholder="搜索标题或描述"
            style="width: 200px;"
            @search="handleFilterChange"
          />
          <a-button type="primary" @click="$router.push('/publish')">发布信息</a-button>
        </a-space>
      </template>

      <a-table
        :columns="columns"
        :data-source="filteredItems"
        :pagination="{ pageSize: 8 }"
        row-key="id"
      >
        <template #bodyCell="{ column, record }">
          <template v-if="column.key === 'type'">
            <a-tag :color="record.type === 'lost' ? 'blue' : 'green'">
              {{ record.type === 'lost' ? '丢失' : '招领' }}
            </a-tag>
          </template>
          <template v-if="column.key === 'category'">
            <a-tag>{{ record.category }}</a-tag>
          </template>
          <template v-if="column.key === 'title'">
            <router-link :to="`/detail/${record.id}`">{{ record.title }}</router-link>
          </template>
          <template v-if="column.key === 'time'">
            {{ record.time }}
          </template>
          <template v-if="column.key === 'actions'">
            <a-space>
              <a-button type="link" size="small" @click="$router.push(`/detail/${record.id}`)">详情</a-button>
              <a-button type="link" size="small" @click="handleContact(record)">联系</a-button>
              <a-button v-if="canDeleteItem(record)" type="link" size="small" danger @click="handleDeleteItem(record)">删除</a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </a-card>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useLostFoundStore } from '../store'
import { message, Modal } from 'ant-design-vue'

const store = useLostFoundStore()

const filter = ref({
  type: 'all',
  category: '',
  keyword: ''
})

// 用户相关计算属性
const username = computed(() => {
  const userStr = localStorage.getItem('user')
  if (!userStr) return '游客'
  try {
    const user = JSON.parse(userStr)
    return user ? user.username : '游客'
  } catch (e) {
    return '游客'
  }
})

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

// 注销
const handleLogout = () => {
  store.logout()
  message.success('已注销')
}

const loading = ref(false)

const columns = [
  {
    title: '类型',
    key: 'type',
    width: 80
  },
  {
    title: '分类',
    key: 'category',
    width: 100
  },
  {
    title: '标题',
    key: 'title',
    width: 200
  },
  {
    title: '描述',
    dataIndex: 'description',
    ellipsis: true
  },
  {
    title: '丢失/找到时间',
    key: 'time',
    width: 180
  },
  {
    title: '操作',
    key: 'actions',
    width: 180
  }
]

const categories = store.categories

const filteredItems = computed(() => store.filteredItems)

const lostCount = computed(() => store.items.filter(item => item.type === 'lost').length)
const foundCount = computed(() => store.items.filter(item => item.type === 'found').length)
const returnedCount = computed(() => 0) // 暂时为0

const handleFilterChange = () => {
  store.updateFilter(filter.value)
}


const handleContact = (record) => {
  message.info(`联系 ${record.contact || '发布者'} (功能演示)`)
}

// 检查用户是否有权限删除物品
const canDeleteItem = (record) => {
  // 管理员可以删除任何物品
  if (isAdmin.value) {
    return true
  }
  // 发布者可以删除自己的物品
  return store.isItemOwner(record)
}

// 删除物品
const handleDeleteItem = async (record) => {
  const modal = Modal.confirm({
    title: '确认删除',
    content: `确定要删除"${record.title}"吗？此操作不可恢复。`,
    okText: '确认删除',
    cancelText: '取消',
    async onOk() {
      try {
        await store.deleteItem(record.id)
        message.success('删除成功')
        // 重新加载数据
        await store.fetchItems()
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

// 组件挂载时加载数据
onMounted(async () => {
  loading.value = true
  try {
    await store.fetchItems()
    await store.fetchCategories()
  } catch (error) {
    message.error('加载数据失败')
  } finally {
    loading.value = false
  }
})
</script>