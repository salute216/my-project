<script setup>
import { ref, computed } from 'vue'

const display = ref('0')
const previousValue = ref(null)
const operator = ref(null)
const waitingForNewValue = ref(false)

const buttons = [
  { label: 'C', type: 'clear', class: 'clear' },
  { label: '±', type: 'toggleSign', class: 'operator' },
  { label: '%', type: 'percentage', class: 'operator' },
  { label: '÷', type: 'operator', class: 'operator' },
  { label: '7', type: 'number' },
  { label: '8', type: 'number' },
  { label: '9', type: 'number' },
  { label: '×', type: 'operator', class: 'operator' },
  { label: '4', type: 'number' },
  { label: '5', type: 'number' },
  { label: '6', type: 'number' },
  { label: '−', type: 'operator', class: 'operator' },
  { label: '1', type: 'number' },
  { label: '2', type: 'number' },
  { label: '3', type: 'number' },
  { label: '+', type: 'operator', class: 'operator' },
  { label: '0', type: 'number', class: 'zero' },
  { label: '.', type: 'decimal' },
  { label: '=', type: 'equals', class: 'equals' }
]

const displayFormatted = computed(() => {
  const value = parseFloat(display.value)
  if (isNaN(value)) return '0'
  // Format with commas for thousands
  return value.toLocaleString('en-US', {
    maximumFractionDigits: 10
  })
})

function inputNumber(num) {
  if (waitingForNewValue.value) {
    display.value = num
    waitingForNewValue.value = false
  } else {
    display.value = display.value === '0' ? num : display.value + num
  }
}

function inputDecimal() {
  if (waitingForNewValue.value) {
    display.value = '0.'
    waitingForNewValue.value = false
  } else if (!display.value.includes('.')) {
    display.value += '.'
  }
}

function clear() {
  display.value = '0'
  previousValue.value = null
  operator.value = null
  waitingForNewValue.value = false
}

function toggleSign() {
  const value = parseFloat(display.value)
  if (!isNaN(value)) {
    display.value = (-value).toString()
  }
}

function percentage() {
  const value = parseFloat(display.value)
  if (!isNaN(value)) {
    display.value = (value / 100).toString()
  }
}

function setOperator(op) {
  if (operator.value && !waitingForNewValue.value) {
    calculate()
  }
  previousValue.value = parseFloat(display.value)
  operator.value = op
  waitingForNewValue.value = true
}

function calculate() {
  if (previousValue.value === null || operator.value === null) return

  const current = parseFloat(display.value)
  let result = 0

  switch (operator.value) {
    case '+':
      result = previousValue.value + current
      break
    case '−':
      result = previousValue.value - current
      break
    case '×':
      result = previousValue.value * current
      break
    case '÷':
      result = previousValue.value / current
      break
  }

  // Handle division by zero
  if (!isFinite(result)) {
    display.value = 'Error'
  } else {
    // Round to avoid floating point precision issues
    result = Math.round(result * 100000000) / 100000000
    display.value = result.toString()
  }

  previousValue.value = null
  operator.value = null
  waitingForNewValue.value = true
}

function handleButtonClick(button) {
  switch (button.type) {
    case 'number':
      inputNumber(button.label)
      break
    case 'decimal':
      inputDecimal()
      break
    case 'clear':
      clear()
      break
    case 'toggleSign':
      toggleSign()
      break
    case 'percentage':
      percentage()
      break
    case 'operator':
      setOperator(button.label)
      break
    case 'equals':
      calculate()
      break
  }
}
</script>

<template>
  <div class="calculator">
    <div class="display">
      <div class="display-value">{{ displayFormatted }}</div>
      <div class="display-operation" v-if="previousValue !== null">
        {{ previousValue }} {{ operator }}
      </div>
    </div>
    <div class="keypad">
      <button
        v-for="button in buttons"
        :key="button.label"
        :class="['button', button.class || '', button.type]"
        @click="handleButtonClick(button)"
      >
        {{ button.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.calculator {
  background: var(--bg);
  border-radius: 20px;
  box-shadow: var(--shadow);
  overflow: hidden;
  width: 100%;
  max-width: 320px;
  margin: 0 auto;
  border: 1px solid var(--border);
}

.display {
  background: var(--code-bg);
  padding: 20px;
  text-align: right;
  min-height: 100px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  border-bottom: 1px solid var(--border);
}

.display-value {
  font-size: 2.5rem;
  font-weight: 300;
  color: var(--text-h);
  line-height: 1;
  margin-bottom: 8px;
  font-family: var(--mono);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.display-operation {
  font-size: 1rem;
  color: var(--text);
  opacity: 0.7;
  font-family: var(--mono);
  min-height: 1.2rem;
}

.keypad {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 1px;
  background: var(--border);
  padding: 1px;
}

.button {
  background: var(--bg);
  border: none;
  font-size: 1.25rem;
  padding: 20px 0;
  cursor: pointer;
  color: var(--text-h);
  font-family: var(--mono);
  transition: all 0.15s ease;
  position: relative;
  outline: none;
}

.button:hover {
  background: var(--code-bg);
}

.button:active {
  background: var(--border);
  transform: scale(0.98);
}

.button.operator {
  background: var(--accent-bg);
  color: var(--accent);
}

.button.operator:hover {
  background: var(--accent-border);
  opacity: 0.8;
}

.button.clear {
  color: #ff6b6b;
}

.button.equals {
  background: var(--accent);
  color: white;
  grid-column: span 2;
}

.button.equals:hover {
  background: var(--accent-border);
}

.button.zero {
  grid-column: span 2;
}

.button.decimal {
  font-weight: bold;
}

/* Focus styles */
.button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
  z-index: 1;
}

/* Responsive adjustments */
@media (max-width: 480px) {
  .calculator {
    max-width: 100%;
    border-radius: 0;
    border-left: none;
    border-right: none;
  }

  .display {
    padding: 16px;
    min-height: 80px;
  }

  .display-value {
    font-size: 2rem;
  }

  .button {
    padding: 16px 0;
    font-size: 1.1rem;
  }
}
</style>