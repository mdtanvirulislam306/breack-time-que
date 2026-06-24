<template>
  <div class="space-y-4">
    <p class="text-sm text-gray-500">Chronological view of today's outside activities</p>

    <div class="relative">
      <div class="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />
      <div v-if="!timeline.length" class="py-12 text-center text-gray-400">No activities today</div>
      <div v-for="item in timeline" :key="item.id" class="relative mb-6 pl-14">
        <div
          class="absolute left-4 top-1 h-5 w-5 rounded-full border-4 border-white dark:border-gray-900"
          :class="dotColor(item)"
        />
        <div class="card !p-4">
          <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h4 class="font-semibold text-gray-900 dark:text-white">{{ item.employeeNames }}</h4>
              <p class="text-sm text-gray-500">
                {{ item.reason }}
                <span v-if="item.memberCount > 1" class="text-primary-600"> · {{ item.memberCount }} people</span>
              </p>
            </div>
            <StatusBadge :status="item.liveStatus || item.status" />
          </div>
          <div class="mt-3 grid gap-2 text-sm sm:grid-cols-4">
            <div><span class="text-gray-400">Leave:</span> {{ formatTime(item.leaveTime) }}</div>
            <div><span class="text-gray-400">Expected:</span> {{ formatTime(item.expectedReturnTime) }}</div>
            <div>
              <span class="text-gray-400">Returned:</span>
              {{ allReturned(item) ? formatTime(item.members[0]?.actualReturnTime) : '—' }}
            </div>
            <div><span class="text-gray-400">Members:</span> {{ returnedCount(item) }}/{{ item.memberCount }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted } from 'vue';
import { useBookingStore } from '../stores/bookings';
import StatusBadge from '../components/ui/StatusBadge.vue';
import { formatTime } from '../utils/time';

const store = useBookingStore();
const timeline = computed(() => store.timeline);
let interval;

const dotColors = {
  returned: 'bg-green-500',
  late: 'bg-red-500',
  outside: 'bg-blue-500',
  near_return: 'bg-orange-500',
  overdue: 'bg-red-500',
  scheduled: 'bg-gray-400',
};

function dotColor(item) {
  return dotColors[item.liveStatus || item.status] || 'bg-gray-400';
}

function allReturned(item) {
  return item.members.every((m) => ['returned', 'late'].includes(m.status));
}

function returnedCount(item) {
  return item.members.filter((m) => ['returned', 'late'].includes(m.status)).length;
}

onMounted(() => {
  store.fetchTimeline();
  interval = setInterval(() => store.fetchTimeline(), 5000);
});

onUnmounted(() => clearInterval(interval));
</script>
