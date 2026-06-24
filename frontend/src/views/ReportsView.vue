<template>
  <div class="space-y-6">
    <div class="flex gap-2 overflow-x-auto border-b border-gray-200 dark:border-gray-700">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="whitespace-nowrap border-b-2 px-4 py-2 text-sm font-medium transition-colors"
        :class="activeTab === tab.id
          ? 'border-primary-600 text-primary-600'
          : 'border-transparent text-gray-500 hover:text-gray-700'"
        @click="activeTab = tab.id"
      >{{ tab.label }}</button>
    </div>

    <!-- Daily Report -->
    <div v-if="activeTab === 'daily'" class="space-y-4">
      <div class="flex gap-3">
        <input v-model="dailyDate" type="date" class="input max-w-xs" @change="loadDaily" />
        <button class="btn-secondary" @click="exportDaily">Export</button>
      </div>
      <ReportTable :rows="dailyRows" :columns="summaryColumns" />
    </div>

    <!-- Monthly Report -->
    <div v-if="activeTab === 'monthly'" class="space-y-4">
      <div class="flex gap-3">
        <input v-model="month" type="month" class="input max-w-xs" @change="loadMonthly" />
        <button class="btn-secondary" @click="exportMonthly">Export</button>
      </div>
      <p v-if="monthlyData" class="text-sm text-gray-500">Total trips: {{ monthlyData.totalTrips }}</p>
      <ReportTable :rows="monthlyRows" :columns="summaryColumns" />
    </div>

    <!-- Late Report -->
    <div v-if="activeTab === 'late'" class="space-y-4">
      <select v-model="latePeriod" class="input max-w-xs" @change="loadLate">
        <option value="today">Today</option>
        <option value="week">This Week</option>
        <option value="month">This Month</option>
      </select>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Designation</th>
              <th>Leave</th>
              <th>Expected</th>
              <th>Actual</th>
              <th>Late By</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!store.lateReport.length"><td colspan="7" class="py-8 text-center text-gray-400">No late returns</td></tr>
            <tr v-for="r in store.lateReport" :key="r.id">
              <td class="font-medium">{{ r.employeeName }}</td>
              <td>{{ r.designation }}</td>
              <td>{{ formatDateTime(r.leaveTime) }}</td>
              <td>{{ formatTime(r.expectedReturnTime) }}</td>
              <td>{{ formatDateTime(r.actualReturnTime) }}</td>
              <td class="font-medium text-red-600">{{ r.lateFormatted }}</td>
              <td>{{ r.reason }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Frequent Outside -->
    <div v-if="activeTab === 'frequent'" class="space-y-4">
      <select v-model="freqPeriod" class="input max-w-xs" @change="loadFrequent">
        <option value="week">This Week</option>
        <option value="month">This Month</option>
      </select>
      <ReportTable :rows="store.frequentReport" :columns="freqColumns" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import dayjs from '../utils/time';
import { useReportStore } from '../stores/reports';
import { formatDateTime, formatTime } from '../utils/time';
import { exportToExcel } from '../utils/export';
import ReportTable from '../components/reports/ReportTable.vue';

const store = useReportStore();
const activeTab = ref('daily');
const dailyDate = ref(dayjs().format('YYYY-MM-DD'));
const month = ref(dayjs().format('YYYY-MM'));
const latePeriod = ref('month');
const freqPeriod = ref('month');
const dailyRows = ref([]);
const monthlyData = ref(null);

const tabs = [
  { id: 'daily', label: 'Daily Report' },
  { id: 'monthly', label: 'Monthly Report' },
  { id: 'late', label: 'Late Report' },
  { id: 'frequent', label: 'Frequent Outside' },
];

const summaryColumns = [
  { key: 'employeeName', label: 'Employee' },
  { key: 'designation', label: 'Designation' },
  { key: 'trips', label: 'Trips' },
  { key: 'totalOutsideFormatted', label: 'Total Outside' },
  { key: 'totalLateFormatted', label: 'Total Late' },
  { key: 'avgOutsideFormatted', label: 'Avg Outside' },
];

const freqColumns = [
  { key: 'employeeName', label: 'Employee' },
  { key: 'designation', label: 'Designation' },
  { key: 'trips', label: 'Outside Count' },
  { key: 'totalOutsideFormatted', label: 'Total Time' },
];

const monthlyRows = computed(() => monthlyData.value?.summary || []);

async function loadDaily() {
  dailyRows.value = await store.fetchDailySummary(dailyDate.value);
}

async function loadMonthly() {
  monthlyData.value = await store.fetchMonthly(month.value);
}

async function loadLate() {
  await store.fetchLate({ period: latePeriod.value });
}

async function loadFrequent() {
  await store.fetchFrequent({ period: freqPeriod.value });
}

function exportDaily() {
  exportToExcel(dailyRows.value, summaryColumns, `daily-report-${dailyDate.value}`);
}

function exportMonthly() {
  exportToExcel(monthlyRows.value, summaryColumns, `monthly-report-${month.value}`);
}

onMounted(() => {
  loadDaily();
  loadMonthly();
  loadLate();
  loadFrequent();
});
</script>
