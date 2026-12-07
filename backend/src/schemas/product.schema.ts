import { z } from 'zod';

export const productSchema = z.object({
  name: z.string('Nome é obrigatório').trim().min(1, 'Nome do produto é obrigatório'),
  price: z.number('Preço é obrigatório').positive('O preço deve ser positivo'),
  description: z.string().trim().optional(),
  active: z.boolean().optional(),
  imageUrl: z.url('URL da imagem inválida').optional(),
  stockQuantity: z.number().int('O estoque deve ser um número inteiro')
    .min(0, 'O estoque não pode ser negativo')
    .nullable()
    .optional(),
  categoryId: z.number('Categoria é obrigatória').int().positive('id da categoria inválido'),
});

export const idParamsSchema = z.object({
  id: z.coerce.number().int().positive('id inválido'),
});

export const productPaginationSchema = z.object({
  page: z.coerce.number().int().positive('Página inválida').default(1),
  limit: z.coerce.number().int().min(1).max(100, 'Limite máximo de 100 produtos').default(5),
  activeOnly: z.enum(['true', 'false']).transform((value) => value === 'true').default(false),
  categoryId: z.coerce.number().int().positive('Categoria inválida').optional(),
  search: z.string().trim().max(100, 'Busca muito longa').optional(),
});

export type NovoProduto = z.infer<typeof productSchema>;