<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import HeroImage from '../assets/hero_img.jpg';
import { productService } from '../../../services/product.service';
import type { Product } from '../../../types/product';
import ProductCard from '../../../components/ProductCard.vue';
import { categoryService } from '../../../services/category.service';
import type { Category } from '../../../types/category';
import { getCategoryIcon } from '../../../utils/category-icons';
import AppNotification from '../../../components/AppNotification.vue';
import { useAppNotification } from '../../../composables/useAppNotification';

const products = ref<Product[]>([]);
const categories = ref<Category[]>([]);
const loading = ref(true);
const loadError = ref('');
const categoryLoadError = ref('');
const currentPage = ref(1);
const totalPages = ref(1);
const totalProducts = ref(0);
const selectedCategoryId = ref<number | null>(null);
const searchQuery = ref<string | null>('');
const normalizedSearch = computed(() => searchQuery.value?.trim() ?? '');
const hasActiveFilters = computed(
  () => selectedCategoryId.value !== null || normalizedSearch.value.length > 0,
);
const pageSize = 8;
let searchTimeout: ReturnType<typeof setTimeout> | undefined;
let productRequestId = 0;
const {
  visible: notificationVisible,
  message: notificationMessage,
  type: notificationType,
  notify,
} = useAppNotification();

async function loadProducts(page = 1) {
  const requestId = ++productRequestId;
  loading.value = true;
  loadError.value = '';
  try {
    const result = await productService.getPaginated(
      page,
      pageSize,
      true,
      selectedCategoryId.value ?? undefined,
      normalizedSearch.value || undefined,
    );
    if (requestId === productRequestId) {
      products.value = result.data;
      currentPage.value = result.page;
      totalPages.value = Math.max(result.totalPages, 1);
      totalProducts.value = result.total;
    }
  } catch (error) {
    if (requestId === productRequestId) {
      console.error('Erro ao carregar produtos da página inicial:', error);
      loadError.value = 'Não foi possível carregar os produtos. Tente novamente mais tarde.';
    }
  } finally {
    if (requestId === productRequestId) loading.value = false;
  }
}

async function loadCategories() {
  try {
    categories.value = await categoryService.getAll();
  } catch (error) {
    console.error('Erro ao carregar categorias da página inicial:', error);
    categoryLoadError.value = 'Não foi possível carregar as categorias.';
  }
}

function selectCategory(categoryId: number | null) {
  if (searchTimeout) clearTimeout(searchTimeout);
  selectedCategoryId.value = categoryId;
  void loadProducts(1);
}

function handleProductAdded(product: Product) {
  notify(`${product.name} foi adicionado ao carrinho.`);
}

function handleProductUnavailable(product: Product) {
  notify(`Estoque insuficiente para ${product.name}.`, 'error');
}

watch(searchQuery, () => {
  if (searchTimeout) clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => void loadProducts(1), 300);
});

onMounted(() => {
  void loadProducts();
  void loadCategories();
});

onUnmounted(() => {
  if (searchTimeout) clearTimeout(searchTimeout);
  productRequestId++;
});
</script>

