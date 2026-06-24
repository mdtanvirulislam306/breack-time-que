<template>
  <div class="space-y-6">
    <div class="card">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label class="label">Period</label>
          <select v-model="filters.period" class="input" @change="onPeriodChange">
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
        <div v-if="filters.period === 'custom'">
          <label class="label">From</label>
          <input v-model="filters.startDate" type="date" class="input" @change="load" />
        </div>
        <div v-if="filters.period === 'custom'">
          <label class="label">To</label>
          <input v-model="filters.endDate" type="date" class="input" @change="load" />
        </div>
        <div>
          <label class="label">Employee</label>
          <select v-model="filters.employeeId" class="input" @change="load">
            <option value="">All Employees</option>
            <option v-for="e in employees" :key="e.id" :value="e.id">{{ e.name }}</option>
          </select>
        </div>
        <div class="flex items-end gap-2">
          <button class="btn-secondary" @click="exportExcel">Excel</button>
          <button class="btn-secondary" @click="exportPdf">PDF</button>
          <button class="btn-secondary" @click="doPrint">Print</button>
        </div>
      </div>
    </div>

    <div id="history-table" class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Employee</th>
            <th>Reason</th>
            <th>Leave Time</th>
            <th>Expected Return</th>
            <th>Actual Return</th>
            <th>Outside</th>
            <th>Late</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="store.loading"><td colspan="8" class="py-8 text-center text-gray-400">Loading...</td></tr>
          <tr v-else-if="!store.history.length"><td colspan="8" class="py-8 text-center text-gray-400">No records</td></tr>
          <tr v-for="r in store.history" :key="r.id">
            <td class="font-medium">{{ r.employee?.name }}</td>
            <td>{{ r.reason }}</td>
            <td>{{ formatDateTime(r.leaveTime) }}</td>
            <td>{{ formatTime(r.expectedReturnTime) }}</td>
            <td>{{ formatDateTime(r.actualReturnTime) }}</td>
            <td>{{ formatDuration(r.outsideDurationMinutes) }}</td>
            <td>{{ formatDuration(r.lateDurationMinutes) }}</td>
            <td><StatusBadge :status="r.status" /></td>
          </tr>
        </tbody>
      </table>
      <Pagination
        v-if="store.historyPagination.totalPages > 1"
        :page="page"
        :limit="store.historyPagination.limit"
        :total="store.historyPagination.total"
        :total-pages="store.historyPagination.totalPages"
        @update:page="(p) => { page = p; load(); }"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import dayjs from '../utils/time';
import { useReportStore } from '../stores/reports';
import { useEmployeeStore } from '../stores/employees';
import { formatDateTime, formatTime, formatDuration } from '../utils/time';
import { exportToExcel, exportToPDF, printTable } from '../utils/export';
import StatusBadge from '../components/ui/StatusBadge.vue';
import Pagination from '../components/ui/Pagination.vue';

const store = useReportStore();
const empStore = useEmployeeStore();
const employees = ref([]);
const page = ref(1);
const filters = ref({
  period: 'today',
  startDate: dayjs().format('YYYY-MM-DD'),
  endDate: dayjs().format('YYYY-MM-DD'),
  employeeId: '',
});

const columns = [
  { key: 'employee', label: 'Employee' },
  { key: 'reason', label: 'Reason' },
  { key: 'leaveTime', label: 'Leave Time' },
  { key: 'expectedReturn', label: 'Expected Return' },
  { key: 'actualReturn', label: 'Actual Return' },
  { key: 'outside', label: 'Outside' },
  { key: 'late', label: 'Late' },
  { key: 'status', label: 'Status' },
];

function onPeriodChange() {
  page.value = 1;
  load();
}

async function load() {
  await store.fetchHistory({
    period: filters.value.period,
    startDate: filters.value.startDate,
    endDate: filters.value.endDate,
    employeeId: filters.value.employeeId,
    page: page.value,
  });
}

function mapExportData() {
  return store.history.map((r) => ({
    employee: r.employee?.name,
    reason: r.reason,
    leaveTime: formatDateTime(r.leaveTime),
    expectedReturn: formatTime(r.expectedReturnTime),
    actualReturn: formatDateTime(r.actualReturnTime),
    outside: formatDuration(r.outsideDurationMinutes),
    late: formatDuration(r.lateDurationMinutes),
    status: r.status,
  }));
}

function exportExcel() { exportToExcel(mapExportData(), columns, 'history'); }
function exportPdf() { exportToPDF(mapExportData(), columns, 'Employee History', 'history'); }
function doPrint() { printTable('history-table'); }

onMounted(async () => {
  employees.value = await empStore.fetchActive();
  load();
});
</script>
