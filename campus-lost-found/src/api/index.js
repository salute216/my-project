import axios from 'axios';

// 创建axios实例
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器
api.interceptors.request.use(
  config => {
    // 可以在这里添加token等
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  response => {
    return response.data;
  },
  error => {
    console.error('API Error:', error.response?.data || error.message);

    // 统一错误处理
    if (error.response) {
      // 服务器返回错误状态码
      const { status, data } = error.response;
      if (status === 401) {
        // 未授权，跳转到登录页
        localStorage.removeItem('isLoggedIn');
        window.location.href = '/login';
      }
      return Promise.reject(data?.error || `请求失败: ${status}`);
    } else if (error.request) {
      // 请求发送但无响应
      return Promise.reject('网络错误，请检查网络连接');
    } else {
      // 其他错误
      return Promise.reject(error.message);
    }
  }
);

export default api;