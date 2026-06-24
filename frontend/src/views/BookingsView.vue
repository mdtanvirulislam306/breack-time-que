<template>
  <div class="space-y-6">
    <div class="flex justify-end">
      <button class="btn-primary" @click="openCreate">+ Book Outside Time</button>
    </div>

    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Employees</th>
            <th>Reason</th>
            <th>Leave Time</th>
            <th>Expected Return</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="store.loading"><td colspan="6" class="py-8 text-center text-gray-400">Loading...</td></tr>
          <tr v-else-if="!store.bookings.length"><td colspan="6" class="py-8 text-center text-gray-400">No bookings</td></tr>
          <tr v-for="b in store.bookings" :key="b.id">
            <td>
              <div class="font-medium">{{ b.employeeNames }}</div>
              <div class="text-xs text-gray-400">{{ b.memberCount }} person{{ b.memberCount > 1 ? 's' : '' }}</div>
            </td>
            <td>{{ b.reason }}</td>
            <td>{{ formatDateTime(b.leaveTime) }}</td>
            <td>{{ formatTime(b.expectedReturnTime) }}</td>
            <td><StatusBadge :status="b.liveStatus || b.status" /></td>
            <td>
              <div class="flex flex-wrap gap-2">
                <button
                  v-if="b.hasActiveMembers"
                  class="btn-success !px-3 !py-1 text-xs"
                  @click="openReturnAll(b)"
                >Return All</button>
                <button
                  v-if="b.hasActiveMembers && b.memberCount > 1"
                  class="btn-secondary !px-3 !py-1 text-xs"
                  @click="openReturnOne(b)"
                >Return One</button>
                <button
                  v-if="b.hasActiveMembers && b.memberCount === 1"
                  class="btn-success !px-3 !py-1 text-xs"
                  @click="openReturnOne(b)"
                >Mark Returned</button>
                <button class="text-xs text-red-600 hover:underline" @click="confirmDelete(b)">Delete</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <Pagination
        v-if="store.pagination.totalPages > 1"
        :page="page"
        :limit="store.pagination.limit"
        :total="store.pagination.total"
        :total-pages="store.pagination.totalPages"
        @update:page="(p) => { page = p; load(); }"
      />
    </div>

    <BaseModal v-model="showModal" title="Book Outside Time" max-width="max-w-xl">
      <form class="space-y-4" @submit.prevent="create">
        <div>
          <div class="mb-2 flex items-center justify-between">
            <label class="label !mb-0">Employees *</label>
            <button type="button" class="text-xs text-primary-600 hover:underline" @click="toggleSelectAll">
              {{ allSelected ? 'Deselect all' : 'Select all' }}
            </button>
          </div>
          <div class="max-h-48 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-600">
            <label
              v-for="e in activeEmployees"
              :key="e.id"
              class="flex cursor-pointer items-center gap-3 border-b border-gray-100 px-3 py-2.5 last:border-0 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-700/50"
            >
              <input v-model="form.employeeIds" type="checkbox" :value="e.id" class="rounded border-gray-300 text-primary-600" />
              <div>
                <div class="text-sm font-medium text-gray-900 dark:text-white">{{ e.name }}</div>
                <div class="text-xs text-gray-400">{{ e.designation }} · {{ e.ein }}</div>
              </div>
            </label>
          </div>
          <p v-if="form.employeeIds.length" class="mt-1 text-xs text-gray-500">{{ form.employeeIds.length }} selected</p>
        </div>
        <div>
          <label class="label">Reason *</label>
          <input v-model="form.reason" class="input" placeholder="e.g. Client visit, lunch outside" required />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="label">Leave Date *</label>
            <input v-model="form.leaveDate" type="date" class="input" required />
          </div>
          <div>
            <label class="label">Leave Time *</label>
            <input v-model="form.leaveTimeStr" type="time" class="input" required />
          </div>
          <div>
            <label class="label">Expected Return Date *</label>
            <input v-model="form.returnDate" type="date" class="input" required />
          </div>
          <div>
            <label class="label">Expected Return Time *</label>
            <input v-model="form.returnTimeStr" type="time" class="input" required />
          </div>
        </div>
        <div class="flex justify-end gap-3 pt-2">
          <button type="button" class="btn-secondary" @click="showModal = false">Cancel</button>
          <button type="submit" class="btn-primary" :disabled="saving || !form.employeeIds.length">
            {{ saving ? 'Booking...' : `Book ${form.employeeIds.length || ''} Employee${form.employeeIds.length !== 1 ? 's' : ''}` }}
          </button>
        </div>
      </form>
    </BaseModal>

    <BaseModal v-model="showReturn" :title="returnAll ? 'Return All Employees' : 'Mark Employee Returned'">
      <form class="space-y-4" @submit.prevent="doReturn">
        <p class="text-sm text-gray-600 dark:text-gray-400">
          <template v-if="returnAll">
            Returning <strong>{{ returnTarget?.memberCount }}</strong> employees:<br>
            <span class="text-gray-500">{{ returnTarget?.employeeNames }}</span>
          </template>
          <template v-else>
            Employee: <strong>{{ selectedMember?.employeeName }}</strong><br>
            Expected Return: <strong>{{ formatTime(returnTarget?.expectedReturnTime) }}</strong>
          </template>
        </p>
        <div v-if="!returnAll && returnTarget?.memberCount > 1">
          <label class="label">Select Employee</label>
          <select v-model="selectedMemberId" class="input" required>
            <option v-for="m in activeMembers" :key="m.id" :value="m.id">{{ m.employeeName }}</option>
          </select>
        </div>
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
          <button type="submit" class="btn-success" :disabled="saving">Confirm Return</button>
        </div>
      </form>
    </BaseModal>

    <ConfirmModal v-model="showDelete" title="Delete Booking" message="Delete this booking and all members?" @confirm="doDelete" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import dayjs from '../utils/time';
