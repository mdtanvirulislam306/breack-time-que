<template>
  <div class="space-y-6">
    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      <StatCard label="Total Employees" :value="stats?.totalEmployees ?? '-'" color="blue" />
      <StatCard label="Currently Outside" :value="stats?.currentlyOutside ?? '-'" color="orange" />
      <StatCard label="Returned Today" :value="stats?.returnedToday ?? '-'" color="green" />
      <StatCard label="Total Trips Today" :value="stats?.totalTripsToday ?? '-'" color="purple" />
      <StatCard label="Late Returns Today" :value="stats?.totalLateReturns ?? '-'" color="red" />
    </div>

    <div class="grid gap-6 lg:grid-cols-2">
      <DashboardChart
        title="Trips by Hour (Today)"
        type="bar"
        :labels="hourLabels"
        :data="hourData"
        :colors="hourColors"
      />
      <DashboardChart
        title="Status Breakdown (Today)"
        type="doughnut"
        :labels="['Scheduled', 'Outside', 'Returned', 'Late']"
        :data="statusData"
        :colors="['#9ca3af', '#3b82f6', '#10b981', '#ef4444']"
      />
    </div>

    <div class="card">
      <div class="mb-4 flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Live Outside Queue</h3>
        <router-link to="/live-queue" class="text-sm text-primary-600 hover:underline">View all →</router-link>
      </div>
      <LiveQueueTable :items="liveQueue" compact />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useReportStore } from '../stores/reports';
import { useBookingStore } from '../stores/bookings';
import StatCard from '../components/ui/StatCard.vue';
import DashboardChart from '../components/charts/DashboardChart.vue';
import LiveQueueTable from '../components/bookings/LiveQueueTable.vue';

const reportStore = useReportStore();
const bookingStore = useBookingStore();
const stats = computed(() => reportStore.dashboardStats);
const liveQueue = computed(() => bookingStore.liveQueue.slice(0, 5));

const hourLabels = computed(() => stats.value?.outsideByHour?.map((h) => `${h.hour}:00`) || []);
const hourData = computed(() => stats.value?.outsideByHour?.map((h) => h.count) || []);
const hourColors = computed(() => hourData.value.map((_, i) => `hsl(${210 + i * 8}, 70%, 55%)`));

const statusData = computed(() => {
  const b = stats.value?.statusBreakdown;
  if (!b) return [0, 0, 0, 0];
  return [b.scheduled, b.outside, b.returned, b.late];
});

let interval;

async function refresh() {
  await Promise.all([reportStore.fetchDashboard(), bookingStore.fetchLiveQueue()]);
}

onMounted(() => {
  refresh();
  interval = setInterval(refresh, 1000);
});

onUnmounted(() => clearInterval(interval));
</script>
