<script setup>
import { ref } from 'vue'

// 模拟商品数据
const goods = ref([
  { id: 1, name: '笔记本电脑', category: '电子产品', price: 5999, stock: 50, status: '在售' },
  { id: 2, name: '智能手机', category: '电子产品', price: 2999, stock: 100, status: '在售' },
  { id: 3, name: '无线耳机', category: '电子产品', price: 399, stock: 200, status: '在售' },
  { id: 4, name: '办公椅', category: '家具', price: 899, stock: 30, status: '缺货' },
  { id: 5, name: '咖啡机', category: '家电', price: 1299, stock: 20, status: '在售' },
])

const search = ref('')

// 过滤商品
const filteredGoods = ref([...goods.value])

const handleSearch = () => {
  if (!search.value) {
    filteredGoods.value = [...goods.value]
    return
  }
  filteredGoods.value = goods.value.filter(good =>
    good.name.includes(search.value) ||
    good.category.includes(search.value) ||
    good.status.includes(search.value)
  )
}
</script>

<template>
  <div class="goods-container">
    <div class="header">
      <h2>商品管理</h2>
      <div class="search-box">
        <el-input
          v-model="search"
          placeholder="搜索商品..."
          style="width: 300px; margin-right: 10px;"
          @input="handleSearch"
        />
        <el-button type="primary">添加商品</el-button>
      </div>
    </div>

    <el-table :data="filteredGoods" style="width: 100%; margin-top: 20px;">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="name" label="商品名称" width="150" />
      <el-table-column prop="category" label="分类" width="120" />
      <el-table-column prop="price" label="价格" width="120">
        <template #default="scope">
          ¥{{ scope.row.price }}
        </template>
      </el-table-column>
      <el-table-column prop="stock" label="库存" width="100" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === '在售' ? 'success' : 'warning'">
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
        :total="filteredGoods.length"
      />
    </div>
  </div>
</template>

<style scoped>
.goods-container {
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