import { useBookingStore } from '../stores/bookings';
import { useEmployeeStore } from '../stores/employees';
import { useToastStore } from '../stores/toast';
import { formatTime, formatDateTime } from '../utils/time';
import BaseModal from '../components/ui/BaseModal.vue';
import ConfirmModal from '../components/ui/ConfirmModal.vue';
import Pagination from '../components/ui/Pagination.vue';
import StatusBadge from '../components/ui/StatusBadge.vue';

const store = useBookingStore();
const empStore = useEmployeeStore();
const toast = useToastStore();
const page = ref(1);
const showModal = ref(false);
const showReturn = ref(false);
const showDelete = ref(false);
const saving = ref(false);
const returnAll = ref(false);
const activeEmployees = ref([]);
const returnTarget = ref(null);
const deleteTarget = ref(null);
const selectedMemberId = ref(null);

const today = dayjs().format('YYYY-MM-DD');
const now = dayjs().format('HH:mm');

const form = ref({
  employeeIds: [],
  reason: '',
  leaveDate: today,
  leaveTimeStr: now,
  returnDate: today,
  returnTimeStr: dayjs().add(30, 'minute').format('HH:mm'),
});

const returnForm = ref({ date: today, time: now });

const allSelected = computed(() =>
  activeEmployees.value.length > 0 && form.value.employeeIds.length === activeEmployees.value.length
);

const activeMembers = computed(() =>
  returnTarget.value?.members?.filter((m) => !['returned', 'late'].includes(m.status)) || []
);

const selectedMember = computed(() =>
  activeMembers.value.find((m) => m.id === selectedMemberId.value)
);

function toggleSelectAll() {
  form.value.employeeIds = allSelected.value ? [] : activeEmployees.value.map((e) => e.id);
}

function openCreate() {
  form.value = {
    employeeIds: [],
    reason: '',
    leaveDate: today,
    leaveTimeStr: now,
    returnDate: today,
    returnTimeStr: dayjs().add(30, 'minute').format('HH:mm'),
  };
  showModal.value = true;
}

async function load() {
  await store.fetchBookings({ page: page.value });
}

async function create() {
  if (!form.value.employeeIds.length) {
    toast.error('Select at least one employee');
    return;
  }
  saving.value = true;
  try {
    const leaveTime = dayjs(`${form.value.leaveDate} ${form.value.leaveTimeStr}`).toISOString();
    const expectedReturnTime = dayjs(`${form.value.returnDate} ${form.value.returnTimeStr}`).toISOString();
    await store.createBooking({
      employeeIds: form.value.employeeIds,
      reason: form.value.reason,
      leaveTime,
      expectedReturnTime,
    });
    toast.success(`${form.value.employeeIds.length} employee(s) booked`);
    showModal.value = false;
    load();
  } catch (e) {
    toast.error(e.response?.data?.error || 'Failed to create booking');
  } finally {
    saving.value = false;
  }
}

function openReturnAll(b) {
  returnAll.value = true;
  returnTarget.value = b;
  returnForm.value = { date: today, time: now };
  showReturn.value = true;
}

function openReturnOne(b) {
  returnAll.value = false;
  returnTarget.value = b;
  const active = b.members.filter((m) => !['returned', 'late'].includes(m.status));
  selectedMemberId.value = active[0]?.id;
  returnForm.value = { date: today, time: now };
  showReturn.value = true;
}

async function doReturn() {
  saving.value = true;
  try {
    const actualReturnTime = dayjs(`${returnForm.value.date} ${returnForm.value.time}`).toISOString();
    if (returnAll.value) {
      await store.markAllReturned(returnTarget.value.id, actualReturnTime);
      toast.success('All employees marked as returned');
    } else {
      await store.markMemberReturned(selectedMemberId.value, actualReturnTime);
      toast.success('Employee marked as returned');
    }
    showReturn.value = false;
    load();
  } catch (e) {
    toast.error(e.response?.data?.error || 'Failed');
  } finally {
    saving.value = false;
  }
}

function confirmDelete(b) {
  deleteTarget.value = b;
  showDelete.value = true;
}

async function doDelete() {
  await store.deleteBooking(deleteTarget.value.id);
  toast.success('Booking deleted');
  showDelete.value = false;
  load();
}

onMounted(async () => {
  activeEmployees.value = await empStore.fetchActive();
  load();
});
</script>
