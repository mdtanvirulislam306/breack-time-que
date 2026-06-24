<template>
  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>Employee</th>
          <th>Designation</th>
          <th>Leave Time</th>
          <th>Expected Return</th>
          <th>Duration</th>
          <th>Status</th>
          <th v-if="!compact">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!items.length">
          <td :colspan="compact ? 6 : 7" class="py-8 text-center text-gray-400">No employees outside</td>
        </tr>
        <tr v-for="item in items" :key="item.id">
          <td>
            <div class="font-medium text-gray-900 dark:text-white">{{ item.employee?.name || item.employeeName }}</div>
            <div v-if="item.groupSize > 1" class="text-xs text-primary-600">Group of {{ item.groupSize }}</div>
          </td>
          <td>{{ item.employee?.designation || item.employeeDesignation }}</td>
          <td>{{ formatTime(item.leaveTime) }}</td>
          <td>{{ formatTime(item.expectedReturnTime) }}</td>
          <td class="font-mono font-medium">{{ liveDuration(item) }}</td>
          <td><StatusBadge :status="item.liveStatus || item.status" /></td>
          <td v-if="!compact">
            <button
              v-if="item.status !== 'returned' && item.status !== 'late'"
              class="btn-success !px-3 !py-1 text-xs"
              @click="$emit('return', item)"
            >Mark Returned</button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import StatusBadge from '../ui/StatusBadge.vue';
import { formatTime, formatDurationLive, getLiveOutsideSeconds } from '../../utils/time';

defineProps({
  items: { type: Array, default: () => [] },
  compact: { type: Boolean, default: false },
});
defineEmits(['return']);

const tick = { value: 0 };
let interval;

onMounted(() => { interval = setInterval(() => { tick.value++; }, 1000); });
onUnmounted(() => clearInterval(interval));

function liveDuration(item) {
  void tick.value;
  if (item.status === 'returned' || item.status === 'late') {
    return formatDurationLive((item.outsideDurationMinutes || 0) * 60);
  }
  if (item.status === 'scheduled') return '—';
  return formatDurationLive(getLiveOutsideSeconds(item.leaveTime));
}
</script>
