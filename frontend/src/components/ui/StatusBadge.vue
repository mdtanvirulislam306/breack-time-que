<template>
  <span class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium" :class="STATUS_COLORS[status] || STATUS_COLORS.scheduled">
    {{ STATUS_LABELS[status] || status }}
  </span>
</template>

<script setup>
import { STATUS_COLORS, STATUS_LABELS } from '../../utils/time';

defineProps({ status: { type: String, required: true } });
</script>
