<script setup>
import Calculator from './components/Calculator.vue'
</script>

<template>
  <div class="app-container">
    <header class="app-header">
      <h1>Beautiful Calculator</h1>
      <p>A sleek, responsive calculator built with Vue 3</p>
    </header>
    <main class="app-main">
      <Calculator />
    </main>
    <footer class="app-footer">
      <p>Supports basic arithmetic operations, percentages, and sign toggling</p>
    </footer>
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  min-height: 100svh;
  padding: 20px;
  box-sizing: border-box;
  max-width: 800px;
  margin: 0 auto;
}

.app-header {
  text-align: center;
  margin-bottom: 40px;
  padding-top: 20px;
}

.app-header h1 {
  font-size: 2.5rem;
  margin-bottom: 8px;
  color: var(--text-h);
}

.app-header p {
  color: var(--text);
  font-size: 1.1rem;
  opacity: 0.8;
}

.app-main {
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.app-footer {
  text-align: center;
  padding: 20px;
  margin-top: 40px;
  color: var(--text);
  opacity: 0.6;
  font-size: 0.9rem;
  border-top: 1px solid var(--border);
}

@media (max-width: 768px) {
  .app-container {
    padding: 10px;
  }

  .app-header h1 {
    font-size: 2rem;
  }

  .app-header p {
    font-size: 1rem;
  }

  .app-main {
    padding: 10px;
  }
}
</style>
