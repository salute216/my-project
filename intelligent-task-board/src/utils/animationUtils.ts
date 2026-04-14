/**
 * 动画工具函数
 */

/**
 * 延迟执行函数
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 创建弹簧动画效果
 */
export function springAnimation(
  start: number,
  end: number,
  duration: number,
  onUpdate: (value: number) => void
): Promise<void> {
  return new Promise(resolve => {
    const startTime = Date.now();
    const delta = end - start;

    function animate() {
      const currentTime = Date.now();
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // 使用缓动函数（easeOutCubic）
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = start + delta * easeProgress;

      onUpdate(currentValue);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(animate);
  });
}

/**
 * 创建渐入动画
 */
export function fadeIn(element: HTMLElement, duration = 300): Promise<void> {
  return new Promise(resolve => {
    element.style.opacity = '0';
    element.style.display = 'block';

    let startTime: number | null = null;

    function animate(currentTime: number) {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      element.style.opacity = progress.toString();

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        resolve();
      }
    }

    requestAnimationFrame(animate);
  });
}

/**
 * 创建淡出动画
 */
export function fadeOut(element: HTMLElement, duration = 300): Promise<void> {
  return new Promise(resolve => {
    let startTime: number | null = null;

    function animate(currentTime: number) {
      if (!startTime) startTime = currentTime;
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      element.style.opacity = (1 - progress).toString();

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        element.style.display = 'none';
        resolve();
      }
    }

    requestAnimationFrame(animate);
  });
}

/**
 * 创建滑动动画
 */
export function slideIn(element: HTMLElement, direction: 'up' | 'down' | 'left' | 'right' = 'up', duration = 300): Promise<void> {
  return new Promise(resolve => {
    const computedStyle = window.getComputedStyle(element);
    const originalTransform = computedStyle.transform;
    const originalTransition = computedStyle.transition;

    // 设置初始位置
    let startTransform = '';
    switch (direction) {
      case 'up':
        startTransform = 'translateY(20px)';
        break;
      case 'down':
        startTransform = 'translateY(-20px)';
        break;
      case 'left':
        startTransform = 'translateX(20px)';
        break;
      case 'right':
        startTransform = 'translateX(-20px)';
        break;
    }

    element.style.transform = `${originalTransform} ${startTransform}`;
    element.style.opacity = '0';
    element.style.transition = `transform ${duration}ms ease, opacity ${duration}ms ease`;

    // 触发动画
    requestAnimationFrame(() => {
      element.style.transform = originalTransform;
      element.style.opacity = '1';
    });

    setTimeout(() => {
      element.style.transition = originalTransition;
      resolve();
    }, duration);
  });
}

/**
 * 创建缩放动画
 */
export function scaleIn(element: HTMLElement, duration = 300): Promise<void> {
  return new Promise(resolve => {
    const computedStyle = window.getComputedStyle(element);
    const originalTransform = computedStyle.transform;
    const originalTransition = computedStyle.transition;

    element.style.transform = `${originalTransform} scale(0.8)`;
    element.style.opacity = '0';
    element.style.transition = `transform ${duration}ms ease, opacity ${duration}ms ease`;

    requestAnimationFrame(() => {
      element.style.transform = originalTransform;
      element.style.opacity = '1';
    });

    setTimeout(() => {
      element.style.transition = originalTransition;
      resolve();
    }, duration);
  });
}

/**
 * 创建闪烁动画（用于高亮元素）
 */
export function pulseAnimation(element: HTMLElement, duration = 1000): Promise<void> {
  return new Promise(resolve => {
    const originalBoxShadow = element.style.boxShadow;
    const originalTransition = element.style.transition;

    element.style.boxShadow = '0 0 0 0 rgba(170, 59, 255, 0.7)';
    element.style.transition = `box-shadow ${duration}ms ease`;

    requestAnimationFrame(() => {
      element.style.boxShadow = '0 0 0 10px rgba(170, 59, 255, 0)';
    });

    setTimeout(() => {
      element.style.boxShadow = originalBoxShadow;
      element.style.transition = originalTransition;
      resolve();
    }, duration);
  });
}

/**
 * 创建打字机效果
 */
export function typewriterEffect(
  element: HTMLElement,
  text: string,
  speed = 50
): Promise<void> {
  return new Promise(resolve => {
    let i = 0;
    element.textContent = '';

    function type() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(type, speed);
      } else {
        resolve();
      }
    }

    type();
  });
}

/**
 * 创建粒子动画效果
 */
export function createParticleAnimation(
  x: number,
  y: number,
  color: string = '#aa3bff',
  count: number = 10
): void {
  for (let i = 0; i < count; i++) {
    const particle = document.createElement('div');
    particle.style.position = 'fixed';
    particle.style.left = `${x}px`;
    particle.style.top = `${y}px`;
    particle.style.width = '4px';
    particle.style.height = '4px';
    particle.style.backgroundColor = color;
    particle.style.borderRadius = '50%';
    particle.style.pointerEvents = 'none';
    particle.style.zIndex = '10000';

    document.body.appendChild(particle);

    const angle = Math.random() * Math.PI * 2;
    const velocity = 2 + Math.random() * 2;
    const vx = Math.cos(angle) * velocity;
    const vy = Math.sin(angle) * velocity;

    let opacity = 1;
    let size = 4;

    function animate() {
      opacity -= 0.02;
      size -= 0.1;

      if (opacity <= 0 || size <= 0) {
        document.body.removeChild(particle);
        return;
      }

      x += vx;
      y += vy;

      particle.style.opacity = opacity.toString();
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.transform = `translate(${vx * 10}px, ${vy * 10}px)`;

      requestAnimationFrame(animate);
    }

    requestAnimationFrame(animate);
  }
}

/**
 * 防抖函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * 节流函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false;

  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * 创建CSS动画类名
 */
export function getAnimationClass(
  animationName: string,
  duration: number = 300,
  timingFunction: string = 'ease'
): string {
  return `${animationName} ${duration}ms ${timingFunction}`;
}