<template>
  <div v-if="loading" class="py-12 text-center text-gray-400">Loading...</div>
  <div v-else-if="employee" class="space-y-6">
    <div class="card">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-4">
          <div class="flex h-16 w-16 items-center justify-center rounded-full bg-primary-100 text-2xl font-bold text-primary-600 dark:bg-primary-900/30">
            {{ employee.name.charAt(0) }}
          </div>
          <div>
            <h2 class="text-2xl font-bold text-gray-900 dark:text-white">{{ employee.name }}</h2>
            <p class="text-gray-500">{{ employee.designation }} · {{ employee.ein }}</p>
          </div>
        </div>
        <span class="inline-flex self-start rounded-full px-3 py-1 text-sm font-medium" :class="employee.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'">
          {{ employee.status }}
        </span>
      </div>
      <div class="mt-6 grid gap-4 sm:grid-cols-3">
        <div><p class="text-sm text-gray-500">Employee ID</p><p class="font-medium">#{{ employee.id }}</p></div>
        <div><p class="text-sm text-gray-500">EIN</p><p class="font-mono font-medium">{{ employee.ein }}</p></div>
        <div><p class="text-sm text-gray-500">Joined</p><p class="font-medium">{{ formatDate(employee.createdAt) }}</p></div>
      </div>
    </div>

    <div class="card">
      <h3 class="mb-4 text-lg font-semibold text-gray-900 dark:text-white">Recent Bookings</h3>
      <div class="table-container !border-0">
        <table class="data-table">
          <thead>
            <tr>
              <th>Reason</th>
              <th>Leave</th>
              <th>Expected</th>
              <th>Actual Return</th>
              <th>Outside</th>
              <th>Late</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!employee.bookingMembers?.length"><td colspan="7" class="py-6 text-center text-gray-400">No bookings</td></tr>
            <tr v-for="m in employee.bookingMembers" :key="m.id">
              <td>{{ m.booking.reason }}</td>
              <td>{{ formatDateTime(m.booking.leaveTime) }}</td>
              <td>{{ formatTime(m.booking.expectedReturnTime) }}</td>
              <td>{{ formatDateTime(m.actualReturnTime) }}</td>
              <td>{{ formatDuration(m.outsideDurationMinutes) }}</td>
              <td>{{ formatDuration(m.lateDurationMinutes) }}</td>
              <td><StatusBadge :status="m.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { useEmployeeStore } from '../stores/employees';
import StatusBadge from '../components/ui/StatusBadge.vue';
import { formatDate, formatTime, formatDateTime, formatDuration } from '../utils/time';

const route = useRoute();
const store = useEmployeeStore();
const employee = ref(null);
const loading = ref(true);

onMounted(async () => {
  employee.value = await store.getEmployee(route.params.id);
  loading.value = false;
});
</script>
