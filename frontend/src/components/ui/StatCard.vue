<template>
  <div class="card flex items-start gap-4">
    <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" :class="iconBg">
      <component :is="icon" class="h-6 w-6" :class="iconColor" />
    </div>
    <div class="min-w-0 flex-1">
      <p class="text-sm font-medium text-gray-500 dark:text-gray-400">{{ label }}</p>
      <p class="mt-1 text-2xl font-bold text-gray-900 dark:text-white">{{ value }}</p>
      <p v-if="subtext" class="mt-1 text-xs text-gray-400">{{ subtext }}</p>
    </div>
  </div>
</template>

<script setup>
import { computed, h } from 'vue';

const props = defineProps({
  label: String,
  value: [String, Number],
  subtext: String,
  color: { type: String, default: 'blue' },
});

const colors = {
  blue: { bg: 'bg-blue-100 dark:bg-blue-900/30', text: 'text-blue-600 dark:text-blue-400' },
  green: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-600 dark:text-green-400' },
  orange: { bg: 'bg-orange-100 dark:bg-orange-900/30', text: 'text-orange-600 dark:text-orange-400' },
  red: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-600 dark:text-red-400' },
  purple: { bg: 'bg-purple-100 dark:bg-purple-900/30', text: 'text-purple-600 dark:text-purple-400' },
};

const iconBg = computed(() => colors[props.color]?.bg || colors.blue.bg);
const iconColor = computed(() => colors[props.color]?.text || colors.blue.text);

const icon = () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', strokeWidth: 2 }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z' }),
]);
</script>