<template>
  <section class="hero" :style="{ '--hero-img': `url(${HeroImage})` }">
    <v-container fluid class="hero-container">
      <div class="hero-overlay">
        <div class="hero-content">
          <span class="hero-subtitle">BEM-VINDO À</span>
          <h1>Oven Flow</h1>
        </div>
      </div>
    </v-container>
  </section>

  <section class="home-filter-bar" aria-label="Filtros de produtos">
    <div class="home-filter-content">
      <div class="category-tabs" role="group" aria-label="Filtrar por categoria">
        <v-btn
          rounded="0"
          variant="flat"
          class="category-filter"
          :class="{ 'category-filter--active': selectedCategoryId === null }"
          :aria-pressed="selectedCategoryId === null"
          @click="selectCategory(null)"
        >
          Todos
        </v-btn>
        <v-btn
          v-for="category in categories"
          :key="category.id"
          rounded="0"
          variant="flat"
          class="category-filter"
          :class="{ 'category-filter--active': selectedCategoryId === category.id }"
          :aria-pressed="selectedCategoryId === category.id"
          @click="selectCategory(category.id)"
        >
          <component
            :is="getCategoryIcon(category.icon)"
            :size="14"
            class="category-filter-icon"
            aria-hidden="true"
          />
          {{ category.name }}
        </v-btn>
      </div>

      <v-text-field
        v-model="searchQuery"
        class="product-search"
        aria-label="Buscar produtos"
        placeholder="Buscar..."
        prepend-inner-icon="mdi-magnify"
        variant="outlined"
        density="compact"
        hide-details
        clearable
      />
    </div>
  </section>

  <v-alert v-if="categoryLoadError" type="warning" density="compact" class="ma-4">
    {{ categoryLoadError }}
  </v-alert>

  <v-row v-if="loading" class="pa-6" justify="center">
    <v-progress-circular indeterminate color="primary" />
  </v-row>

  <v-alert v-else-if="loadError" type="error" class="ma-6">
    {{ loadError }}
  </v-alert>

  <v-alert v-else-if="totalProducts === 0" type="info" class="ma-6">
    {{ hasActiveFilters ? 'Nenhum produto encontrado com esses filtros.' : 'Nenhum produto disponível no momento.' }}
  </v-alert>

  <v-row v-else class="product-grid pa-6">
    <v-col
      v-for="product in products"
      :key="product.id"
      cols="12"
      sm="6"
      md="4"
      lg="3"
    >
      <ProductCard
        :product="product"
        @added="handleProductAdded"
        @unavailable="handleProductUnavailable"
      />
    </v-col>
  </v-row>

  <v-pagination
    v-if="!loading && !loadError && totalProducts > 0 && totalPages > 1"
    :model-value="currentPage"
    :length="totalPages"
    :total-visible="5"
    color="primary"
    class="my-4"
    aria-label="Paginação de produtos"
    @update:model-value="loadProducts"
  />

  <AppNotification
    v-model="notificationVisible"
    :message="notificationMessage"
    :type="notificationType"
  />
</template>

<style scoped>
.hero {
  min-height: 330px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.85), transparent), var(--hero-img);
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
}

.hero-container {
  min-height: 330px;
  width: 100%;
  display: flex;
  align-items: flex-end;
}

.hero-overlay {
  width: 100%;
  display: flex;
  align-items: flex-end;
  padding-bottom: 36px;
}

.hero-content {
  padding: 16px 24px;
}

.hero-subtitle {
  color: #e7a544;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.hero h1 {
  margin: 4px 0 0;
  color: #fbf7f1;
  font-size: clamp(2.5rem, 6vw, 4rem);
  line-height: 1;
}

.home-filter-bar {
  background: #0c0804;
  border-bottom: 1px solid #382516;
}

.home-filter-content {
  min-height: 64px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 16px;
}

.category-tabs {
  min-width: 0;
  flex: 1;
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: #54371f transparent;
}

.category-filter {
  flex: 0 0 auto;
  background: #24180e;
  color: #b89a79;
  font-family: var(--font-body);
  font-size: 12px;
  text-transform: none;
}

.category-filter--active {
  background: #d94e1f;
  color: #fff;
}

.category-filter-icon {
  margin-right: 6px;
}

.product-search {
  flex: 0 0 250px;
}

.product-search :deep(.v-field) {
  background: #1b120b;
  color: #f5f0e8;
}

.product-search :deep(.v-field__outline) {
  color: #382516;
}

.product-search :deep(input::placeholder) {
  color: #9e8670;
  opacity: 1;
}

.product-grid {
  max-width: 1280px;
  margin: 0 auto;
}

@media (max-width: 720px) {
  .home-filter-content {
    align-items: stretch;
    flex-direction: column;
    gap: 8px;
  }

  .category-tabs {
    width: 100%;
    min-height: 40px;
  }

  .product-search {
    flex: 0 0 auto;
    width: 100%;
  }
}
</style>
