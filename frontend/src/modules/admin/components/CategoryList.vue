<script setup lang="ts">
  import type { Category } from '../../../types/category';
  import { getCategoryIcon } from '../../../utils/category-icons';
  import AdminItemActions from './AdminItemActions.vue';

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
      <AdminItemActions
        :item-name="category.name"
        edit-color="#ee9435"
        @edit="$emit('edit', category)"
        @delete="$emit('delete', category)"
      />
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

</style>
