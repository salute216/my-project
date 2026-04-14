<template>
  <a-card :bordered="false">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
      <a-button type="link" @click="$router.push('/home')">← 返回列表</a-button>
      <div v-if="showActions">
        <a-space>
          <a-button v-if="canEdit" type="primary" @click="handleEdit">编辑</a-button>
          <a-button v-if="canDelete" type="primary" danger @click="handleDelete">删除</a-button>
        </a-space>
      </div>
    </div>

    <a-row :gutter="[24, 24]">
      <a-col :span="16">
        <a-card :title="item.title" :bordered="false">
          <a-descriptions :column="2" bordered>
            <a-descriptions-item label="信息类型">
              <a-tag :color="item.type === 'lost' ? 'blue' : 'green'">
                {{ item.type === 'lost' ? '丢失物品' : '拾到物品' }}
              </a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="物品分类">
              <a-tag>{{ item.category }}</a-tag>
            </a-descriptions-item>
            <a-descriptions-item label="丢失/拾到地点">
              {{ item.location }}
            </a-descriptions-item>
            <a-descriptions-item label="时间">
              {{ item.time }}
            </a-descriptions-item>
            <a-descriptions-item label="联系方式" :span="2">
              {{ item.contact }}
            </a-descriptions-item>
            <a-descriptions-item label="详细描述" :span="2">
              {{ item.description }}
            </a-descriptions-item>
          </a-descriptions>

          <div style="margin-top: 24px;">
            <h3>图片</h3>
            <div v-if="item.images && item.images.length > 0">
              <a-image-preview-group>
                <a-image
                  v-for="(img, index) in item.images"
                  :key="index"
                  :width="120"
                  :src="`https://picsum.photos/200/150?random=${index}`"
                  style="margin-right: 8px; margin-bottom: 8px;"
                />
              </a-image-preview-group>
            </div>
            <div v-else style="color: #999;">暂无图片</div>
          </div>
        </a-card>
      </a-col>

      <a-col :span="8">
        <a-card title="发布者信息" :bordered="false" style="margin-bottom: 24px;">
          <a-list item-layout="horizontal">
            <a-list-item>
              <a-list-item-meta description="联系方式">
                <template #title>
                  <a>{{ item.contact }}</a>
                </template>
                <template #avatar>
                  <a-avatar style="background-color: #1890ff;">{{ item.contact?.charAt(0) || '匿' }}</a-avatar>
                </template>
              </a-list-item-meta>
            </a-list-item>
          </a-list>
          <a-button type="primary" block @click="handleContact">联系发布者</a-button>
        </a-card>

        <a-card title="类似物品" :bordered="false">
          <a-list
            :data-source="similarItems"
            :loading="loading"
            item-layout="horizontal"
          >
            <template #renderItem="{ item: similar }">
              <a-list-item>
                <a-list-item-meta :description="similar.description">
                  <template #title>
                    <router-link :to="`/detail/${similar.id}`">{{ similar.title }}</router-link>
                  </template>
                </a-list-item-meta>
                <template #actions>
                  <a-tag :color="similar.type === 'lost' ? 'blue' : 'green'">
                    {{ similar.type === 'lost' ? '丢失' : '招领' }}
                  </a-tag>
                </template>
              </a-list-item>
            </template>
          </a-list>
        </a-card>
      </a-col>
    </a-row>
  </a-card>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLostFoundStore } from '../store'
import { message, Modal } from 'ant-design-vue'

const route = useRoute()
const store = useLostFoundStore()
const loading = ref(false)
const item = ref({})
const similarItems = ref([])

const router = useRouter()

const handleContact = () => {
  message.info(`联系 ${item.value.contact} (功能演示)`)
}

// 计算属性
const showActions = computed(() => {
  return canEdit.value || canDelete.value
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

const isItemOwner = computed(() => {
  const userStr = localStorage.getItem('user')
  if (!userStr) return false
  try {
    const user = JSON.parse(userStr)
    return user && item.value.user_id === user.id
  } catch (e) {
    return false
  }
})

const canEdit = computed(() => {
  return isAdmin.value || isItemOwner.value
})

const canDelete = computed(() => {
  return isAdmin.value || isItemOwner.value
})

// 编辑物品
const handleEdit = () => {
  message.info('编辑功能待实现')
  // router.push(`/edit/${item.value.id}`)
}

// 删除物品
const handleDelete = async () => {
  const modal = Modal.confirm({
    title: '确认删除',
    content: `确定要删除"${item.value.title}"吗？此操作不可恢复。`,
    okText: '确认删除',
    cancelText: '取消',
    async onOk() {
      try {
        await store.deleteItem(item.value.id)
        message.success('删除成功')
        router.push('/home')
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

const loadData = async () => {
  loading.value = true
  try {
    // 加载物品详情
    const itemId = parseInt(route.params.id)
    if (isNaN(itemId)) {
      message.error('无效的物品ID')
      return
    }

    const itemData = await store.fetchItemById(itemId)
    item.value = itemData

    // 如果store.items为空，则加载所有物品
    if (store.items.length === 0) {
      await store.fetchItems()
    }

    // 获取类似物品
    similarItems.value = store.items
      .filter(i => i.id !== itemId && i.category === item.value.category)
      .slice(0, 3)

  } catch (error) {
    message.error('加载物品详情失败')
    console.error(error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>