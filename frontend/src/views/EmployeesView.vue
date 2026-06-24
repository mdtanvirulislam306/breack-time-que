<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex flex-1 gap-3">
        <input v-model="search" class="input max-w-xs" placeholder="Search employees..." @input="debouncedSearch" />
        <select v-model="statusFilter" class="input max-w-[140px]" @change="load">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
      <button class="btn-primary" @click="openCreate">+ Add Employee</button>
    </div>

    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>EIN</th>
            <th>Name</th>
            <th>Designation</th>
            <th>Status</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="store.loading"><td colspan="7" class="py-8 text-center text-gray-400">Loading...</td></tr>
          <tr v-else-if="!store.employees.length"><td colspan="7" class="py-8 text-center text-gray-400">No employees found</td></tr>
          <tr v-for="emp in store.employees" :key="emp.id">
            <td class="text-gray-400">#{{ emp.id }}</td>
            <td class="font-mono text-sm">{{ emp.ein }}</td>
            <td>
              <router-link :to="`/employees/${emp.id}`" class="font-medium text-primary-600 hover:underline">{{ emp.name }}</router-link>
            </td>
            <td>{{ emp.designation }}</td>
            <td>
              <span class="inline-flex rounded-full px-2 py-0.5 text-xs font-medium" :class="emp.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'">
                {{ emp.status }}
              </span>
            </td>
            <td>{{ formatDate(emp.createdAt) }}</td>
            <td>
              <div class="flex gap-2">
                <button class="text-sm text-primary-600 hover:underline" @click="openEdit(emp)">Edit</button>
                <button class="text-sm text-red-600 hover:underline" @click="confirmDelete(emp)">Delete</button>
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

    <BaseModal v-model="showModal" :title="editing ? 'Edit Employee' : 'Add Employee'">
      <form class="space-y-4" @submit.prevent="save">
        <div>
          <label class="label">EIN</label>
          <input v-model="form.ein" class="input" placeholder="Auto-generated if empty" />
        </div>
        <div>
          <label class="label">Name *</label>
          <input v-model="form.name" class="input" required />
        </div>
        <div>
          <label class="label">Designation *</label>
          <input v-model="form.designation" class="input" required />
        </div>
        <div>
          <label class="label">Status</label>
          <select v-model="form.status" class="input">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        <div class="flex justify-end gap-3 pt-2">
          <button type="button" class="btn-secondary" @click="showModal = false">Cancel</button>
          <button type="submit" class="btn-primary" :disabled="saving">{{ saving ? 'Saving...' : 'Save' }}</button>
        </div>
      </form>
    </BaseModal>

    <ConfirmModal
      v-model="showDelete"
      title="Delete Employee"
      :message="`Are you sure you want to delete ${deleteTarget?.name}? This will also delete all their bookings.`"
      @confirm="doDelete"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useEmployeeStore } from '../stores/employees';
import { useToastStore } from '../stores/toast';
import { formatDate } from '../utils/time';
import BaseModal from '../components/ui/BaseModal.vue';
import ConfirmModal from '../components/ui/ConfirmModal.vue';
import Pagination from '../components/ui/Pagination.vue';

const store = useEmployeeStore();
const toast = useToastStore();
const search = ref('');
const statusFilter = ref('');
const page = ref(1);
const showModal = ref(false);
const showDelete = ref(false);
const editing = ref(null);
const deleteTarget = ref(null);
const saving = ref(false);
const form = ref({ ein: '', name: '', designation: '', status: 'active' });

let searchTimeout;

function debouncedSearch() {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => { page.value = 1; load(); }, 300);
}

async function load() {
  await store.fetchEmployees({ search: search.value, status: statusFilter.value, page: page.value });
}

function openCreate() {
  editing.value = null;
  form.value = { ein: '', name: '', designation: '', status: 'active' };
  showModal.value = true;
}

function openEdit(emp) {
  editing.value = emp;
  form.value = { ein: emp.ein, name: emp.name, designation: emp.designation, status: emp.status };
  showModal.value = true;
}

function confirmDelete(emp) {
  deleteTarget.value = emp;
  showDelete.value = true;
}

async function save() {
  saving.value = true;
  try {
    if (editing.value) {
      await store.updateEmployee(editing.value.id, form.value);
      toast.success('Employee updated');
    } else {
      await store.createEmployee(form.value);
      toast.success('Employee created');
    }
    showModal.value = false;
    load();
  } catch (e) {
    toast.error(e.response?.data?.error || 'Failed to save');
  } finally {
    saving.value = false;
  }
}

async function doDelete() {
  try {
    await store.deleteEmployee(deleteTarget.value.id);
    toast.success('Employee deleted');
    showDelete.value = false;
    load();
  } catch (e) {
    toast.error(e.response?.data?.error || 'Failed to delete');
  }
}

onMounted(load);
</script>
