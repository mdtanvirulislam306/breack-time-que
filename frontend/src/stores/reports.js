import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '../api';

export const useReportStore = defineStore('reports', () => {
  const dashboardStats = ref(null);
  const dailySummary = ref([]);
  const history = ref([]);
  const historyPagination = ref({ page: 1, limit: 20, total: 0, totalPages: 0 });
  const monthlyReport = ref(null);
  const lateReport = ref([]);
  const frequentReport = ref([]);
  const loading = ref(false);

  async function fetchDashboard() {
    const { data } = await api.get('/reports/dashboard');
    dashboardStats.value = data;
    return data;
  }

  async function fetchDailySummary(date) {
    const { data } = await api.get('/reports/daily-summary', { params: { date } });
    dailySummary.value = data;
    return data;
  }

  async function fetchHistory(params = {}) {
    loading.value = true;
    try {
      const { data } = await api.get('/reports/history', { params });
      history.value = data.data;
      historyPagination.value = data.pagination;
    } finally {
      loading.value = false;
    }
  }

  async function fetchMonthly(month) {
    const { data } = await api.get('/reports/monthly', { params: { month } });
    monthlyReport.value = data;
    return data;
  }

  async function fetchLate(params = {}) {
    const { data } = await api.get('/reports/late', { params });
    lateReport.value = data;
    return data;
  }

  async function fetchFrequent(params = {}) {
    const { data } = await api.get('/reports/frequent-outside', { params });
    frequentReport.value = data;
    return data;
  }

  return {
    dashboardStats, dailySummary, history, historyPagination,
    monthlyReport, lateReport, frequentReport, loading,
    fetchDashboard, fetchDailySummary, fetchHistory,
    fetchMonthly, fetchLate, fetchFrequent,
  };
});
