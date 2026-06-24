import { defineStore } from 'pinia';
import { ref } from 'vue';

export const useToastStore = defineStore('toast', () => {
  const toasts = ref([]);
  let id = 0;

  function show(message, type = 'success', duration = 3000) {
    const toast = { id: ++id, message, type };
    toasts.value.push(toast);
    setTimeout(() => remove(toast.id), duration);
  }

  function remove(toastId) {
    toasts.value = toasts.value.filter((t) => t.id !== toastId);
  }

  function success(msg) { show(msg, 'success'); }
  function error(msg) { show(msg, 'error', 5000); }
  function info(msg) { show(msg, 'info'); }

  return { toasts, show, remove, success, error, info };
});
