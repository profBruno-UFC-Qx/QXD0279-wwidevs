<script setup lang="ts">
import { reactive, watch } from 'vue';
import { z } from 'zod';
import type { Category } from '../../../types/category';

const props = defineProps<{ category: Category | null }>();
const emit = defineEmits<{
  save: [payload: Omit<Category, 'id'>];
  cancel: [];
}>();

const categorySchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome da categoria'),
});
const form = reactive({ name: '' });
const formError = reactive({ message: '' });

watch(
  () => props.category,
  (category) => {
    form.name = category?.name ?? '';
    formError.message = '';
  },
  { immediate: true },
);

function submit() {
  const result = categorySchema.safeParse(form);
  if (!result.success) {
    formError.message = result.error.issues[0]?.message ?? 'Dados inválidos';
    return;
  }
  formError.message = '';
  emit('save', result.data);
}
</script>

<template>
  <v-card-title class="form-title px-4 pt-4">
    {{ props.category ? 'Editar categoria' : 'Nova categoria' }}
  </v-card-title>
  <v-card-text class="px-4 pb-4">
    <v-form @submit.prevent="submit">
      <v-text-field
        v-model="form.name"
        label="Nome"
        placeholder="Ex: Pizzas Clássicas"
        variant="outlined"
        density="comfortable"
        hide-details="auto"
        :error-messages="formError.message"
        class="admin-field mb-4"
      />
      <div class="d-flex ga-2">
        <v-btn type="submit" color="primary" class="admin-submit">Salvar</v-btn>
        <v-btn type="button" variant="tonal" color="#9f927f" class="admin-submit" @click="emit('cancel')">
          Cancelar
        </v-btn>
      </div>
    </v-form>
  </v-card-text>
</template>

<style scoped>
.form-title {
  font-family: var(--font-display);
  font-size: 17px;
  color: #f8f2e8;
}

.admin-field :deep(.v-field) {
  background: #21170f;
  border-radius: 3px;
}

.admin-field :deep(.v-field__outline),
.admin-field :deep(.v-field__overlay) {
  --v-field-border-opacity: 0.8;
  color: #3a2a1b;
}

.admin-submit {
  height: 35px;
  min-width: 74px;
  border-radius: 2px;
  text-transform: none;
  letter-spacing: 0;
}
</style>