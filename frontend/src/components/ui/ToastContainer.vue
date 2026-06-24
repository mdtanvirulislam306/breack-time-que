<template>
  <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toastStore.toasts"
        :key="toast.id"
        class="flex items-center gap-3 rounded-lg px-4 py-3 shadow-lg min-w-[280px]"
        :class="typeClasses[toast.type]"
      >
        <span class="text-sm font-medium">{{ toast.message }}</span>
        <button class="ml-auto opacity-70 hover:opacity-100" @click="toastStore.remove(toast.id)">✕</button>
      </div>
    </TransitionGroup>
  </div>
</template>

<script setup>
import { useToastStore } from '../../stores/toast';

const toastStore = useToastStore();
const typeClasses = {
  success: 'bg-green-600 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-blue-600 text-white',
};
</script>

<style scoped>
.toast-enter-active, .toast-leave-active { transition: all 0.3s ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateX(30px); }
</style>
