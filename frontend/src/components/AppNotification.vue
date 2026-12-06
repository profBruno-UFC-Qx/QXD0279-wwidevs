<script setup lang="ts">
import { computed } from 'vue';
import type { NotificationType } from '../composables/useAppNotification';

const props = withDefaults(defineProps<{
  modelValue: boolean;
  message: string;
  type?: NotificationType;
}>(), {
  type: 'success',
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
}>();

const isOpen = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});
</script>

<template>
  <v-snackbar v-model="isOpen" :color="type" location="top end" :timeout="4500">
    {{ message }}
    <template #actions>
      <v-btn
        icon="mdi-close"
        variant="text"
        aria-label="Fechar notificação"
        @click="isOpen = false"
      />
    </template>
  </v-snackbar>
</template>
