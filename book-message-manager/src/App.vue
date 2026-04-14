<!-- App.vue 父组件 -->
<template>
  <div class="container mt-5">
    <h2>图书信息管理</h2>
    <hr>

    <!-- 自定义指令：自动聚焦 -->
    <div class="mb-4">
      <input 
        v-focus 
        v-model.trim="searchKey" 
        class="form-control w-50" 
        placeholder="输入图书名称搜索..."
      >
    </div>

    <!-- 循环渲染 8 本图书 -->
    <div class="d-flex flex-wrap gap-3">
      <BookCard 
        v-for="book in bookList"
        :key="book.id"
        :book-author="book.author"
        :book-price="book.price"
        :book-stock="book.stock"
      >
        <!-- 具名插槽：图书标题 -->
        <template #title>
          <h5 class="m-0 text-primary">{{ book.name }}</h5>
        </template>

        <!-- 作用域插槽：库存状态 -->
        <template #status="{ stock, isInStock }">
          <span class="badge" :class="isInStock ? 'bg-success' : 'bg-danger'">
            {{ isInStock ? `有货（${stock}本）` : '无货' }}
          </span>
        </template>

        <!-- 默认插槽：按钮 -->
        <button class="btn btn-sm btn-outline-primary mt-2" @click="handleClick(book.name)">
          加入购物车
        </button>
      </BookCard>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import BookCard from './components/BookCard.vue'

// 搜索框
const searchKey = ref('')

// 8 本图书完整数据
const bookList = ref([
  {
    id: 1,
    name: 'Vue3实战开发',
    author: '黑马程序员',
    price: 59.9,
    stock: 20
  },
  {
    id: 2,
    name: 'JavaScript高级程序设计',
    author: '尼古拉斯·泽卡斯',
    price: 89.0,
    stock: 0
  },
  {
    id: 3,
    name: 'CSS核心布局宝典',
    author: '张鑫旭',
    price: 69.0,
    stock: 15
  },
  {
    id: 4,
    name: 'HTML5从入门到精通',
    author: '李炎恢',
    price: 49.0,
    stock: 8
  },
  {
    id: 5,
    name: 'TypeScript编程指南',
    author: '廖雪峰',
    price: 75.0,
    stock: 12
  },
  {
    id: 6,
    name: 'Node.js后端开发',
    author: '朴灵',
    price: 65.0,
    stock: 6
  },
  {
    id: 7,
    name: 'React全栈开发',
    author: '程墨',
    price: 85.0,
    stock: 18
  },
  {
    id: 8,
    name: '从0到1 CTFer成长之路',
    author: 'NULL战队',
    price: 128.0,
    stock: 0
  }
])

// 点击事件
const handleClick = (bookName) => {
  alert(`已将《${bookName}》加入购物车！`)
}

// 自定义指令：自动聚焦
const vFocus = {
  mounted(el) {
    el.focus()
  }
}
</script>

<style scoped>
.d-flex {
  flex-wrap: wrap;
}
</style>