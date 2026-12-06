import {
  Apple,
  BadgePercent,
  Cake,
  Coffee,
  CookingPot,
  Cookie,
  Croissant,
  CupSoda,
  Droplets,
  Drumstick,
  Fish,
  IceCreamCone,
  Leaf,
  Package,
  Pizza,
  Salad,
  Sandwich,
  Shapes,
  Soup,
  Star,
  Utensils,
  Wheat,
} from '@lucide/vue';
import type { Component } from 'vue';

export const DEFAULT_CATEGORY_ICON = 'shapes';

export const categoryIconOptions: {
  label: string;
  value: string;
  component: Component;
}[] = [
  { label: 'Pizzas Tradicionais', value: 'pizza', component: Pizza },
  { label: 'Pizzas Especiais', value: 'star', component: Star },
  { label: 'Pizzas Doces', value: 'cake', component: Cake },
  { label: 'Entradas', value: 'soup', component: Soup },
  { label: 'Porções', value: 'utensils', component: Utensils },
  { label: 'Bebidas', value: 'cup-soda', component: CupSoda },
  { label: 'Sobremesas', value: 'ice-cream', component: IceCreamCone },
  { label: 'Combos', value: 'package', component: Package },
  { label: 'Calzones', value: 'croissant', component: Croissant },
  { label: 'Massas', value: 'cooking-pot', component: CookingPot },
  { label: 'Saladas', value: 'salad', component: Salad },
  { label: 'Lanches', value: 'sandwich', component: Sandwich },
  { label: 'Acompanhamentos', value: 'drumstick', component: Drumstick },
  { label: 'Opções vegetarianas', value: 'leaf', component: Leaf },
  { label: 'Opções sem glúten', value: 'wheat', component: Wheat },
  { label: 'Frutos do mar', value: 'fish', component: Fish },
  { label: 'Cafés', value: 'coffee', component: Coffee },
  { label: 'Biscoitos', value: 'cookie', component: Cookie },
  { label: 'Frutas', value: 'apple', component: Apple },
  { label: 'Outra categoria', value: DEFAULT_CATEGORY_ICON, component: Shapes },
];

const legacyIconValues: Record<string, string> = {
  'mdi-pizza': 'pizza',
  'mdi-star': 'star',
  'mdi-cake': 'cake',
  'mdi-food-apple': 'apple',
  'mdi-food-variant': 'utensils',
  'mdi-cup': 'cup-soda',
  'mdi-ice-cream': 'ice-cream',
  'mdi-food-takeout-box': 'package',
  'mdi-shape': DEFAULT_CATEGORY_ICON,
};

export function normalizeCategoryIcon(value?: string | null): string {
  const iconValue = value ? legacyIconValues[value] ?? value : DEFAULT_CATEGORY_ICON;
  return categoryIconOptions.some((icon) => icon.value === iconValue)
    ? iconValue
    : DEFAULT_CATEGORY_ICON;
}

export function getCategoryIcon(value?: string | null): Component {
  const iconValue = normalizeCategoryIcon(value);
  return categoryIconOptions.find((icon) => icon.value === iconValue)?.component ?? Shapes;
}
