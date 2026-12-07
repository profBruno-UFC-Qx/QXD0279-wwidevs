<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    confirmColor?: string;
    loading?: boolean;
    error?: string;
  }>(),
  {
    confirmText: 'Confirmar',
    cancelText: 'Cancelar',
    confirmColor: 'error',
    loading: false,
    error: '',
  },
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [];
}>();

const isOpen = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});
</script>

<template>
  <v-dialog v-model="isOpen" max-width="420" :persistent="loading">
    <v-card rounded="0" class="pa-4" color="#140e08">
      <v-card-title class="px-0">{{ title }}</v-card-title>
      <v-card-text class="px-0">{{ message }}</v-card-text>

      <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-3">
        {{ error }}
      </v-alert>

      <v-card-actions class="px-0">
        <v-spacer />
        <v-btn variant="text" :disabled="loading" @click="isOpen = false">
          {{ cancelText }}
        </v-btn>
        <v-btn
          :color="confirmColor"
          variant="flat"
          :loading="loading"
          @click="emit('confirm')"
        >
          {{ confirmText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
