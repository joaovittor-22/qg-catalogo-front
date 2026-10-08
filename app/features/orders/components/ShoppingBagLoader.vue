<script setup lang="ts">
withDefaults(defineProps<{ label?: string; completed?: boolean; compact?: boolean }>(), {
  label: 'Separando os produtos…',
  completed: false,
  compact: false,
})
</script>

<template>
  <div class="bag-loader" :data-compact="compact || undefined" role="status" aria-live="polite">
    <div class="market-stamp">mercearia</div>
    <div class="bag-scene" :data-completed="completed || undefined" aria-hidden="true">
      <svg class="grocery apple" viewBox="0 0 32 32">
        <path d="M16 10c-7-5-13 1-11 9 2 8 7 10 11 7 4 3 9 1 11-7 2-8-4-14-11-9Z" />
        <path d="M16 10c0-5 3-7 7-7M17 7c-4 0-6-2-7-5" />
      </svg>
      <svg class="grocery bottle" viewBox="0 0 32 32">
        <path d="M12 3h8v6l3 4v14H9V13l3-4V3Z" />
        <path d="M9 16h14" />
      </svg>
      <svg class="grocery baguette" viewBox="0 0 32 32">
        <path d="M7 27C1 21 11 7 19 3c5-2 10 3 8 8-4 8-18 18-20 16Z" />
        <path d="m12 20 4 1m1-8 4 2" />
      </svg>
      <svg class="bag" viewBox="0 0 140 130">
        <path class="bag-paper" d="M28 46h84l-8 72H36L28 46Z" />
        <path class="bag-handle" d="M50 50c0-28 40-28 40 0" />
        <path class="bag-fold" d="M33 62h74" />
        <path class="bag-check" d="m52 82 13 13 27-31" />
        <g class="bag-face">
          <circle cx="59" cy="79" r="2.8" />
          <circle cx="81" cy="79" r="2.8" />
          <path d="M56 89c7 8 21 8 28 0" />
        </g>
      </svg>
    </div>
    <p class="loader-title">{{ completed ? 'Tudo certo!' : label }}</p>
    <p class="loader-copy">
      {{
        completed
          ? 'Seu pedido foi criado com segurança.'
          : 'Um instante, estamos arrumando a sacola.'
      }}
    </p>
    <span class="loading-dots" aria-hidden="true"><i /><i /><i /></span>
  </div>
</template>

<style scoped>
.bag-loader {
  padding: var(--space-8);
  text-align: center;
}
.bag-loader[data-compact] {
  padding: var(--space-5);
}
.market-stamp {
  display: inline-block;
  margin-bottom: 0.25rem;
  color: var(--color-primary);
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
.bag-scene {
  position: relative;
  width: 8.75rem;
  height: 8.1rem;
  margin: auto;
}
.bag {
  position: absolute;
  z-index: 3;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  stroke: var(--color-primary);
  stroke-width: 4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.bag-paper {
  fill: #f3dfac;
}
.bag-handle,
.bag-fold,
.bag-check {
  fill: none;
}
.bag-face circle {
  fill: var(--color-primary);
  stroke: none;
}
.bag-face path {
  fill: none;
  stroke-width: 3.5;
}
.bag-check {
  stroke-dasharray: 55;
  stroke-dashoffset: 55;
}
.grocery {
  position: absolute;
  z-index: 2;
  top: -0.4rem;
  width: 1.8rem;
  height: 1.8rem;
  fill: color-mix(in srgb, var(--color-accent), white 15%);
  stroke: var(--color-foreground);
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  animation: grocery-drop 1.65s cubic-bezier(0.2, 0.75, 0.25, 1) infinite;
}
.apple {
  left: 19%;
  fill: #df765d;
}
.bottle {
  left: 43%;
  animation-delay: 0.28s;
  fill: #f8f1d2;
}
.baguette {
  left: 54%;
  animation-delay: 0.56s;
  fill: #dfa946;
}
.bag-scene[data-completed] .grocery {
  opacity: 0;
  animation: none;
}
.bag-scene[data-completed] .bag-face {
  display: none;
}
.bag-scene[data-completed] .bag-check {
  animation: draw-check 0.5s var(--ease-standard) forwards;
}
.loader-title {
  margin-top: 0.5rem;
  font: 800 1.3rem var(--font-display);
}
.loader-copy {
  margin-top: 0.3rem;
  color: var(--color-muted);
  font-size: 0.82rem;
}
.loading-dots {
  display: flex;
  justify-content: center;
  gap: 0.3rem;
  margin-top: 0.9rem;
}
.loading-dots i {
  width: 0.35rem;
  height: 0.35rem;
  border-radius: 50%;
  background: var(--color-primary);
  animation: dot-bounce 1s ease-in-out infinite;
}
.loading-dots i:nth-child(2) {
  animation-delay: 0.14s;
}
.loading-dots i:nth-child(3) {
  animation-delay: 0.28s;
}
@keyframes grocery-drop {
  0% {
    opacity: 0;
    transform: translateY(-1rem) rotate(-12deg) scale(0.7);
  }
  30%,
  65% {
    opacity: 1;
  }
  70% {
    transform: translateY(4.4rem) rotate(8deg) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(4.8rem) scale(0.65);
  }
}
@keyframes dot-bounce {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.35;
  }
  30% {
    transform: translateY(-0.3rem);
    opacity: 1;
  }
}
@keyframes draw-check {
  to {
    stroke-dashoffset: 0;
  }
}
</style>
