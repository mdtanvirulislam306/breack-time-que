<template>
  <div class="flex items-center justify-between gap-4 border-t border-gray-200 px-4 py-3 dark:border-gray-700 sm:px-6">
    <p class="text-sm text-gray-500 dark:text-gray-400">
      Showing {{ start }}–{{ end }} of {{ total }}
    </p>
    <div class="flex gap-1">
      <button class="btn-secondary !px-3 !py-1.5" :disabled="page <= 1" @click="$emit('update:page', page - 1)">Prev</button>
      <template v-for="p in visiblePages" :key="p">
        <button
          v-if="p !== '...'"
          class="btn !px-3 !py-1.5"
          :class="p === page ? 'btn-primary' : 'btn-secondary'"
          @click="$emit('update:page', p)"
        >{{ p }}</button>
        <span v-else class="px-2 py-1.5 text-gray-400">...</span>
      </template>
      <button class="btn-secondary !px-3 !py-1.5" :disabled="page >= totalPages" @click="$emit('update:page', page + 1)">Next</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  page: { type: Number, required: true },
  limit: { type: Number, required: true },
  total: { type: Number, required: true },
  totalPages: { type: Number, required: true },
});

defineEmits(['update:page']);

const start = computed(() => (props.page - 1) * props.limit + 1);
const end = computed(() => Math.min(props.page * props.limit, props.total));

const visiblePages = computed(() => {
  const pages = [];
  const { page, totalPages } = props;
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }
  return pages;
});
</script>
