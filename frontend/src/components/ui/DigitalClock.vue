<template>
  <div class="font-mono text-2xl font-bold tracking-wider text-gray-900 dark:text-white sm:text-3xl">
    {{ time }}
  </div>
  <div class="text-sm text-gray-500 dark:text-gray-400">{{ date }}</div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import dayjs from '../../utils/time';

const time = ref('');
const date = ref('');
let interval;

function tick() {
  const now = dayjs();
  time.value = now.format('HH:mm:ss');
  date.value = now.format('dddd, MMMM D, YYYY');
}

onMounted(() => {
  tick();
  interval = setInterval(tick, 1000);
});

onUnmounted(() => clearInterval(interval));
</script>
