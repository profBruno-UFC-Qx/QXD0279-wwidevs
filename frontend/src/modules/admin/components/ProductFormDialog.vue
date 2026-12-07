<script setup lang="ts">
import { computed, reactive, watch } from 'vue';
import { z } from 'zod';
import type { Category } from '../../../types/category';
import type { Product } from '../../../types/product';
import type { ProductPayload } from '../../../services/product.service';

const props = defineProps<{
  product: Product | null;
  categories: Category[];
}>();

const emit = defineEmits<{
  save: [payload: ProductPayload];
  cancel: [];
}>();

const productSchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome do produto'),
  description: z.string().trim(),
  price: z.number('Informe o preço').positive('O preço deve ser positivo'),
  categoryId: z.number('Selecione uma categoria').positive('Selecione uma categoria'),
  stockTracked: z.boolean(),
  stockQuantity: z.number('Informe a quantidade disponível')
    .int('A quantidade deve ser um número inteiro')
    .min(0, 'A quantidade não pode ser negativa'),
  imageUrl: z.string().trim().refine(
    (value) => value === '' || /^https?:\/\/.+/i.test(value),
    'Informe uma URL válida',
  ),
  active: z.boolean(),
});

type ProductFormValue = z.infer<typeof productSchema>;

const form = reactive<ProductFormValue>({
  name: '',
  description: '',
  price: 0,
  categoryId: props.categories[0]?.id ?? 0,
  stockTracked: false,
  stockQuantity: 0,
  imageUrl: '',
  active: true,
});
const errors = reactive<Partial<Record<keyof ProductFormValue, string>>>({});

const title = computed(() => props.product ? 'Editar produto' : 'Novo produto');

function clearErrors() {
  (Object.keys(errors) as (keyof ProductFormValue)[]).forEach((key) => delete errors[key]);
}

watch(
  () => [props.product, props.categories] as const,
  () => {
    clearErrors();
    form.name = props.product?.name ?? '';
    form.description = props.product?.description ?? '';
    form.price = props.product ? Number(props.product.price) : 0;
    form.categoryId = props.product?.category?.id ?? props.product?.categoryId ?? props.categories[0]?.id ?? 0;
    form.stockTracked = props.product?.stockQuantity !== null && props.product?.stockQuantity !== undefined;
    form.stockQuantity = props.product?.stockQuantity ?? 0;
    form.imageUrl = props.product?.imageUrl ?? '';
    form.active = props.product?.active ?? true;
  },
  { immediate: true, deep: true },
);

function submit() {
  clearErrors();
  const result = productSchema.safeParse({ ...form });
  if (result.success) {
    const { stockTracked, stockQuantity, ...payload } = result.data;
    emit('save', {
      ...payload,
      stockQuantity: stockTracked ? stockQuantity : null,
    });
  } else {
    result.error.issues.forEach((issue) => {
      const field = issue.path[0] as keyof ProductFormValue;
      errors[field] = issue.message;
    });
  }
}

function cancel() {
  emit('cancel');
}
</script>

<template>
  <v-card-title class="form-title px-4 pt-4">{{ title }}</v-card-title>
  <v-card-text class="px-4 pb-4">
    <v-form @submit.prevent="submit">
      <div class="field-block mb-3">
        <label class="field-label" for="product-name">Nome</label>
        <v-text-field
          id="product-name"
          v-model="form.name"
          placeholder="Ex: Margherita"
          variant="outlined"
          density="comfortable"
          hide-details="auto"
          :error-messages="errors.name"
          class="admin-field"
        />
      </div>

      <div class="field-block mb-3">
        <label class="field-label" for="product-description">Descrição</label>
        <v-textarea
          id="product-description"
          v-model="form.description"
          placeholder="Ingredientes principais..."
          variant="outlined"
          density="comfortable"
          rows="3"
          hide-details="auto"
          :error-messages="errors.description"
          class="admin-field"
        />
      </div>

      <v-row dense>
        <v-col cols="12" sm="6">
          <div class="field-block">
            <label class="field-label" for="product-price">Preço (R$)</label>
            <v-text-field
              id="product-price"
              v-model.number="form.price"
              placeholder="0"
              type="number"
              min="0"
              step="0.01"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
              :error-messages="errors.price"
              class="admin-field"
            />
          </div>
        </v-col>
        <v-col cols="12" sm="6">
          <div class="field-block">
            <label class="field-label" for="product-category">Categoria</label>
            <v-select
              id="product-category"
              v-model="form.categoryId"
              placeholder="Selecione uma categoria"
              :items="categories"
              item-title="name"
              item-value="id"
              variant="outlined"
              density="comfortable"
              hide-details="auto"
              :error-messages="errors.categoryId"
              class="admin-field"
            />
          </div>
        </v-col>
      </v-row>

      <div class="field-block mt-3">
        <label class="field-label" for="product-image">URL da imagem</label>
        <v-text-field
          id="product-image"
          v-model="form.imageUrl"
          placeholder="https://images.unsplash.com/..."
          variant="outlined"
          density="comfortable"
          hide-details="auto"
          :error-messages="errors.imageUrl"
          class="admin-field"
        />
      </div>

      <v-switch
        v-model="form.stockTracked"
        label="Controlar estoque"
        color="primary"
        density="compact"
        hide-details
        class="mt-2"
      />
      <p class="stock-help text-caption">
        Desativado: produto feito sob demanda.
      </p>
      <div v-if="form.stockTracked" class="field-block mb-3">
        <label class="field-label" for="product-stock-quantity">Quantidade disponível</label>
        <v-text-field
          id="product-stock-quantity"
          v-model.number="form.stockQuantity"
          placeholder="0"
          type="number"
          min="0"
          step="1"
          variant="outlined"
          density="comfortable"
          hide-details="auto"
          :error-messages="errors.stockQuantity"
          class="admin-field"
        />
      </div>

      <v-checkbox
        v-model="form.active"
        label="Produto ativo no cardápio"
        density="compact"
        hide-details
        class="mt-2"
      />

      <div class="d-flex ga-2 mt-3">
        <v-btn type="submit" color="primary" class="admin-submit">Salvar</v-btn>
        <v-btn type="button" variant="tonal" color="#9f927f" class="admin-submit" @click="cancel">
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

.field-block {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.field-label {
  color: #a98d68;
  font-family: var(--font-mono);
  font-size: 10px;
}

.stock-help {
  margin: 0 0 8px;
  color: #a98d68;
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