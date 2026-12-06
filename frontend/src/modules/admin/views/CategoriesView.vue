<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { categoryService } from '../../../services/category.service';
import type { Category } from '../../../types/category';
import AdminPageShell from '../components/AdminPageShell.vue';
import CategoryList from '../components/CategoryList.vue';
import CategoryFormDialog from '../components/CategoryFormDialog.vue';

const categories = ref<Category[]>([]);
const editingCategory = ref<Category | null>(null);
const loading = ref(false);

const countLabel = computed(() =>
  categories.value.length === 1 ? 'Categoria (1)' : `Categorias (${categories.value.length})`
);

async function loadCategories() {
  loading.value = true;
  try {
    categories.value = await categoryService.getAll();
  } finally {
    loading.value = false;
  }
}

async function saveCategory(payload: Omit<Category, 'id'>) {
  if (editingCategory.value) {
    await categoryService.update(editingCategory.value.id, payload);
  } else {
    await categoryService.create(payload);
  }
  editingCategory.value = null;
  await loadCategories();
}

async function deleteCategory(category: Category) {
  if (window.confirm(`Excluir "${category.name}"?`)) {
    await categoryService.remove(category.id);
    if (editingCategory.value?.id === category.id) editingCategory.value = null;
    await loadCategories();
  }
}

onMounted(loadCategories);
</script>

<template>
  <AdminPageShell title="Administração" :count-label="countLabel">
    <template #tabs>
      <RouterLink :to="{ name: 'admin-produtos' }" class="admin-tab">Produtos</RouterLink>
      <RouterLink :to="{ name: 'admin-categorias' }" class="admin-tab active">Categorias</RouterLink>
      <RouterLink :to="{ name: 'historico-pedidos' }" class="admin-tab">Pedidos</RouterLink>
      <RouterLink :to="{ name: 'admin-usuarios' }" class="admin-tab">Usuários</RouterLink>
    </template>

    <template #list>
      <CategoryList
        :categories="categories"
        :loading="loading"
        @edit="editingCategory = $event"
        @delete="deleteCategory"
      />
    </template>

    <template #form>
      <CategoryFormDialog
        :category="editingCategory"
        @save="saveCategory"
        @cancel="editingCategory = null"
      />
    </template>
  </AdminPageShell>
</template>
