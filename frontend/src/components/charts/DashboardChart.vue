<template>
  <div class="card">
    <h3 class="mb-4 text-sm font-semibold text-gray-700 dark:text-gray-300">{{ title }}</h3>
    <div class="h-64">
      <Bar v-if="type === 'bar'" :data="chartData" :options="options" />
      <Doughnut v-else :data="chartData" :options="options" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Bar, Doughnut } from 'vue-chartjs';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const props = defineProps({
  title: String,
  type: { type: String, default: 'bar' },
  labels: Array,
  data: Array,
  colors: { type: Array, default: () => ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'] },
});

const chartData = computed(() => ({
  labels: props.labels,
  datasets: [{
    data: props.data,
    backgroundColor: props.colors,
    borderRadius: 6,
  }],
}));

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { position: 'bottom' } },
  scales: props.type === 'bar' ? { y: { beginAtZero: true, ticks: { stepSize: 1 } } } : undefined,
};
</script>
