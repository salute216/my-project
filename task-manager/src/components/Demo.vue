<template>
  <div class="app-container">
    <el-card class="stat-card">
      <div class="stat-item">
        <span>总任务: {{ taskList.length }}</span>
        <span>已完成: {{ taskList.filter(i => i.status).length }}</span>
        <span>完成率: {{ completionRate }}%</span>
        <el-progress :percentage="completionRate" :status="completionRate === 100 ? 'success' : ''" />
      </div>
    </el-card>

    <!-- 改进：使用Element Plus表格替代原生Bootstrap表格 -->
    <el-table :data="taskList" style="width: 100%" border>
      <el-table-column prop="id" label="序号" width="80" align="center" />
      
      <el-table-column prop="subject" label="学习科目" width="180" />
      
      <el-table-column prop="content" label="学习内容" show-overflow-tooltip />
      
      <el-table-column prop="place" label="地点" width="120" />
      
      <!-- 新增：优先级列，带标签颜色 -->
      <el-table-column label="优先级" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.priority === 'high' ? 'danger' : row.priority === 'medium' ? 'warning' : 'info'">
            {{ row.priority === 'high' ? '高' : row.priority === 'medium' ? '中' : '低' }}
          </el-tag>
        </template>
      </el-table-column>
      
      <!-- 新增：截止时间列 -->
      <el-table-column prop="deadline" label="截止时间" width="120" align="center" />
      
      <el-table-column label="完成状态" width="150" align="center">
        <template #default="{ row }">
          <el-switch
            v-model="row.status"
            active-text="已完成"
            inactive-text="未完成"
            inline-prompt
          />
        </template>
      </el-table-column>
      
      <el-table-column label="操作" width="180" align="center">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
          <el-button 
            type="danger" 
            size="small" 
            @click="handleDelete(row)"
            :disabled="!row.status"  <!-- 未完成禁止删除 -->
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 表单区域 -->
  <el-card class="form-card">
    <template #header>
      <span>{{ isEditing ? '编辑任务' : '添加新任务' }}</span>
    </template>
    
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-row :gutter="20">
        <el-col :span="8">
          <el-form-item label="学习科目" prop="subject">
            <el-input v-model.trim="form.subject" placeholder="请输入科目" />
          </el-form-item>
        </el-col>
        
        <el-col :span="8">
          <el-form-item label="学习地点">
            <el-select v-model="form.place" placeholder="选择地点">
              <el-option label="自习室" value="自习室" />
              <el-option label="图书馆" value="图书馆" />
              <el-option label="宿舍" value="宿舍" />
              <el-option label="实验室" value="实验室" />  <!-- 新增选项 -->
            </el-select>
          </el-form-item>
        </el-col>
        
        <el-col :span="8">
          <el-form-item label="优先级">
            <el-radio-group v-model="form.priority">
              <el-radio-button label="high">高</el-radio-button>
              <el-radio-button label="medium">中</el-radio-button>
              <el-radio-button label="low">低</el-radio-button>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="截止时间" prop="deadline">
            <el-date-picker
              v-model="form.deadline"
              type="date"
              placeholder="选择日期"
              value-format="YYYY-MM-DD"
              :disabled-date="disabledDate"  
            />
          </el-form-item>
        </el-col>
        
        <el-col :span="12">
          <el-form-item label="学习内容" prop="content">
            <el-input 
              v-model.trim="form.content" 
              type="textarea" 
              :rows="2"
              placeholder="请输入具体学习内容" 
            />
          </el-form-item>
        </el-col>
      </el-row>
      
      <el-form-item>
        <el-button type="primary" @click="submitForm">
          {{ isEditing ? '保存修改' : '立即添加' }}
        </el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>
  </el-card>
  </div>
</template>

<script setup>
// ... 接上文数据定义
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'

// 确保Element Plus组件正确导入
import 'element-plus/dist/index.css'

// 确保Element Plus组件正确导入
import 'element-plus/dist/index.css'

// 确保Element Plus组件正确导入
import 'element-plus/dist/index.css'

// 改进点：增加priority优先级、deadline截止时间字段
const taskList = ref([
  {
    id: 1,
    subject: 'Vue3 组合式API深入学习',
    content: '掌握ref、reactive、computed的使用场景差异',
    place: '图书馆',
    priority: 'high',  // 新增：high/medium/low
    deadline: '2026-03-25',  // 新增
    status: false
  },
  {
    id: 2,
    subject: 'TypeScript基础',
    content: '学习接口、泛型的实际应用',
    place: '自习室',
    priority: 'medium',
    deadline: '2026-03-28',
    status: true
  }
])

// 新增：计算属性统计完成率
const completionRate = computed(() => {
  if (taskList.value.length === 0) return 0
  const completed = taskList.value.filter(item => item.status).length
  return Math.round((completed / taskList.value.length) * 100)
})
const formRef = ref(null)
const isEditing = ref(false)
const editingId = ref(null)

const form = ref({
  subject: '',
  content: '',
  place: '自习室',
  priority: 'medium',
  deadline: '',
  status: false
})

// 表单验证规则（参考1没有表单验证，此处新增）
const rules = {
  subject: [
    { required: true, message: '请输入学习科目', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  deadline: [
    { required: true, message: '请选择截止时间', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入学习内容', trigger: 'blur' }
  ]
}

// 禁止选择过去日期
const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7
}

// 提交表单（合并新增和编辑逻辑）
const submitForm = async () => {
  await formRef.value.validate()
  
  if (isEditing.value) {
    // 编辑模式：查找并更新
    const index = taskList.value.findIndex(item => item.id === editingId.value)
    if (index !== -1) {
      taskList.value[index] = { ...form.value, id: editingId.value }
      ElMessage.success('修改成功')
    }
  } else {
    // 新增模式
    const newId = taskList.value.length > 0 
      ? Math.max(...taskList.value.map(i => i.id)) + 1 
      : 1
    taskList.value.push({
      ...form.value,
      id: newId
    })
    ElMessage.success('添加成功')
  }
  
  resetForm()
}

// 编辑按钮点击
const handleEdit = (row) => {
  isEditing.value = true
  editingId.value = row.id
  form.value = { ...row }  // 深拷贝避免直接修改
}

// 删除逻辑（与参考1类似但使用Element Plus的确认框）
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除"${row.subject}"吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    taskList.value = taskList.value.filter(item => item.id !== row.id)
    ElMessage.success('删除成功')
  })
}

const resetForm = () => {
  formRef.value?.resetFields()
  isEditing.value = false
  editingId.value = null
}
</script>