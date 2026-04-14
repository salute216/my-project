<template>
  <a-card title="发布信息" :bordered="false">
    <a-form
      ref="formRef"
      :model="formState"
      :rules="rules"
      :label-col="{ span: 4 }"
      :wrapper-col="{ span: 16 }"
      @finish="handleSubmit"
    >
      <a-form-item label="信息类型" name="type">
        <a-radio-group v-model:value="formState.type">
          <a-radio-button value="lost">丢失物品</a-radio-button>
          <a-radio-button value="found">拾到物品</a-radio-button>
        </a-radio-group>
      </a-form-item>

      <a-form-item label="物品分类" name="category">
        <a-select v-model:value="formState.category" placeholder="请选择分类">
          <a-select-option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</a-select-option>
        </a-select>
      </a-form-item>

      <a-form-item label="物品标题" name="title">
        <a-input v-model:value="formState.title" placeholder="例如：丢失校园卡（张三）" />
      </a-form-item>

      <a-form-item label="详细描述" name="description">
        <a-textarea
          v-model:value="formState.description"
          placeholder="请详细描述物品特征、丢失/拾到地点、时间等信息"
          :rows="4"
        />
      </a-form-item>

      <a-form-item label="上传图片" name="images">
        <a-upload
          v-model:file-list="fileList"
          list-type="picture-card"
          :before-upload="beforeUpload"
          @preview="handlePreview"
          @remove="handleRemove"
          :multiple="true"
          accept="image/*"
        >
          <div v-if="fileList.length < 5">
            <plus-outlined />
            <div style="margin-top: 8px">上传图片</div>
          </div>
        </a-upload>
        <a-modal :visible="previewVisible" :footer="null" @cancel="handleCancel">
          <img alt="预览" style="width: 100%" :src="previewImage" />
        </a-modal>
        <div style="color: #999; margin-top: 8px;">最多上传5张图片，每张不超过2MB</div>
      </a-form-item>

      <a-form-item label="丢失/拾到地点" name="location">
        <a-input v-model:value="formState.location" placeholder="例如：图书馆三楼自习区" />
      </a-form-item>

      <a-form-item label="丢失/拾到时间" name="time">
        <a-date-picker
          v-model:value="formState.time"
          show-time
          placeholder="选择时间"
          style="width: 100%;"
        />
      </a-form-item>

      <a-form-item label="联系方式" name="contact">
        <a-input v-model:value="formState.contact" placeholder="电话/微信/QQ等，用于联系您" />
      </a-form-item>

      <a-form-item :wrapper-col="{ offset: 4, span: 16 }">
        <a-space>
          <a-button type="primary" html-type="submit" :loading="submitting">发布信息</a-button>
          <a-button @click="$router.push('/')">取消</a-button>
        </a-space>
      </a-form-item>
    </a-form>
  </a-card>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { PlusOutlined } from '@ant-design/icons-vue'
import { useLostFoundStore } from '../store'
import { message } from 'ant-design-vue'
import { useRouter } from 'vue-router'

const store = useLostFoundStore()
const router = useRouter()
const formRef = ref()
const submitting = ref(false)

const formState = reactive({
  type: 'lost',
  category: '',
  title: '',
  description: '',
  location: '',
  time: null,
  contact: ''
})

const rules = {
  type: [{ required: true, message: '请选择信息类型' }],
  category: [{ required: true, message: '请选择物品分类' }],
  title: [{ required: true, message: '请输入物品标题' }],
  description: [{ required: true, message: '请输入详细描述' }],
  location: [{ required: true, message: '请输入地点' }],
  time: [{ required: true, message: '请选择时间' }],
  contact: [{ required: true, message: '请输入联系方式' }]
}

const categories = store.categories

// 图片上传相关
const fileList = ref([])
const previewVisible = ref(false)
const previewImage = ref('')

const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    message.error('只能上传图片文件！')
    return false
  }
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isLt2M) {
    message.error('图片大小不能超过2MB！')
    return false
  }
  // 模拟上传，实际项目中需要调用上传接口
  fileList.value = [...fileList.value, file]
  return false // 阻止自动上传
}

const handlePreview = async (file) => {
  if (!file.url && !file.preview) {
    file.preview = await getBase64(file.originFileObj)
  }
  previewImage.value = file.url || file.preview
  previewVisible.value = true
}

const handleCancel = () => {
  previewVisible.value = false
}

const handleRemove = (file) => {
  const index = fileList.value.indexOf(file)
  const newFileList = fileList.value.slice()
  newFileList.splice(index, 1)
  fileList.value = newFileList
}

const getBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = error => reject(error)
  })
}

const handleSubmit = async () => {
  try {
    await formRef.value.validateFields()
    submitting.value = true

    // 模拟上传图片
    const imageUrls = fileList.value.map(file => file.name)

    const item = {
      type: formState.type,
      category: formState.category,
      title: formState.title,
      description: formState.description,
      location: formState.location,
      time: formState.time ? formState.time.format('YYYY-MM-DD HH:mm') : '',
      contact: formState.contact,
      images: imageUrls
    }

    await store.addItem(item)
    message.success('发布成功！')
    router.push('/home')
  } catch (error) {
    console.log('Validation failed:', error)
    if (error.message) {
      message.error('发布失败: ' + error.message)
    }
  } finally {
    submitting.value = false
  }
}
</script>