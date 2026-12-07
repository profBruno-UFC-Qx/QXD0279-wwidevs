import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";
import type { Product } from "../types/product";
import { useAuthStore } from "./auth";

export interface CartItem {
    product: Product;
    quantity: number;
}

export type AddProductResult = 'added' | 'unauthenticated' | 'out-of-stock';

const storage_key = 'ovenflow_cart'

function loadInitialCart(): CartItem[] {
    try {
        const saved = localStorage.getItem(storage_key);
        const savedItems = saved ? JSON.parse(saved) as CartItem[] : [];
        return savedItems.map((item) => ({
            ...item,
            product: {
                ...item.product,
                stockQuantity: item.product.stockQuantity ?? null,
            },
        }));
    } catch {
        return [];
    }
}

export const useCartStore = defineStore('cart', () => {
    const authStore = useAuthStore();
    const items = ref<CartItem[]>(loadInitialCart());

    watch(items, (newitems) => {
        localStorage.setItem(storage_key, JSON.stringify(newitems));
    }, { deep: true });

    const total = computed(() => {
        return items.value.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
    });

    const totalItems = computed(() => {
        return items.value.reduce((sum, item) => sum + item.quantity, 0);
    });

  function addProduct(product: Product): AddProductResult {
    if (authStore.isAuthenticated) {
        const existing = items.value.find((item) => item.product.id === product.id);

        if (
            product.stockQuantity !== null &&
            (existing?.quantity ?? 0) >= product.stockQuantity
        ) {
            return 'out-of-stock';
        }

        if (existing) existing.quantity++;
        else items.value.push({ product, quantity: 1 });
        return 'added';
    }

    return 'unauthenticated';
  }

  function canIncreaseQuantity(productId: number): boolean {
    const item = items.value.find((cartItem) => cartItem.product.id === productId);
    return Boolean(
        item &&
        (item.product.stockQuantity === null || item.quantity < item.product.stockQuantity),
    );
    }

  function increaseQuantity(productId: number) {
    const item = items.value.find((i) => i.product.id === productId);
    if (item && canIncreaseQuantity(productId)) {
        item.quantity++;
    }
  }

  function decreaseQuantity(productId: number) {
    const item = items.value.find((i) => i.product.id === productId);
    if (item) {
      if (item.quantity > 1) {
        item.quantity--;
      } else {
        removeProduct(productId);
      }
    }
  }

  function removeProduct(productId: number) {
    items.value = items.value.filter((i) => i.product.id !== productId);
  }

  function clearCart() {
    items.value = [];
  }

  return {
    items,
    total,
    totalItems,
    addProduct,
    canIncreaseQuantity,
    increaseQuantity,
    decreaseQuantity,
    removeProduct,
    clearCart,
  };

});