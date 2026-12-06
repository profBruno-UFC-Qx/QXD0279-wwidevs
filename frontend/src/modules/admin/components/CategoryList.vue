<script setup lang="ts">
import type { Category } from '../../../types/category';

defineProps<{
  categories: Category[];
  loading: boolean;
}>();

defineEmits<{
  edit: [category: Category];
  delete: [category: Category];
}>();

function iconFor(category: Category) {
  const name = category.name.toLowerCase();
  if (name.includes('especial')) return '⭐';
  if (name.includes('bebida')) return '🥤';
  if (name.includes('sobremesa')) return '🍰';
  return '🍕';
}
</script>

<template>
  <v-progress-linear v-if="loading" indeterminate color="primary" height="2" />
  <div class="category-list">
    <article v-for="category in categories" :key="category.id" class="category-row">
      <span class="category-icon" aria-hidden="true">{{ iconFor(category) }}</span>
      <strong>{{ category.name }}</strong>
      <div class="d-flex ga-1">
        <v-btn
          variant="text"
          size="small"
          class="action-button edit-button"
          @click="$emit('edit', category)"
        >
          Editar
        </v-btn>
        <v-btn
          variant="text"
          size="small"
          class="action-button delete-button"
          @click="$emit('delete', category)"
        >
          Del
        </v-btn>
      </div>
    </article>
  </div>
</template>

<style scoped>
.category-list {
  min-height: 228px;
}

.category-row {
  height: 53px;
  display: grid;
  grid-template-columns: 32px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 0 16px;
  border-bottom: 1px solid #2d2116;
}

.category-row:last-child {
  border-bottom: 0;
}

.category-icon {
  font-size: 18px;
  text-align: center;
}

.category-row strong {
  color: #f7f3ed;
  font-size: 13px;
}

.action-button {
  min-width: 48px;
  height: 32px;
  font-family: var(--font-mono);
  font-size: 11px;
  text-transform: none;
  letter-spacing: 0;
}

.edit-button {
  color: #b29473;
}

.delete-button {
  color: #ed3b34;
}
</style>
