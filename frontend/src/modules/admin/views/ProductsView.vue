<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { productService, type ProductPayload } from '../../../services/product.service';
import { categoryService } from '../../../services/category.service';
import type { Category } from '../../../types/category';
import type { Product } from '../../../types/product';
import AdminPageShell from '../components/AdminPageShell.vue';
import ProductList from '../components/ProductList.vue';
import ProductFormDialog from '../components/ProductFormDialog.vue';

const products = ref<Product[]>([]);
const categories = ref<Category[]>([]);
const editingProduct = ref<Product | null>(null);
const loading = ref(false);

const countLabel = computed(() =>
  products.value.length === 1 ? 'Produto (1)' : `Produtos (${products.value.length})`
);

async function loadData() {
  loading.value = true;
  try {
    const [productsResponse, categoriesResponse] = await Promise.all([
      productService.getAll(),
      categoryService.getAll(),
    ]);
    products.value = productsResponse;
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
  }
  editingProduct.value = null;
  await loadData();
}

async function deleteProduct(product: Product) {
  if (!window.confirm(`Excluir "${product.name}"?`)) return;
  await productService.remove(product.id);
  if (editingProduct.value?.id === product.id) editingProduct.value = null;
  await loadData();
}

onMounted(loadData);
</script>

<template>
  <AdminPageShell title="Administração" :count-label="countLabel">
    <template #tabs>
      <RouterLink :to="{ name: 'admin-produtos' }" class="admin-tab active">Produtos</RouterLink>
      <RouterLink :to="{ name: 'admin-categorias' }" class="admin-tab">Categorias</RouterLink>
      <RouterLink :to="{ name: 'historico-pedidos' }" class="admin-tab">Pedidos</RouterLink>
    </template>

    <template #list>
      <ProductList
        :products="products"
        :loading="loading"
        @edit="editingProduct = $event"
        @delete="deleteProduct"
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
</template>
