<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { categoryService } from '../../../services/category.service';
import type { Category } from '../../../types/category';
import ConfirmActionDialog from '../../../components/ConfirmActionDialog.vue';
import { getErrorMessage } from '../../../utils/error-message';
import AdminPageShell from '../components/AdminPageShell.vue';
import CategoryList from '../components/CategoryList.vue';
import CategoryFormDialog from '../components/CategoryFormDialog.vue';

const categories = ref<Category[]>([]);
const editingCategory = ref<Category | null>(null);
const categoryToDelete = ref<Category | null>(null);
const deleteDialog = ref(false);
const deletingCategory = ref(false);
const deleteError = ref('');
const loading = ref(false);

const countLabel = computed(() =>
  categories.value.length === 1 ? 'Categoria (1)' : `Categorias (${categories.value.length})`
);
const deleteCategoryMessage = computed(() =>
  categoryToDelete.value
    ? `Deseja excluir "${categoryToDelete.value.name}"? Esta ação não pode ser desfeita.`
    : '',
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

function requestDeleteCategory(category: Category) {
  if (!deletingCategory.value) {
    categoryToDelete.value = category;
    deleteError.value = '';
    deleteDialog.value = true;
  }
}

async function confirmDeleteCategory() {
  const category = categoryToDelete.value;
  if (category && !deletingCategory.value) {
    deletingCategory.value = true;
    deleteError.value = '';
    let deleted = false;
    try {
      await categoryService.remove(category.id);
      deleted = true;
    } catch (error) {
      console.error('Erro ao excluir categoria:', error);
      deleteError.value = getErrorMessage(error, 'Não foi possível excluir a categoria.');
    } finally {
      deletingCategory.value = false;
    }

    if (deleted) {
      if (editingCategory.value?.id === category.id) editingCategory.value = null;
      categoryToDelete.value = null;
      deleteDialog.value = false;
      await loadCategories();
    }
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
        @delete="requestDeleteCategory"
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
  <ConfirmActionDialog
    v-model="deleteDialog"
    title="Excluir categoria?"
    :message="deleteCategoryMessage"
    confirm-text="Excluir"
    :loading="deletingCategory"
    :error="deleteError"
    @confirm="confirmDeleteCategory"
  />
</template>
