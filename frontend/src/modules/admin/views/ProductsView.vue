<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { productService, type ProductPayload } from '../../../services/product.service';
import { categoryService } from '../../../services/category.service';
import type { Category } from '../../../types/category';
import type { Product } from '../../../types/product';
import ConfirmActionDialog from '../../../components/ConfirmActionDialog.vue';
import { getErrorMessage } from '../../../utils/error-message';
import AdminPageShell from '../components/AdminPageShell.vue';
import ProductList from '../components/ProductList.vue';
import ProductFormDialog from '../components/ProductFormDialog.vue';

const products = ref<Product[]>([]);
const categories = ref<Category[]>([]);
const editingProduct = ref<Product | null>(null);
const productToDelete = ref<Product | null>(null);
const deleteDialog = ref(false);
const deletingProduct = ref(false);
const deleteError = ref('');
const loading = ref(false);
const currentPage = ref(1);
const pageSize = 5;
const pageCount = ref(1);
const totalProducts = ref(0);

const countLabel = computed(() =>
  totalProducts.value === 1 ? 'Produto (1)' : `Produtos (${totalProducts.value})`
);
const deleteProductMessage = computed(() =>
  productToDelete.value
    ? `Deseja excluir "${productToDelete.value.name}"? Esta ação não pode ser desfeita.`
    : '',
);

function applyProductPage(result: Awaited<ReturnType<typeof productService.getPaginated>>) {
  products.value = result.data;
  currentPage.value = result.page;
  pageCount.value = Math.max(result.totalPages, 1);
  totalProducts.value = result.total;
}

async function loadProductPage(page: number) {
  loading.value = true;
  try {
    const result = await productService.getPaginated(page, pageSize);
    applyProductPage(result);
  } finally {
    loading.value = false;
  }
}

async function loadData() {
  loading.value = true;
  try {
    const [productsResponse, categoriesResponse] = await Promise.all([
      productService.getPaginated(currentPage.value, pageSize),
      categoryService.getAll(),
    ]);
    applyProductPage(productsResponse);
    categories.value = categoriesResponse;
  } finally {
    loading.value = false;
  }
}

async function saveProduct(payload: ProductPayload) {
  if (editingProduct.value) {
    await productService.update(editingProduct.value.id, payload);
  } else {
    await productService.create(payload);
    currentPage.value = 1;
  }
  editingProduct.value = null;
  await loadData();
}

function requestDeleteProduct(product: Product) {
  if (!deletingProduct.value) {
    productToDelete.value = product;
    deleteError.value = '';
    deleteDialog.value = true;
  }
}

async function confirmDeleteProduct() {
  const product = productToDelete.value;
  if (product && !deletingProduct.value) {
    deletingProduct.value = true;
    deleteError.value = '';
    let deleted = false;
    try {
      await productService.remove(product.id);
      deleted = true;
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      deleteError.value = getErrorMessage(error, 'Não foi possível excluir o produto.');
    } finally {
      deletingProduct.value = false;
    }

    if (deleted) {
      if (editingProduct.value?.id === product.id) editingProduct.value = null;
      productToDelete.value = null;
      deleteDialog.value = false;
      await loadData();
    }
  }
}

onMounted(loadData);
</script>

<template>
  <AdminPageShell title="Administração" :count-label="countLabel">
    <template #tabs>
      <RouterLink :to="{ name: 'admin-produtos' }" class="admin-tab active">Produtos</RouterLink>
      <RouterLink :to="{ name: 'admin-categorias' }" class="admin-tab">Categorias</RouterLink>
      <RouterLink :to="{ name: 'historico-pedidos' }" class="admin-tab">Pedidos</RouterLink>
      <RouterLink :to="{ name: 'admin-usuarios' }" class="admin-tab">Usuários</RouterLink>
    </template>

    <template #list>
      <ProductList
        :products="products"
        :loading="loading"
        @edit="editingProduct = $event"
        @delete="requestDeleteProduct"
      />
      <v-pagination
        v-if="pageCount > 1"
        :model-value="currentPage"
        @update:model-value="loadProductPage"
        :length="pageCount"
        :total-visible="5"
        :disabled="loading"
        density="comfortable"
        color="primary"
        class="product-pagination"
        aria-label="Paginação de produtos"
      />
    </template>

    <template #form>
      <ProductFormDialog
        :product="editingProduct"
        :categories="categories"
        @save="saveProduct"
        @cancel="editingProduct = null"
      />
    </template>
  </AdminPageShell>
  <ConfirmActionDialog
    v-model="deleteDialog"
    title="Excluir produto?"
    :message="deleteProductMessage"
    confirm-text="Excluir"
    :loading="deletingProduct"
    :error="deleteError"
    @confirm="confirmDeleteProduct"
  />
</template>
