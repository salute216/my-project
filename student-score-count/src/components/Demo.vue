<template>
  <div class="container mt-4">
    <h3>学生成绩统计</h3>
    <hr />

    <!-- 输入区域：数据绑定 -->
    <div class="mb-3">
      <input
        v-model="stuName"
        class="form-control mb-2"
        placeholder="请输入学生姓名"
      />
      <input
        v-model.number="chinese"
        type="number"
        class="form-control mb-2"
        placeholder="语文成绩"
      />
      <input
        v-model.number="math"
        type="number"
        class="form-control mb-2"
        placeholder="数学成绩"
      />

      <!-- 事件绑定 + 事件对象 -->
      <button class="btn btn-primary" @click="addStu($event)">
        添加学生信息
      </button>
      <button class="btn btn-secondary ms-2" @click="clearAll">清空</button>
    </div>

    <!-- 列表渲染 v-for -->
    <table class="table table-bordered" v-if="stuList.length > 0">
      <thead>
        <tr>
          <th>姓名</th>
          <th>语文</th>
          <th>数学</th>
          <th>总分</th>
          <th>平均分</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(item, index) in stuList" :key="index">
          <td>{{ item.name }}</td>
          <td>{{ item.chinese }}</td>
          <td>{{ item.math }}</td>
          <td>{{ item.total }}</td>
          <td>{{ item.avg }}</td>
        </tr>
      </tbody>
    </table>

    <!-- v-if 条件渲染 -->
    <div v-else class="text-muted">暂无学生数据</div>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue'

// 响应式数据绑定
const stuName = ref('')
const chinese = ref('')
const math = ref('')
const stuList = ref([])

// 计算属性：自动统计总分、平均分（演示用）
const totalScore = computed(() => {
  let sum = 0
  stuList.value.forEach(item => {
    sum += item.chinese + item.math
  })
  return sum
})

// 事件方法 + 事件对象 $event
const addStu = (e) => {
  console.log('事件目标：', e.target) // 事件对象演示
  
  if (!stuName.value || !chinese.value || !math.value) {
    alert('请填写完整信息')
    return
  }

  // 生成新学生数据
  const newStu = {
    name: stuName.value,
    chinese: chinese.value,
    math: math.value,
    total: chinese.value + math.value,
    avg: ((chinese.value + math.value) / 2).toFixed(1)
  }

  stuList.value.push(newStu)

  // 清空输入框
  stuName.value = ''
  chinese.value = ''
  math.value = ''
}

// 清空所有
const clearAll = () => {
  stuList.value = []
}
</script>