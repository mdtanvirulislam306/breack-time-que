<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <input v-model="selectedDate" type="date" class="input max-w-xs" @change="load" />
      <button class="btn-secondary" @click="exportExcel">Export Excel</button>
    </div>

    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Trips</th>
            <th>Total Outside</th>
            <th>Total Late</th>
            <th>Avg Outside</th>
            <th>First Leave</th>
            <th>Last Return</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="!summary.length"><td colspan="7" class="py-8 text-center text-gray-400">No data for this date</td></tr>
          <tr v-for="row in summary" :key="row.employeeId">
            <td>
              <div class="font-medium text-gray-900 dark:text-white">{{ row.employeeName }}</div>
              <div class="text-xs text-gray-400">{{ row.designation }}</div>
            </td>
            <td class="font-semibold">{{ row.trips }}</td>
            <td>{{ row.totalOutsideFormatted }}</td>
            <td :class="row.totalLateMinutes > 0 ? 'text-red-600 font-medium' : ''">{{ row.totalLateFormatted }}</td>
            <td>{{ row.avgOutsideFormatted }}</td>
            <td>{{ row.firstLeaveTime }}</td>
            <td>{{ row.lastReturnTime }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import dayjs from '../utils/time';
import { useReportStore } from '../stores/reports';
import { exportToExcel } from '../utils/export';

const store = useReportStore();
const selectedDate = ref(dayjs().format('YYYY-MM-DD'));
const summary = ref([]);

const columns = [
  { key: 'employeeName', label: 'Employee' },
  { key: 'trips', label: 'Trips' },
  { key: 'totalOutsideFormatted', label: 'Total Outside' },
  { key: 'totalLateFormatted', label: 'Total Late' },
  { key: 'avgOutsideFormatted', label: 'Avg Outside' },
  { key: 'firstLeaveTime', label: 'First Leave' },
  { key: 'lastReturnTime', label: 'Last Return' },
];

async function load() {
  summary.value = await store.fetchDailySummary(selectedDate.value);
}

function exportExcel() {
  exportToExcel(summary.value, columns, `daily-summary-${selectedDate.value}`);
}

onMounted(load);
</script>
