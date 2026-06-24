import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '../api';

export const useEmployeeStore = defineStore('employees', () => {
  const employees = ref([]);
  const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const loading = ref(false);
  const activeEmployees = ref([]);

  async function fetchEmployees(params = {}) {
    loading.value = true;
    try {
      const { data } = await api.get('/employees', { params });
      employees.value = data.data;
      pagination.value = data.pagination;
    } finally {
      loading.value = false;
    }
  }

  async function fetchActive() {
    const { data } = await api.get('/employees/active');
    activeEmployees.value = data;
    return data;
  }

  async function getEmployee(id) {
    const { data } = await api.get(`/employees/${id}`);
    return data;
  }

  async function createEmployee(payload) {
    const { data } = await api.post('/employees', payload);
    return data;
  }

  async function updateEmployee(id, payload) {
    const { data } = await api.put(`/employees/${id}`, payload);
    return data;
  }

  async function deleteEmployee(id) {
    await api.delete(`/employees/${id}`);
  }

  return {
    employees, pagination, loading, activeEmployees,
    fetchEmployees, fetchActive, getEmployee,
    createEmployee, updateEmployee, deleteEmployee,
  };
});
