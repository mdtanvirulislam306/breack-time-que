import { defineStore } from 'pinia';
import { ref } from 'vue';
import api from '../api';

export const useBookingStore = defineStore('bookings', () => {
  const bookings = ref([]);
  const liveQueue = ref([]);
  const timeline = ref([]);
  const pagination = ref({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const loading = ref(false);

  async function fetchBookings(params = {}) {
    loading.value = true;
    try {
      const { data } = await api.get('/bookings', { params });
      bookings.value = data.data;
      pagination.value = data.pagination;
    } finally {
      loading.value = false;
    }
  }

  async function fetchLiveQueue() {
    const { data } = await api.get('/bookings/live');
    liveQueue.value = data;
    return data;
  }

  async function fetchTimeline() {
    const { data } = await api.get('/bookings/timeline');
    timeline.value = data;
    return data;
  }

  async function createBooking(payload) {
    const { data } = await api.post('/bookings', payload);
    return data;
  }

  async function markMemberReturned(memberId, actualReturnTime) {
    const { data } = await api.post(`/bookings/members/${memberId}/return`, { actualReturnTime });
    return data;
  }

  async function markAllReturned(bookingId, actualReturnTime) {
    const { data } = await api.post(`/bookings/${bookingId}/return-all`, { actualReturnTime });
    return data;
  }

  async function deleteBooking(id) {
    await api.delete(`/bookings/${id}`);
  }

  return {
    bookings, liveQueue, timeline, pagination, loading,
    fetchBookings, fetchLiveQueue, fetchTimeline,
    createBooking, markMemberReturned, markAllReturned, deleteBooking,
  };
});
