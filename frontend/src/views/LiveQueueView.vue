<template>
  <div class="space-y-4">
    <div class="flex items-center justify-between">
      <p class="text-sm text-gray-500 dark:text-gray-400">Updates every second</p>
      <span class="inline-flex items-center gap-2 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 dark:bg-green-900/30 dark:text-green-400">
        <span class="h-2 w-2 animate-pulse rounded-full bg-green-500" /> Live
      </span>
    </div>

    <LiveQueueTable :items="store.liveQueue" @return="openReturn" />

    <BaseModal v-model="showReturn" title="Mark Returned">
      <form class="space-y-4" @submit.prevent="doReturn">
        <p class="text-sm text-gray-600 dark:text-gray-400">
          <strong>{{ returnTarget?.employee?.name || returnTarget?.employeeName }}</strong> —
          Expected: {{ formatTime(returnTarget?.expectedReturnTime) }}
          <span v-if="returnTarget?.groupSize > 1" class="block text-xs text-primary-600">Part of group of {{ returnTarget.groupSize }}</span>
        </p>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="label">Return Date</label>
            <input v-model="returnForm.date" type="date" class="input" required />
          </div>
          <div>
            <label class="label">Actual Return Time</label>
            <input v-model="returnForm.time" type="time" class="input" required />
          </div>
        </div>
        <div class="flex justify-end gap-3">
          <button type="button" class="btn-secondary" @click="showReturn = false">Cancel</button>
          <button type="submit" class="btn-success">Confirm Return</button>
        </div>
      </form>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import dayjs from '../utils/time';
import { useBookingStore } from '../stores/bookings';
import { useToastStore } from '../stores/toast';
import { formatTime } from '../utils/time';
import LiveQueueTable from '../components/bookings/LiveQueueTable.vue';
import BaseModal from '../components/ui/BaseModal.vue';

const store = useBookingStore();
const toast = useToastStore();
const showReturn = ref(false);
const returnTarget = ref(null);
const today = dayjs().format('YYYY-MM-DD');
const returnForm = ref({ date: today, time: dayjs().format('HH:mm') });
let interval;

function openReturn(item) {
  returnTarget.value = item;
  returnForm.value = { date: today, time: dayjs().format('HH:mm') };
  showReturn.value = true;
}

async function doReturn() {
  const actualReturnTime = dayjs(`${returnForm.value.date} ${returnForm.value.time}`).toISOString();
  await store.markMemberReturned(returnTarget.value.id, actualReturnTime);
  toast.success('Employee returned');
  showReturn.value = false;
  store.fetchLiveQueue();
}

onMounted(() => {
  store.fetchLiveQueue();
  interval = setInterval(() => store.fetchLiveQueue(), 1000);
});

onUnmounted(() => clearInterval(interval));
</script>
