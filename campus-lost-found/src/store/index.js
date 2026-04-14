import { defineStore } from 'pinia'
import api from '../api/index'

export const useLostFoundStore = defineStore('lostFound', {
  state: () => ({
    items: [],
    categories: ['证件', '电子产品', '书籍', '衣物', '其他'], // 初始分类，可以从API获取
    filter: {
      category: '',
      keyword: '',
      type: 'all' // all, lost, found
    },
    loading: false,
    error: null,
    // 用户相关状态
    currentUser: null,
    userItems: []
  }),
  getters: {
    filteredItems(state) {
      return state.items.filter(item => {
        const matchCategory = !state.filter.category || item.category === state.filter.category
        const matchKeyword = !state.filter.keyword ||
          item.title.includes(state.filter.keyword) ||
          item.description.includes(state.filter.keyword)
        const matchType = state.filter.type === 'all' || item.type === state.filter.type
        return matchCategory && matchKeyword && matchType
      })
    },
    // 用户相关getters
    isLoggedIn(state) {
      return !!state.currentUser || localStorage.getItem('isLoggedIn') === 'true'
    },
    currentUserInfo(state) {
      if (state.currentUser) {
        return state.currentUser
      }
      const userStr = localStorage.getItem('user')
      if (userStr) {
        try {
          return JSON.parse(userStr)
        } catch (e) {
          return null
        }
      }
      return null
    },
    isAdmin(state) {
      const user = this.currentUserInfo
      return user && user.role === 'admin'
    },
    isItemOwner: (state) => (item) => {
      const userStr = localStorage.getItem('user')
      if (!userStr) return false
      try {
        const user = JSON.parse(userStr)
        return user && item.user_id === user.id
      } catch (e) {
        return false
      }
    }
  },
  actions: {
    // 获取所有物品
    async fetchItems() {
      this.loading = true
      this.error = null
      try {
        const params = {}
        if (this.filter.type !== 'all') params.type = this.filter.type
        if (this.filter.category) params.category = this.filter.category
        if (this.filter.keyword) params.keyword = this.filter.keyword

        const items = await api.get('/items', { params })
        console.log('API返回的数据:', items)
        this.items = items.map(item => ({
          id: item.id,
          type: item.type,
          category: item.category,
          title: item.title,
          description: item.description,
          location: item.location,
          time: item.time,
          contact: item.contact,
          // 用户相关字段
          user_id: item.user_id,
          publisher_username: item.publisher_username,
          // 转换数据库下划线字段为前端驼峰字段
          createdAt: item.created_at || item.createdAt,
          updatedAt: item.updated_at || item.updatedAt,
          // 确保images是数组
          images: Array.isArray(item.images) ? item.images : (item.images ? JSON.parse(item.images) : [])
        }))
        console.log('转换后的items:', this.items)
      } catch (error) {
        this.error = error.message || '获取数据失败'
        console.error('Failed to fetch items:', error)
      } finally {
        this.loading = false
      }
    },

    // 获取单个物品
    async fetchItemById(id) {
      this.loading = true
      this.error = null
      try {
        const item = await api.get(`/items/${id}`)
        return {
          id: item.id,
          type: item.type,
          category: item.category,
          title: item.title,
          description: item.description,
          location: item.location,
          time: item.time,
          contact: item.contact,
          // 用户相关字段
          user_id: item.user_id,
          publisher_username: item.publisher_username,
          // 转换数据库下划线字段为前端驼峰字段
          createdAt: item.created_at || item.createdAt,
          updatedAt: item.updated_at || item.updatedAt,
          // 确保images是数组
          images: Array.isArray(item.images) ? item.images : (item.images ? JSON.parse(item.images) : [])
        }
      } catch (error) {
        this.error = error.message || '获取物品详情失败'
        console.error('Failed to fetch item:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 添加物品
    async addItem(item) {
      this.loading = true
      this.error = null
      try {
        const newItem = await api.post('/items', {
          ...item,
          images: item.images || []
        })
        this.items.unshift({
          ...newItem,
          images: Array.isArray(newItem.images) ? newItem.images : (newItem.images ? JSON.parse(newItem.images) : [])
        })
        return newItem
      } catch (error) {
        this.error = error.message || '添加物品失败'
        console.error('Failed to add item:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 更新物品
    async updateItem(id, item) {
      this.loading = true
      this.error = null
      try {
        await api.put(`/items/${id}`, {
          ...item,
          images: item.images || []
        })
        // 更新本地状态
        const index = this.items.findIndex(i => i.id == id)
        if (index !== -1) {
          this.items[index] = {
            ...this.items[index],
            ...item,
            images: item.images || []
          }
        }
      } catch (error) {
        this.error = error.message || '更新物品失败'
        console.error('Failed to update item:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 删除物品
    async deleteItem(id) {
      this.loading = true
      this.error = null
      try {
        await api.delete(`/items/${id}`)
        this.items = this.items.filter(item => item.id != id)
      } catch (error) {
        this.error = error.message || '删除物品失败'
        console.error('Failed to delete item:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 获取分类列表
    async fetchCategories() {
      try {
        const categories = await api.get('/items/categories/list')
        this.categories = categories
      } catch (error) {
        console.error('Failed to fetch categories:', error)
        // 失败时使用默认分类
      }
    },

    // 获取统计信息
    async fetchStats() {
      try {
        return await api.get('/items/stats/summary')
      } catch (error) {
        console.error('Failed to fetch stats:', error)
        return { total: 0, lostCount: 0, foundCount: 0 }
      }
    },

    // 更新过滤条件并重新获取数据
    updateFilter(filter) {
      this.filter = { ...this.filter, ...filter }
      this.fetchItems()
    },

    // ========== 用户相关方法 ==========

    // 获取当前用户信息
    async fetchCurrentUser() {
      try {
        const user = await api.get('/users/me')
        this.currentUser = user
        return user
      } catch (error) {
        console.error('Failed to fetch current user:', error)
        // 如果token无效，清除本地存储
        if (error.response?.status === 401) {
          this.logout()
        }
        throw error
      }
    },

    // 用户注销
    logout() {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      localStorage.removeItem('isLoggedIn')
      localStorage.removeItem('username')
      this.currentUser = null
      this.userItems = []
      window.location.href = '/login'
    },

    // 获取当前用户的物品
    async fetchUserItems() {
      this.loading = true
      this.error = null
      try {
        const items = await api.get('/items/my-items')
        this.userItems = items.map(item => ({
          id: item.id,
          type: item.type,
          category: item.category,
          title: item.title,
          description: item.description,
          location: item.location,
          time: item.time,
          contact: item.contact,
          user_id: item.user_id,
          publisher_username: item.publisher_username,
          createdAt: item.created_at || item.createdAt,
          updatedAt: item.updated_at || item.updatedAt,
          images: Array.isArray(item.images) ? item.images : (item.images ? JSON.parse(item.images) : [])
        }))
      } catch (error) {
        this.error = error.message || '获取用户物品失败'
        console.error('Failed to fetch user items:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 注册用户
    async register(username, password) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post('/users/register', { username, password })
        const { user, token } = response

        // 保存认证信息
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
        localStorage.setItem('isLoggedIn', 'true')
        localStorage.setItem('username', user.username)

        this.currentUser = user
        return response
      } catch (error) {
        this.error = error.message || '注册失败'
        console.error('Failed to register:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 更新用户信息
    async updateUser(userId, updates) {
      this.loading = true
      this.error = null
      try {
        await api.put(`/users/${userId}`, updates)

        // 如果更新的是当前用户，刷新用户信息
        if (this.currentUserInfo && this.currentUserInfo.id === userId) {
          await this.fetchCurrentUser()
        }
      } catch (error) {
        this.error = error.message || '更新用户信息失败'
        console.error('Failed to update user:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 获取所有用户（仅管理员）
    async fetchAllUsers() {
      this.loading = true
      this.error = null
      try {
        const users = await api.get('/users')
        return users
      } catch (error) {
        this.error = error.message || '获取用户列表失败'
        console.error('Failed to fetch users:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 创建用户（管理员用）
    async createUser(username, password, role = 'user') {
      this.loading = true
      this.error = null
      try {
        const response = await api.post('/users/register', { username, password, role })
        return response
      } catch (error) {
        this.error = error.message || '创建用户失败'
        console.error('Failed to create user:', error)
        throw error
      } finally {
        this.loading = false
      }
    },

    // 删除用户（仅管理员）
    async deleteUser(userId) {
      this.loading = true
      this.error = null
      try {
        await api.delete(`/users/${userId}`)
      } catch (error) {
        this.error = error.message || '删除用户失败'
        console.error('Failed to delete user:', error)
        throw error
      } finally {
        this.loading = false
      }
    }
  }
})