<!-- BookCard.vue 子组件：封装图书卡片，接收父组件传值+预留插槽 -->
<template>
  <div class="card m-3" style="width: 20rem;">
    <!-- 具名插槽：图书标题区（父组件自定义标题样式/内容） -->
    <div class="card-header">
      <slot name="title">默认图书标题</slot>
    </div>
    <div class="card-body">
      <!-- 父组件传递的基础数据展示 -->
      <p class="card-text"><strong>作者：</strong>{{ bookAuthor }}</p>
      <p class="card-text"><strong>价格：</strong>¥{{ bookPrice }}</p>
      <p class="card-text"><strong>库存：</strong>{{ bookStock }}本</p>
      <!-- 作用域插槽：子组件向父组件传递数据（图书状态），父组件自定义渲染 -->
      <div class="mt-2">
        <slot name="status" :stock="bookStock" :isInStock="bookStock > 0"></slot>
      </div>
      <!-- 默认插槽：父组件自定义额外内容 -->
      <slot></slot>
    </div>
  </div>
</template>

<script setup>
// 步骤1：子组件通过defineProps接收父组件传递的数据，添加类型校验
const props = defineProps({
  bookAuthor: {
    type: String,
    required: true, // 必传项
    default: "未知作者"
  },
  bookPrice: {
    type: Number,
    required: true,
    default: 0
  },
  bookStock: {
    type: Number,
    required: true,
    default: 0
  }
})
</script>