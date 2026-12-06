<script setup lang="ts">
  import type { Category } from '../../../types/category';
  import { getCategoryIcon } from '../../../utils/category-icons';

  defineProps<{
    categories: Category[];
    loading: boolean;
  }>();

  defineEmits<{
    edit: [category: Category];
    delete: [category: Category];
  }>();

</script>

<template>
  <v-progress-linear v-if="loading" indeterminate color="primary" height="2" />
  <div class="category-list">
    <article v-for="category in categories" :key="category.id" class="category-row">
      <component :is="getCategoryIcon(category.icon)" class="category-icon" aria-hidden="true" />
      <strong>{{ category.name }}</strong>
      <div class="d-flex ga-1">
        <v-tooltip text="Editar" location="bottom center" content-class="text-grey-lighten-2">
          <template #activator="{ props }">
            <v-btn v-bind="props" variant="text" size="small" class="action-button edit-button"
              @click="$emit('edit', category)">
              <v-icon icon="mdi-pencil" size="small" />
            </v-btn>
          </template>
        </v-tooltip>
        <v-tooltip text="Excluir" location="bottom center" content-class="text-grey-lighten-1">
          <template #activator="{ props }">
            <v-btn v-bind="props" variant="text" size="small" class="action-button delete-button"
              @click="$emit('delete', category)">
              <v-icon icon="mdi-delete" size="small" />
            </v-btn>
          </template>
        </v-tooltip>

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
    width: 18px;
    height: 18px;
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
    color: #ee9435;
  }

  .delete-button {
    color: #ed3b34;
  }
</style>
